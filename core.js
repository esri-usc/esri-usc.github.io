/* أدوات مشتركة بين كل الصفحات */
(function (W) {
  'use strict';
  const D = document, $ = i => D.getElementById(i), E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const FT = { 'Almarai': 'المراعي', 'Cairo': 'القاهرة', 'Tajawal': 'تجوال', 'Readex Pro': 'ريدكس', 'IBM Plex Sans Arabic': 'بلكس العربي', 'Noto Naskh Arabic': 'نسخ' };
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
  const face = f => { if (!FT[f]) f = 'Almarai'; if (f !== 'Almarai' && !$('ft-' + f)) { const l = D.createElement('link'); l.id = 'ft-' + f; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + ':wght@400;700&display=swap'; D.head.append(l); } D.body.style.setProperty('--ff', '"' + f + '"'); };
  /* الألوان: [الاسم، --g، --gd، --sand، --ac، --soft، --line، --h، --hi، --n، --ni، --na، --tint]. المتأخر: [الاسم، --lt، --li، --lg، --l2، --or]. يتغيران على الجهاز نفسه، مثل الخط */
  const TH = { '2': ['لبني وكحلي', '#1d5c94', '#14355a', '#e1f0fa', '#f2b33d', '#f0f6fb', '#cfe0ee', '#c5e4f6', '#14355a', '#14355a', '#fff', '#f7c35a', '#eaf4fb'], '1': ['لبني فاتح', '#1b6a9c', '#124a70', '#dff0fa', '#e39a1c', '#f0f7fb', '#cfe2ee', '#bfe2f5', '#0f3552', '#e6f4fc', '#0f3552', '#b86b00', '#eaf5fb'], '3': ['لبني متوسط', '#1f719f', '#17587d', '#dbeefa', '#f5bd4a', '#eef6fb', '#cbe0ed', '#23769f', '#fff', '#d3eaf7', '#103f5c', '#b86b00', '#e8f4fb'], '4': ['لبني ومشمشي', '#1b6a9c', '#124a70', '#fdebdf', '#ef8354', '#eef7fc', '#cfe2ee', '#bfe2f5', '#0f3552', '#1b6a9c', '#fff', '#ffc3a3', '#eaf5fb'], '5': ['أخضر ورملي', '#0b5d45', '#07412f', '#fbe6c8', '#f0a020', '#f4f1ea', '#d5ddd8', '#0b5d45', '#fff', '#07412f', '#fff', '#f0a020', '#eaf3ee'] },
    LC = { 'ب': ['مشمشي', '#f8b27a', '#3d1c00', '#fff3e6d0', '#fbd3b0', '#a8480f'], 'أ': ['وردي', '#fbdcd5', '#8f2412', '#ffffffd9', '#f5b9ac', '#a82f16'], 'ج': ['ذهبي', '#f9d476', '#3a2a00', '#fffbe8d9', '#fdebb9', '#8a5a00'], 'د': ['عنابي', '#8a2846', '#fff', '#ffffff55', '#b0476a', '#8a2846'], 'هـ': ['أزرق', '#1d5c94', '#fff', '#ffffff55', '#14355a', '#a8480f'], 'و': ['أحمر', '#b3361b', '#fff', '#ffffff55', '#8a2410', '#b3361b'] },
    MO = { '1': 'لمعان', '2': 'تدفق لوني', '3': 'تبديل هادئ', '4': 'خط متحرك', '0': 'بلا حركة' };
  const skin = () => { const o = { th: get('unit-th'), lc: get('unit-lc'), mo: get('unit-mo') }; if (!TH[o.th]) o.th = '2'; if (!LC[o.lc]) o.lc = 'ب'; if (!MO[o.mo]) o.mo = '1'; const r = D.documentElement, p = (k, a) => k.split(' ').forEach((n, i) => r.style.setProperty('--' + n, a[i + 1])); p('g gd sand ac soft line h hi n ni na tint', TH[o.th]); p('lt li lg l2 or', LC[o.lc]); r.dataset.mo = o.mo; const m = D.querySelector('meta[name=theme-color]'); if (m) m.content = TH[o.th][7]; return o; };
  async function rpc(fn, args) {
    if (W.UNIT.local) return W.UNIT.local(fn, args);
    if (!W.UNIT.url) throw new Error('المنصة لم تُربط بقاعدة البيانات بعد');
    let r; try { r = await fetch(W.UNIT.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: W.UNIT.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) }); } catch { throw new Error('لا يوجد اتصال بالإنترنت. حاول مرة أخرى'); }
    const j = await r.json().catch(() => null); if (!r.ok) throw new Error(/[؀-ۿ]/.test(j?.message || '') ? j.message : 'تعذر الاتصال بالخادم. حاول بعد قليل'); return j;
  }
  let t; const toast = s => { let b = $('toast'); if (!b) { b = D.createElement('div'); b.id = 'toast'; b.setAttribute('role', 'status'); D.body.append(b); } b.textContent = s; b.hidden = false; clearTimeout(t); t = setTimeout(() => b.hidden = true, 4500); };
  const day = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const AG = ['موافق بشدة', 'موافق', 'محايد', 'غير موافق', 'غير موافق بشدة', 'لا أعرف أو لا ينطبق'], F5 = ['1', '2', '3', '4', '5'];
  const op = (n, o, vals, ty) => `<div class="op${o === F5 ? ' n5' : ''}">${o.map((x, k) => `<label><input type="${ty || 'radio'}" name="${n}" id="${n}-${k}" value="${vals ? vals[k] : k + 1}"><span>${E(x)}</span></label>`).join('')}</div>`;
  const AV = [5, 4, 3, 2, 1, 6];
  /* حقل السؤال حسب نوعه. الاسم q + الرقم، والجزء الثاني r + الرقم */
  function field(q, i) {
    const n = i + 1 + '. ', f = (l, b) => `<fieldset data-q="${i}" data-k="${q.k}"><legend>${E(n + l)}</legend>${b}</fieldset>`, t = q.t;
    if (q.k === 'agree') return f(t, op('q' + i, AG, AV));
    if (q.k === 'rate') return f(t, op('q' + i, F5));
    if (q.k === 'level') return f(t, op('q' + i, ['مستوفٍ', 'مستوفٍ جزئيًا', 'غير مستوفٍ'], [3, 2, 1]));
    if (q.k === 'one') return f(t, op('q' + i, q.o));
    if (q.k === 'many') return f(t, op('q' + i, q.o, null, 'checkbox'));
    if (q.k === 'top') return f(t, op('q' + i, ['ضمن أهم خمسة'], null, 'checkbox'));
    if (q.k === 'know') return f(t, '<p class="sm">هل تعرف هذا الإجراء؟</p>' + op('q' + i, ['نعم', 'لا']) + '<p class="sm">هل تراه مناسبًا؟</p>' + op('r' + i, AG, AV));
    if (q.k === 'gap') return f(t, '<p class="sm">ما أهميته لعملكم؟ (5 الأعلى)</p>' + op('q' + i, F5) + '<p class="sm">ما مستوى خريجينا فيه؟ (5 الأعلى)</p>' + op('r' + i, F5));
    if (q.k === 'match') return f(t, '<p class="sm">ما أهميته لسوق العمل؟ (5 الأعلى)</p>' + op('q' + i, F5) + '<p class="sm">هل الصياغة واضحة؟</p>' + op('r' + i, ['نعم', 'لا']));
    return f(t, `<textarea class="f" id="q${i}" name="q${i}" maxlength="1500" aria-label="${E(t)}"></textarea>`);
  }
  const axes = Q => [...new Set(Q.map(q => q.a))];
  function form(x) {
    const Q = x.questions, A = axes(Q);
    return (x.groups?.length ? `<fieldset><legend>${E(x.group_label || 'اختر')}</legend>${x.groups.length > 8 ? `<select class="f" id="grp" aria-label="${E(x.group_label)}"><option value="">اختر</option>${x.groups.map((g, i) => `<option value="${i}">${E(g)}</option>`).join('')}</select>` : op('grp', x.groups, x.groups.map((_, i) => i))}</fieldset>` : '')
      + (Q.some(q => q.k === 'top') ? '<p class="note">اختر أهم خمسة معايير فقط.</p>' : '') + Q.map(field).join('')
      + (x.plain ? '' : `<fieldset><legend>ما رضاك العام؟ (5 الأعلى)</legend>${op('s', F5)}</fieldset>${A.length > 1 ? `<fieldset><legend>ما أهم جانب تريد تحسينه أولًا؟</legend>${op('p', A, A.map((_, i) => i))}</fieldset>` : ''}<fieldset><legend>ما التغيير الواحد الذي تقترحه؟</legend><p class="sm mut">لا تكتب اسمك أو اسم شخص آخر.</p><textarea class="f" id="c" name="c" maxlength="1500" aria-label="اقتراحك"></textarea></fieldset>`);
  }
  function read(el, Q) {
    const v = n => { const e = el.querySelector(`[name="${n}"]:checked`); return e ? +e.value : null; }, a = {};
    Q.forEach((q, i) => {
      if (q.k === 'text') { const s = el.querySelector(`[name=q${i}]`).value.trim(); if (s) a[i] = s; }
      else if (q.k === 'many') { const m = [...el.querySelectorAll(`[name=q${i}]:checked`)].map(e => +e.value); if (m.length) a[i] = m; }
      else if (['know', 'gap', 'match'].includes(q.k)) { const x = v('q' + i), y = v('r' + i); if (x || y) a[i] = [x, y]; }
      else { const x = v('q' + i); if (x) a[i] = x; }
    });
    if (v('s')) a.s = v('s'); if (v('p') !== null) a.p = v('p'); const c = el.querySelector('[name=c]')?.value.trim(); if (c) a.c = c; return a;
  }
  /* الرقم بالصيغة الدولية بلا علامات، أو فراغ إن كان غير صحيح. القاعدة تعيد الفحص بالطريقة نفسها */
  const ph = s => { s = String(s ?? '').trim(); const d = s.replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, ''), z = d.replace(/^0+/, ''); if (/^0?1[0125]\d{8}$/.test(d)) return '20' + z; if (/^(00)?201[0125]\d{8}$/.test(d)) return z; if (/^(00)?20/.test(d)) return ''; if ((s[0] === '+' || d.startsWith('00')) && /^[1-9]\d{8,14}$/.test(z)) return z; return s[0] !== '0' && /^[1-9]\d{10,14}$/.test(d) ? d : ''; };
  const nice = p => !p ? '' : /^201\d{9}$/.test(p) ? p.slice(1) : '+' + p, wa = (p, t) => 'https://wa.me/' + (p || '') + '?text=' + encodeURIComponent(t || '');
  /* قوائم الاختيار الأصلية. يعدلها رئيس الوحدة من الإعدادات، و«أخرى» تُضاف دائمًا */
  const LT = { org: 'القسم أو الجهة', job: 'الصفة', goal: 'هدف الاستبيان', audience: 'من سيجيب', decision: 'القرار المنتظر', wanted: 'الموعد المطلوب' }, LD = {
    org: ['إدارة المعهد', 'الدراسات العليا', 'وحدة ضمان الجودة', 'المكتبة', 'المعامل', 'خدمة المجتمع وتنمية البيئة', 'الموارد البشرية', 'جهة خارج المعهد'],
    job: ['رئيس قسم', 'عضو هيئة تدريس', 'هيئة معاونة', 'مدير إدارة أو وحدة', 'موظف', 'طالب دراسات عليا', 'ممثل جهة خارجية'],
    goal: ['قياس الرضا عن خدمة', 'تقييم مقرر أو برنامج', 'تقييم تدريب أو فعالية', 'تحديد احتياجات', 'قياس احتياج سوق العمل', 'أخذ الرأي في مقترح أو قرار', 'متابعة أثر تحسين سابق'],
    audience: ['الطلاب', 'الخريجون', 'أعضاء هيئة التدريس', 'الهيئة المعاونة', 'العاملون بالمعهد', 'جهات التوظيف', 'المجتمع والجهات الخارجية', 'المشاركون في فعالية'],
    decision: ['تحسين خدمة قائمة', 'تعديل مقرر أو برنامج', 'وضع خطة تدريب', 'تعديل مواعيد أو إجراءات', 'توفير أجهزة أو موارد', 'بدء نشاط أو برنامج جديد', 'إعداد تقرير للجودة أو الاعتماد'],
    wanted: ['في أقرب وقت', 'خلال أسبوعين', 'خلال شهر', 'قبل نهاية الفصل الدراسي', 'مع بداية الفصل القادم'] }, OT = 'أخرى';
  /* الأقسام العلمية: الرمز | الاسم الكامل | الأسماء المختصرة المقبولة. الاسم الكامل وحده هو ما يُحفظ ويظهر */
  LD.dept = ['D | قسم التنمية المتواصلة للبيئة وإدارة مشروعاتها | قسم التنمية | قسم التنمية المتواصلة للبيئة | تنمية', 'S | قسم مسوح الموارد الطبيعية في النظم البيئية | قسم المسوح | قسم مسوح الموارد الطبيعية | مسوح', 'E | قسم تقويم الموارد الطبيعية والتخطيط لتنميتها | قسم التقويم | قسم تقويم الموارد الطبيعية | تقويم', 'N | قسم تكنولوجيا النانو وتطبيقاتها البيئية | قسم النانو | قسم تكنولوجيا النانو | نانو'];
  const nz = s => String(s || '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const depts = L => (L?.dept?.length ? L.dept : LD.dept).map(x => { const [c, n, ...a] = x.split('|').map(y => y.trim()); return { c, n, a: a.filter(Boolean) }; }).filter(x => x.n);
  /* يعيد القسم من رمزه أو أي اسم مختصر له، بكلمة «قسم» أو بدونها */
  const dfind = (L, t) => { const k = x => nz(x).replace(/^قسم /, '').replace(/طبيعه$/, 'طبيعيه'), v = k(t); return v ? depts(L).find(d => [d.c, d.n, ...d.a].some(y => k(y) === v)) : undefined; }, dname = (L, t) => dfind(L, t)?.n || t || '', dshort = (L, t) => dfind(L, t)?.a[0] || t;
  const list = (L, k, raw) => { const o = (L?.[k]?.length ? L[k] : LD[k]).filter(x => x !== OT); return k === 'org' && !raw ? [...new Set([...depts(L).map(d => d.n), ...o])] : o; };
  /* اختيار واحد مع «أخرى»، أو عدة اختيارات (many) */
  function pick(id, t, o, v, x = {}) {
    v = v || ''; const oth = v && !o.includes(v), box = (hid, val) => `<input class="f" id="${id}-o" aria-label="اكتب: ${E(t)}" placeholder="اكتبها هنا" maxlength="${x.max || 150}" value="${E(val)}" ${hid ? 'hidden' : ''}>`;
    if (x.many) return `<fieldset style="margin:0" id="${id}" data-pick="many" data-t="${E(t)}"><legend style="font-size:16px">${t} <span class="sm mut" style="font-weight:400">(يمكن اختيار أكثر من إجابة)</span></legend><div class="op" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">${[...o, OT].map(y => `<label><input type="checkbox" name="${id}" value="${E(y)}" data-oth="${id}"><span>${E(y)}</span></label>`).join('')}</div><div style="margin-top:8px">${box(1, '')}</div></fieldset>`;
    return `<div style="display:grid;gap:8px"><label class="l">${t}<select class="f" id="${id}" data-pick="one" data-oth="${id}" data-t="${E(t)}" ${x.opt ? '' : 'required'}><option value="">اختر</option>${[...o, OT].map(y => `<option ${y === v || oth && y === OT ? 'selected' : ''}>${E(y)}</option>`).join('')}</select></label>${box(!oth, oth ? v : '')}</div>`;
  }
  const picked = id => { const e = $(id), o = $(id + '-o').value.trim(); if (e.dataset.pick === 'one') return e.value === OT ? o : e.value; return [...e.querySelectorAll(':checked')].map(x => x.value === OT ? o : x.value).filter(Boolean).join('، '); };
  /* يعيد اسم أول خانة اختير فيها «أخرى» ولم تُكتب، أو تُركت وهي مطلوبة */
  const unpicked = ids => { const i = ids.find(i => { const e = $(i), o = $(i + '-o'); return !o.hidden && !o.value.trim() || e.dataset.pick === 'many' && !picked(i); }); if (!i) return null; const o = $(i + '-o'); if (!o.hidden) o.focus(); else $(i).scrollIntoView({ block: 'center' }); return $(i).dataset.t; };
  D.addEventListener('change', e => { const i = e.target.dataset?.oth; if (!i) return; const x = $(i), o = $(i + '-o'), on = x.dataset.pick === 'one' ? x.value === OT : [...x.querySelectorAll(':checked')].some(y => y.value === OT); if (o.hidden === on) { o.hidden = !on; if (on) o.focus(); else o.value = ''; } });
  /* نص الدعوة ورابطها. x: n الاسم، p الرقم، g رقم البرنامج، m أرقام المقررات، k الرمز، r تذكير */
  const slink = (f, x, base) => base + 's/?t=' + f.token + (x.m?.length ? '&m=' + x.m.join('.') : x.g >= 0 ? '&p=' + x.g : '') + (x.k ? '#k=' + x.k : '');
  const mats = (f, x) => { const C = f.courses || [], P = [...new Set(C.map(c => c.p))]; return x.m?.length ? x.m.map(i => C[i]).filter(Boolean) : x.g >= 0 ? C.filter(c => c.p === P[x.g]) : []; };
  const invite = (f, x, base) => { const L = mats(f, x); return `السلام عليكم${x.n ? ' ' + x.n : ''}،\n${x.r ? 'تذكير: إن كنت شاركت فشكرًا لك، ولا تهتم بهذه الرسالة.\n' : ''}نرجو مشاركتك في استبيان «${f.title}»، حتى ${day(f.closes)}.\n${L.length ? '\nمقرراتك:\n' + L.slice(0, 15).map(c => `- ${c.n} (${c.c})`).join('\n') + (L.length > 15 ? '\n- وباقي مقررات البرنامج' : '') + '\nقيّم كل مقرر مرة واحدة، في نحو 3 دقائق.\n' : 'يستغرق دقائق قليلة.\n'}\nالرابط:\n${slink(f, x, base)}\n${x.k ? `رمزك: ${x.k}، وهو مكتوب داخل الرابط. لا ترسله إلى غيرك.\n` : ''}لا يُحفظ اسمك ${x.k ? 'أو رمزك ' : ''}مع إجابتك.\n${f.unit}، معهد الدراسات والبحوث البيئية`; };
  const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), pack = o => b64(JSON.stringify(o));
  /* رابط قصير: دالة HYPERLINK في Excel لا تقبل أكثر من 255 حرفًا، فيُقصر الاسم إن لزم */
  const tiny = (o, base) => { const w = String(o.n || '').replace(/\|/g, ' ').split(' '); for (; ;) { const u = base + 'w/#' + b64([o.t, o.p, o.k || '', o.b || '', o.i || '', o.g ?? -1, (o.m || []).join('.'), o.r ? 1 : '', w.join(' ')].join('|')); if (u.length <= 235 || !w.length) return u; w.pop(); } };
  const unpack = s => { try { const x = new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); if (x[0] === '{') return JSON.parse(x); const [t, p, k, b, i, g, m, r, n] = x.split('|'); return n == null ? null : { t, p, k, b, i, g: +g, m: m ? m.split('.').map(Number) : [], r: !!r, n }; } catch { return null; } };
  W.U = { depts, dfind, dname, dshort, nz, invite, slink, mats, pack, tiny, unpack, LT, LD, list, pick, picked, unpicked, $, ph, nice, wa, E, FT, TH, LC, MO, skin, get, put, face, rpc, toast, day, form, read, axes, AG, AV };
  face(get('unit-font')); skin();
})(window);
