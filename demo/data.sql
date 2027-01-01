-- أشخاص خياليون فقط
create or replace function demo_as(e text) returns void language sql as $$ select set_config('request.jwt.claims', jsonb_build_object('email', e || '@demo.test', 'app_metadata', '{"providers":["google"]}'::jsonb)::text, false) $$;
create or replace function demo_staff() returns void language sql as $$
  delete from unit_staff; insert into unit_staff values ('head@demo.test','د. سامي (رئيس تجريبي)','head',true),('deputy@demo.test','د. هالة (نائب تجريبي)','deputy',true),('member@demo.test','أ. منى (عضو تجريبي)','member',true),('member2@demo.test','أ. كريم (عضو تجريبي)','member',true),('qa@demo.test','د. نادر (الجودة، تجريبي)','qa',true),('org@demo.test','أ. ليلى (صاحبة طلبات، تجريبي)','org',true);
  update unit_settings set unit_name = 'وحدة القياس والتقويم (تدريب)' $$;
-- إجابات عشوائية: p_weak يحدد متوسط كل محور
create or replace function demo_answers(p_id int, p_n int, p_weak jsonb default '{}', p_say text[] default null) returns void language plpgsql as $$
declare c unit_cycles; q jsonb; a jsonb; i int; k text; v numeric; mood numeric; gi int; ax text[]; tops int[]; bc boolean; w int; z text[] := coalesce(p_say, array['زيادة وقت المناقشة','توفير المواد على موقع المعهد','تقليل وقت الانتظار','إعلان المواعيد مبكرًا','صيانة الأجهزة بانتظام','الرد على الاستفسارات بسرعة']);
begin
  select * into c from unit_cycles where id = p_id; bc := c.by_code; update unit_cycles set by_code = false where id = p_id; delete from unit_rate;
  select array_agg(x order by o) into ax from (select e->>'a' x, min(o) o from jsonb_array_elements(c.questions) with ordinality t(e, o) group by 1) s;
  for r in 1..p_n loop a := '{}'; mood := (random() - 0.5) * 1.1; gi := case when jsonb_array_length(c.groups) > 0 then floor(random() * random() * jsonb_array_length(c.groups))::int end; if c.by_course and gi % 4 = 2 then mood := mood - 1.1; end if; select array_agg(g) into tops from (select g from generate_series(0, jsonb_array_length(c.questions) - 1) g order by random() limit 5) s;
    for i in 0..jsonb_array_length(c.questions) - 1 loop q := c.questions->i; k := q->>'k';
      v := greatest(1, least(5, round(coalesce((p_weak->>(q->>'a'))::numeric, 4.1) + mood + (random() + random() - 1)::numeric * 1.6)));
      if k = 'agree' then if q ? 'r' then v := 6 - v; end if; if random() < 0.04 then v := 6; end if; a := a || jsonb_build_object(i::text, v::int);
      elsif k = 'rate' then a := a || jsonb_build_object(i::text, v::int);
      elsif k = 'level' then a := a || jsonb_build_object(i::text, 3 - (random() * 1.3)::int);
      elsif k = 'one' then a := a || jsonb_build_object(i::text, 1 + floor(random() * random() * jsonb_array_length(q->'o'))::int);
      elsif k = 'many' then a := a || jsonb_build_object(i::text, (select jsonb_agg(g) from (select g from generate_series(1, jsonb_array_length(q->'o')) g order by random() / (jsonb_array_length(q->'o') + 3 - g) limit 4) s));
      elsif k = 'top' then if i = any(tops) then a := a || jsonb_build_object(i::text, 1); end if;
      elsif k = 'know' then a := a || jsonb_build_object(i::text, jsonb_build_array(1 + (random() < 0.35)::int, v::int));
      elsif k = 'gap' then a := a || jsonb_build_object(i::text, jsonb_build_array(4 + (random() < 0.6)::int, v::int));
      elsif k = 'match' then a := a || jsonb_build_object(i::text, jsonb_build_array(v::int, 1 + (random() < 0.2)::int));
      elsif random() < 0.4 then a := a || jsonb_build_object(i::text, z[1 + floor(random() * array_length(z, 1))::int]); end if; end loop;
    a := a || jsonb_build_object('s', greatest(1, least(5, round(3.8 + mood + (random() - 0.5)::numeric * 1.6)))::int);
    if array_length(ax, 1) > 1 then select o - 1 into w from unnest(ax) with ordinality t(x, o) order by random() * coalesce((p_weak->>x)::numeric, 5) limit 1; a := a || jsonb_build_object('p', w); end if;
    if random() < 0.3 then a := a || jsonb_build_object('c', z[1 + floor(random() * array_length(z, 1))::int]); end if;
    if r % 100 = 0 then delete from unit_rate; end if;
    perform unit_submit(c.token, gen_random_uuid(), a, gi);
  end loop;
  update unit_cycles set by_code = bc where id = p_id; if bc then update unit_codes set used = true where ctid in (select ctid from unit_codes where cycle_id = p_id and not used limit p_n); end if;
end $$;
create or replace function demo_more() returns int language plpgsql as $$ declare c record; n int := 0; begin
  for c in select id, invited - (select count(*) from unit_responses r where r.cycle_id = x.id) free from unit_cycles x where step = 5 and not cancelled and closes >= current_date loop perform demo_answers(c.id, greatest(1, least(10, c.free))::int); n := n + 1; end loop; return n; end $$;
-- دورة كاملة حتى الخطوة المطلوبة
create or replace function demo_cycle(p_code text, p_title text, p_goal text, p_to int, p_inv int, p_n int, p_age int, p_weak jsonb, p_gl text, p_gr jsonb, p_say text[], p_text text, p_acts jsonb, p_done text, p_own text) returns int language plpgsql as $$
declare i int; x jsonb; aid int; d int := p_age; begin
  perform demo_as(p_own); i := unit_cycle_new(p_code, p_title, current_date + 40);
  if p_to > 1 then perform unit_cycle_set(i, jsonb_build_object('goal', p_goal)); perform unit_cycle_move(i); end if;
  if p_to > 2 then perform unit_cycle_move(i); perform unit_cycle_set(i, jsonb_build_object('reviewer', case when p_own = 'member' then 'member2' else 'member' end || '@demo.test', 'invited', p_inv, 'closes', current_date + 9, 'group_label', p_gl, 'groups', p_gr, 'checks', case when p_to = 3 then '[1,1,1,1,1,0,0,0]' else '[1,1,1,1,1,1,1,1]' end::jsonb)); end if;
  if p_code in ('ط1','ط8') and p_to > 2 then perform unit_cycle_courses(i); end if;
  if p_to > 3 then perform unit_cycle_move(i); end if;
  if p_to > 4 then perform demo_as('head'); perform unit_cycle_move(i); perform demo_answers(i, p_n, p_weak, p_say); end if;
  if p_to > 5 then perform unit_cycle_move(i); end if;
  if p_to > 6 then perform unit_cycle_set(i, '{"open_ok":true}'); perform unit_cycle_move(i); perform unit_cycle_set(i, jsonb_build_object('report_text', p_text)); end if;
  if p_to > 7 then perform unit_cycle_move(i); for x in select * from jsonb_array_elements(p_acts) loop perform unit_action_save(null, jsonb_build_object('cycle_id', i, 'axis', x->>'a', 'what', x->>'w', 'who', x->>'o', 'due', current_date + (x->>'d')::int));
      select max(id) into aid from unit_actions; if x->>'s' = 'done' then perform unit_action_done(aid, x->>'e', true); elsif x->>'s' = 'sent' then update unit_actions set status = 'sent', evidence = x->>'e' where id = aid; end if; end loop; end if;
  if p_to > 8 then perform unit_cycle_move(i); end if; if p_to > 9 then perform unit_cycle_move(i); end if;
  if p_to > 10 then perform unit_cycle_set(i, jsonb_build_object('say', p_done)); perform unit_cycle_move(i); end if;
  update unit_cycles set created_at = now() - make_interval(days => d + 25), moved_at = now() - make_interval(days => least(d, 3)), approved_at = case when approved_at is not null then now() - make_interval(days => greatest(1, d - 14)) end, said_at = case when said_at is not null then now() - make_interval(days => greatest(1, d - 60)) end, closes = case when step > 5 then current_date - d when step < 3 then null else closes end where id = i;
  update unit_responses set day = case when p_to = 5 then current_date - floor(random() * 5)::int else current_date - d - floor(random() * 12)::int end where cycle_id = i; return i; end $$;
create or replace function demo_fill() returns void language plpgsql as $$ declare i int; g jsonb := '["قسم التنمية المتواصلة للبيئة وإدارة مشروعاتها","قسم مسوح الموارد الطبيعية في النظم البيئية","قسم تقويم الموارد الطبيعية والتخطيط لتنميتها"]'; begin perform setseed(0.42);
  insert into unit_courses select 'D' || p || lpad(n::text, 2, '0'), (array['أساسيات العلوم البيئية','الإحصاء البيئي','نظم المعلومات الجغرافية','إدارة الموارد المائية','تقييم الأثر البيئي','كتابة البحث العلمي'])[n] || case p when 2 then ' (متقدم)' else '' end, (array['دبلوم تجريبي','ماجستير تجريبي'])[p], 'قسم تجريبي', 'أستاذ تجريبي ' || n, 12 + n * 3, n < 6 from generate_series(1, 2) p, generate_series(1, 6) n on conflict do nothing;
  perform demo_cycle('ط9','القبول والطلاب الجدد','هل نغيّر طريقة التقديم في العام القادم؟',11,120,78,95,'{"التقديم":2.9}','البرنامج','["دبلوم","ماجستير","دكتوراه"]',array['توضيح الأوراق المطلوبة قبل الحضور','تقليل عدد مرات الحضور','إتاحة التقديم عبر الموقع','توجيه الطالب إلى المكتب الصحيح'],'خطوات التقديم هي أضعف جانب، ويرى الطلاب أن الأوراق المطلوبة غير واضحة قبل الحضور. نوصي بنشر قائمة واحدة بالأوراق والخطوات، وتجربة حجز موعد للتقديم.','[{"a":"التقديم","w":"نشر دليل من صفحة واحدة بخطوات التقديم والأوراق","o":"مسؤول الدراسات العليا","d":-20,"s":"done","e":"نُشر الدليل على الموقع، محضر رقم 12"}]','قلتم إن خطوات التقديم غير واضحة، ففعلنا: نشرنا دليلًا من صفحة واحدة بالخطوات والأوراق، ووضعنا نسخة منه عند مكتب القبول.','member');
  perform demo_cycle('خ1','ندوة إدارة المخلفات الصلبة','هل نكرر الندوة، وما الذي يتغير فيها؟',11,60,41,80,'{"الإعداد":3.0}','','[]',array['قاعة أكبر','إرسال المادة قبل الندوة','وقت أطول للأسئلة','أمثلة من مصانع محلية'],'رضا الحضور عن المحتوى والمدرب مرتفع. الضعف في الإعداد: القاعة صغيرة، والدعوة وصلت متأخرة. نوصي بالتكرار مع حجز القاعة الكبرى وإرسال الدعوة قبل 10 أيام.','[{"a":"الإعداد","w":"حجز القاعة الكبرى وإرسال الدعوات قبل 10 أيام","o":"منسق الندوات","d":-30,"s":"done","e":"حُجزت القاعة، وأُرسلت الدعوات في موعدها"}]','قلتم إن القاعة صغيرة والدعوة متأخرة، ففعلنا: نقلنا الندوات إلى القاعة الكبرى، ونرسل الدعوة قبل 10 أيام.','member2');
  perform demo_cycle('ه2','التسهيلات التدريسية','أولويات بند الصيانة والتجهيز',9,45,33,42,'{"المعامل":2.5,"المكتب":3.1}','القسم',g,array['صيانة أجهزة المعمل','توفير حاسب لكل مكتب','تجديد شاشات العرض','تكييف القاعة الصغرى'],'المعامل أضعف محور في الأقسام كلها، ثم المكاتب. المشكلة الأكثر تكرارًا هي أعطال الأجهزة وطول مدة إصلاحها.','[{"a":"المعامل","w":"عقد صيانة سنوي لأجهزة المعامل","o":"أمين المعامل","d":-6,"s":"open"},{"a":"المعامل","w":"حصر الأجهزة المعطلة وإصلاح العاجل منها","o":"مهندس الصيانة","d":12,"s":"sent","e":"أُصلحت 7 أجهزة من 9، ومرفق رقم الفاتورة 118"},{"a":"المكتب","w":"توزيع 6 حواسيب على المكاتب الأكثر احتياجًا","o":"مدير الشؤون الإدارية","d":-10,"s":"done","e":"محضر تسليم رقم 31"}]','','member');
  perform demo_cycle('خ4','الخدمات الرقمية','ترتيب أعمال تطوير الموقع والشبكة',8,200,96,25,'{"الاتصال":2.6,"الموقع":3.2}','الفئة','["طلاب","هيئة تدريس","عاملون"]',array['تقوية الشبكة في الدور الثاني','تحديث أخبار الموقع','صفحة واحدة للنماذج','بريد للدعم الفني'],'الشبكة داخل المبنى هي الشكوى الأولى، ثم قِدم محتوى الموقع. نوصي بالبدء بتقوية الشبكة قبل إضافة خدمات جديدة.','[{"a":"الاتصال","w":"تركيب 4 نقاط شبكة في الدور الثاني","o":"مسؤول الشبكة","d":30,"s":"open"}]','','member2');
  perform demo_cycle('ط5','الإشراف العلمي وتجربة البحث','تعديل لائحة متابعة الرسائل',7,80,52,12,'{"الإجراءات":2.8,"الموارد":3.3}','الدرجة','["ماجستير","دكتوراه"]',array['مواعيد ثابتة للقاء المشرف','تقصير مدة تسجيل الخطة','توفير برامج التحليل الإحصائي','حلقة بحث شهرية'],'العلاقة مع المشرف جيدة، والضعف في مدة الإجراءات الإدارية ثم في الموارد. نوصي بتحديد حد أقصى لمدة كل إجراء.','[]','','member');
  perform demo_cycle('م1','أصحاب الأعمال','تحديث مهارات البرامج',6,30,14,4,'{"المهارات العامة":3.0}','','[]',array['التدريب على كتابة التقارير','إجادة نظم المعلومات الجغرافية','تدريب ميداني أطول','الخريج رقم هاتفه 000 ممتاز في عمله'],'','[]','','member2');
  perform demo_cycle('ط1','تقييم المقررات، الفصل الماضي','تطوير المقررات قبل الفصل التالي',8,220,150,14,'{"المصادر":3.5}','','[]',array['أمثلة عملية أكثر','رفع المحاضرات على الموقع','زيارة ميدانية','توزيع الدرجات على الفصل كله'],'متوسط المقررات جيد في التدريس والمحتوى. مقررات قليلة تحت الحد، والشكوى المشتركة هي قلة الأمثلة العملية وقِدم المراجع.','[]','','member');
  perform demo_cycle('ط1','تقييم المقررات، الفصل الحالي','تطوير المقررات قبل الفصل التالي',5,220,64,2,'{"المصادر":3.2}','','[]',null,'','[]','','member');
  i := demo_cycle('خ2','خدمات وحدة ضمان الجودة','خطة الدعم الفني للأقسام',5,70,11,2,'{}','','[]',null,'','[]','','member2'); update unit_cycles set closes = current_date + 2 where id = i;
  perform demo_cycle('ه7','تنظيم الامتحانات','تعديل خطة لجان الفصل الثاني',4,180,0,1,'{}','الفئة','["طلاب","مراقبون"]',null,'','[]','','member');
  perform demo_cycle('ه3','رأي الأستاذ في المقرر','مقارنته برأي الطلاب في المقرر نفسه',3,45,0,1,'{}','القسم',g,null,'','[]','','member2');
  i := demo_cycle('خ3','السلامة وإدارة الأزمات','خطة تدريب الإخلاء',2,0,0,3,'{}','','[]',null,'','[]','','member'); update unit_cycles set due = current_date - 4, note = 'العبارة الثالثة تحمل فكرتين. افصلهما.' where id = i;
  perform demo_cycle('ه4','الاحتياجات التدريبية','',1,0,0,1,'{}','','[]',null,'','[]','','member2');
  insert into unit_requests (org, goal, audience, wanted, decision, contact, email, status, reply, at) values ('مكتبة المعهد','معرفة رضا المستفيدين عن مواعيد المكتبة','الطلاب وهيئة التدريس','الشهر القادم','تعديل مواعيد الفتح','أ. ليلى','org@demo.test','new','',now() - interval '1 day'),('مركز الخدمة العامة','قياس رضا المتدربين عن الدورات','المتدربون','بعد كل دورة','اختيار الدورات القادمة','أ. ليلى','org@demo.test','merge','سيُستخدم معه استبيان م4 الموجود في البنك.',now() - interval '20 days'),('قسم مسوح الموارد الطبيعية في النظم البيئية','رأي الطلاب في موعد المحاضرات المسائية','طلاب الدبلوم','','تغيير الجدول','أ. ليلى','org@demo.test','yes','مقبول، ويبدأ بعد الامتحانات.',now() - interval '35 days');
  insert into unit_joins values ('new1@demo.test','د. رامي (طلب تجريبي)','قسم التنمية المتواصلة للبيئة وإدارة مشروعاتها','أريد طلب استبيان للقسم','new',now() - interval '3 hours'),('new2@demo.test','أ. هدى (طلب تجريبي)','الدراسات العليا','','new',now() - interval '1 day');
  update unit_joins set phone = '20100000000' || right(split_part(email,'@',1),1), wa = '20100000000' || right(split_part(email,'@',1),1), job = case when email like 'new1%' then 'عضو هيئة تدريس' else 'موظفة' end where true;
  update unit_staff set org = 'معهد تجريبي', job = case role when 'org' then 'أمينة المكتبة' else '' end, phone = '201000000009', wa = '201000000009', wa_ok = true where true;
  update unit_requests set name = 'أ. ليلى', job = 'أمينة المكتبة', phone = '201000000009', wa = '201000000009' where true;
  insert into unit_meetings (day, agenda, present, minutes, approved) values (current_date - 30,E'1. عرض تقرير القبول والطلاب الجدد\n2. متابعة إجراءات التحسين','د. سامي، د. هالة، أ. منى، أ. كريم',E'عُرض التقرير واعتُمدت توصياته.\nتأخر عقد صيانة المعامل لانتظار عرض السعر.',true),(current_date + 5,E'1. اعتماد تقرير الإشراف العلمي\n2. إجراء متأخر: عقد صيانة المعامل\n3. طلب استبيان من المكتبة','','',false);
  insert into unit_decisions (meeting_id, what, who, due, done) values (1,'نشر دليل التقديم على الموقع','أ. منى',current_date - 20,true),(1,'مخاطبة 3 شركات لصيانة المعامل','أ. كريم',current_date - 5,false);
  update unit_cycles set report_no = extract(year from approved_at)::int || '-' || lpad(id::text, 3, '0') where report_no is not null;
  update unit_log l set at = now() - (select max(id) - l.id from unit_log) * interval '5 hours'; delete from unit_rate; end $$;

insert into unit_refs (id, grp, title, note, body, sort) values ('demo-doc','مقارنات ودراسات','نموذج تقرير مقارنة (تدريب)','مثال خيالي يوضح شكل التقرير داخل المنصة.',E'## الخلاصة\nهذا **نص تجريبي**. التقارير الفعلية تظهر في المنصة للمستخدمين المسجلين فقط.\n\n- أقوى محور: التنظيم.\n- أضعف محور: الإعلان المبكر.\n\n## المقارنة\n\n| الموضوع | الجهة الأولى | عندنا |\n| --- | --- | --- |\n| زمن الاستبيان | 10 دقائق | 3 دقائق |\n| إعلان النتيجة | غير موجود | موجود |\n',1) on conflict do nothing;
update unit_refs set sort = sort where true;

insert into unit_letters (id, grp, title, span, toward, goal, body, sort) values
($r$d-courses$r$,$r$ب. البيانات المطلوبة من الإدارات$r$,$r$بيانات المقررات المطروحة في الفصل الدراسي$r$,'now',$r$السيد/ مدير إدارة الدراسات العليا بالمعهد$r$,$r$تشغيل تقييم المقررات دون أي بيانات شخصية للطلاب.$r$,$r$تحية طيبة وبعد،

تستعد وحدة القياس والتقويم لتقييم المقررات إلكترونيًا. وتحتاج إلى قائمة صحيحة بالمقررات المطروحة فعلًا هذا الفصل، لأن القوائم السابقة فيها أخطاء في الأسماء والأكواد. وبهذه القائمة وحدها يمكن بدء التقييم.

**ونرجو التكرم بالموافقة على:**

1. موافاة الوحدة بقائمة المقررات المطروحة في الأسبوع الثالث من الدراسة، بعد استقرار التسجيل.
2. مراجعة الأكواد والأسماء على اللائحة المعتمدة قبل الإرسال.
3. إبلاغ الوحدة بأي مقرر يُلغى أو يتغير أستاذه.

### البيانات المطلوبة

| العمود | مثال | ملاحظة |
| --- | --- | --- |
| كود المقرر | ENV501 | كما في اللائحة. لا يتكرر |
| اسم المقرر | التلوث البيئي | الاسم الكامل |
| البرنامج | ماجستير التقويم البيئي | الدرجة والتخصص |
| القسم | قسم التقويم | الاسم أو الرمز المعتمد |
| أستاذ المقرر | أ.د. ................ | كل الأسماء إن اشترك أكثر من أستاذ |
| عدد المسجلين | 25 | رقم فقط |

**شكل الملف:** ملف Excel، والصف الأول فيه العناوين كما في الجدول. ويمكن إرسال نموذج Excel الفارغ مع هذا الطلب.

**حماية البيانات:** لا تتضمن هذه البيانات أسماء ولا أرقامًا شخصية، فلا حاجة إلى ذكر أي طالب أو موظف.

وتفضلوا بقبول وافر الاحترام والتقدير،

@@ رئيس وحدة القياس والتقويم: ........................ | يعتمد، عميد المعهد: ........................$r$,206),
($r$d-students$r$,$r$ب. البيانات المطلوبة من الإدارات$r$,$r$الخطة الدراسية: الطلاب ومقرراتهم$r$,'next',$r$السيد/ مدير إدارة الدراسات العليا بالمعهد$r$,$r$دعوة كل طالب إلى مقرراته وحدها، ومعرفة نسبة المشاركة بدقة.$r$,$r$تحية طيبة وبعد،

ترسل المنصة إلى كل طالب رسالة واتساب فيها روابط مقرراته وحدها، ورمز مشاركة يُستخدم مرة واحدة. ولذلك تحتاج الوحدة إلى الخطة الدراسية لكل طالب في هذا الفصل.

**ونرجو التكرم بالموافقة على:**

1. موافاة الوحدة بقائمة الطلاب المسجلين ومقررات كل منهم في الأسبوع الرابع من الدراسة.
2. تحديث أرقام واتساب للطلاب عند التسجيل.
3. تسليم القائمة إلى رئيس الوحدة وحده.

### البيانات المطلوبة

| العمود | مثال | ملاحظة |
| --- | --- | --- |
| الاسم | أحمد محمد علي | الاسم كما في القيد |
| رقم واتساب | 01001234567 | يُكتب الرقم الدولي كاملًا للوافدين |
| القسم | قسم التقويم | الاسم أو الرمز المعتمد |
| البرنامج | ماجستير التقويم البيئي | الدرجة والتخصص |
| أكواد المقررات | ENV501، ENV503 | كل مقررات الطالب هذا الفصل، بينها فاصلة |

**شكل الملف:** ملف Excel، والصف الأول فيه العناوين كما في الجدول. ويمكن إرسال نموذج Excel الفارغ مع هذا الطلب. كل طالب في صف واحد. ولا حاجة إلى الرقم القومي أو العنوان أو الدرجات.

**حماية البيانات:** تُسلَّم القائمة إلى رئيس الوحدة وحده، وتُستخدم في إرسال الدعوات فقط. الأسماء والأرقام تبقى على جهاز الوحدة، ولا تُحفظ في المنصة ولا تظهر مع الإجابات، وتُمسح من الجهاز بعد إغلاق الاستبيان.

وتفضلوا بقبول وافر الاحترام والتقدير،

@@ رئيس وحدة القياس والتقويم: ........................ | يعتمد، عميد المعهد: ........................$r$,207),
($r$c-line$r$,$r$ج. التواصل مع المشاركين$r$,$r$خط هاتف رسمي لوحدة القياس والتقويم$r$,'now',$r$السيد الأستاذ الدكتور/ عميد معهد الدراسات والبحوث البيئية$r$,$r$إرسال الدعوات باسم الوحدة، لا من هواتف شخصية.$r$,$r$تحية طيبة وبعد،

تصل دعوات الاستبيانات الآن من هواتف شخصية، وقد يتردد بعض المدعوين في فتح الرابط. ووجود رقم معروف للوحدة يزيد الثقة والمشاركة، ويحفظ خصوصية الموظفين.

**ونرجو التكرم بالموافقة على:**

1. توفير خط هاتف محمول باسم المعهد، ومعه باقة إنترنت.
2. تفعيل تطبيق WhatsApp Business المجاني عليه باسم الوحدة وشعار المعهد.
3. إعلان الرقم في موقع المعهد ولوحة الإعلانات.
4. تسليم الخط عهدة إلى رئيس الوحدة.

**تنبيه فني:** إذا وافقت الجامعة لاحقًا على خدمة واتساب المدفوعة، فيلزم لها رقم غير مستخدم على تطبيق واتساب. لذلك يُفضل وقتها تخصيص رقم آخر لها.

وتفضلوا بقبول وافر الاحترام والتقدير،

@@ رئيس وحدة القياس والتقويم: ........................ | يعتمد، عميد المعهد: ........................$r$,319) on conflict do nothing;
update unit_letters set status = 'sent', no = '15', sent = current_date - 6 where id = 'd-courses';
