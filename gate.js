/* الدخول بحساب Google، ثم موافقة رئيس الوحدة. الفحص الحقيقي في القاعدة. */
(function (W) {
  'use strict';
  const { $, E, get, put, toast } = U, base = location.href.replace(/[?#].*$/, '').replace(/index\.html$/, '').replace(/(admin|a)\/$/, '');
  const sb = supabase.createClient(UNIT.url, UNIT.key, { auth: { storageKey: 'unit-admin', persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
  const root = base.replace(/demo\/$/, ''), rpc = (n, a) => UNIT.local ? UNIT.local(n, a) : live(n, a), live = async (n, a) => { const { data, error } = await sb.rpc(n, a || {}); if (error) throw new Error(/[؀-ۿ]/.test(error.message) ? error.message : 'تعذر الاتصال. تأكد من الإنترنت ثم أعد المحاولة'); return data; };
  const out = async () => { await sb.auth.signOut(); location.reload(); };
  const G = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-2.8-.4-4H24v7.4h12c-.2 2-1.500 5-4.500 7l6.900 5.300C42.500 36.500 45 31 45 24.500z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300L31.600 35.400c-1.900 1.300-4.400 2.200-7.600 2.200-5.800 0-10.700-3.800-12.500-9.100l-7.100 5.500C8 41.100 15.400 46 24 46z"/><path fill="#FBBC05" d="M11.500 28.500c-.5-1.400-.7-2.900-.7-4.500s.3-3.100.7-4.500l-7.100-5.500C2.900 17 2 20.400 2 24s.9 7 2.400 10z"/><path fill="#EA4335" d="M24 10.400c4.100 0 6.900 1.800 8.500 3.300l6.200-6C34.900 4.200 29.900 2 24 2 15.400 2 8 6.900 4.400 14l7.100 5.500C13.300 14.200 18.200 10.400 24 10.400z"/></svg>';
  /* يعيد بيانات الحساب إن كان مقبولًا، وإلا يعرض شاشة الدخول أو الانتظار */
  async function enter(m) {
    const box = h => { m.innerHTML = `<div class="pan" style="max-width:560px">${h}</div>`; const o = $('gout'); if (o) o.onclick = out; }, other = '<button class="b a" id="gout">ادخل بحساب آخر</button>';
    const { data } = await sb.auth.getSession(), s = data.session;
    if (!s) {
      box(`<img src="${root}img/unit.svg" width="84" height="84" alt="" style="display:block"><h2>الدخول إلى المنصة</h2><p>منصة وحدة القياس والتقويم: الاستبيانات وتقاريرها وطلباتها. ادخل بحساب Google أو ببريدك. في المرة الأولى يصل طلبك إلى رئيس الوحدة ليوافق عليه.</p><button class="b a" id="in" style="gap:10px;background:#fff">${G}الدخول بحساب Google</button>${UNIT.mail ? `<form id="mf" style="display:grid;gap:12px;border-top:1px solid var(--line);padding-top:14px"><label class="l">أو بأي بريد آخر: iCloud أو Outlook أو Yahoo أو بريد الجامعة<input class="f" id="me" type="email" dir="ltr" required autocomplete="email" placeholder="name@icloud.com"></label><button class="b">أرسل رمز الدخول</button></form>` : ''}<p class="sm mut">لا نصل إلى بريدك أو ملفاتك. <a href="${root}privacy/">الخصوصية</a></p>`);
      if ($('mf')) $('mf').onsubmit = async e => {
        e.preventDefault(); const email = $('me').value.trim().toLowerCase(), b = e.target.querySelector('button'); b.disabled = true;
        const { error } = await sb.auth.signInWithOtp({ email }); if (error) { b.disabled = false; return toast(error.status === 429 ? 'انتظر دقيقة ثم اطلب رمزًا جديدًا' : 'تعذر إرسال الرمز. تأكد من البريد وحاول مرة أخرى'); }
        box(`<h2 class="ih">${IC('privacy', 28)}اكتب الرمز</h2><p>أرسلنا رمزًا إلى <bdi>${E(email)}</bdi>. إن لم تجده فابحث في البريد غير المرغوب فيه.</p><form id="cf" style="display:grid;gap:12px"><label class="l">الرمز<input class="f" id="mc" dir="ltr" required inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" style="font-size:24px;letter-spacing:6px;text-align:center"></label><div class="row"><button class="b">دخول</button><button type="button" class="b a" id="bk">بريد آخر أو رمز جديد</button></div></form>`);
        $('mc').focus(); $('bk').onclick = () => enter(m); $('cf').onsubmit = async x => { x.preventDefault(); const { error } = await sb.auth.verifyOtp({ email, token: $('mc').value.trim(), type: 'email' }); if (error) return toast('الرمز غير صحيح أو انتهت مدته'); location.reload(); };
      };
      $('in').onclick = () => { put('unit-back', location.href); sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: root + 'admin/', queryParams: { prompt: 'select_account' } } }); }; return null;
    }
    const bk = get('unit-back'); put('unit-back', null); if (bk && bk.startsWith(root) && bk.split('#')[0] !== location.href.split('#')[0]) { location.replace(bk); return null; }
    let h; try { h = await live('unit_home'); } catch (e) { box(`<h2>تعذر فتح المنصة</h2><p>${E(e.message)}</p>${other}`); return null; }
    if (h.role) { if (UNIT.local) { m.innerHTML = '<p>جارٍ تجهيز نسخة التدريب. أول مرة قد تستغرق نصف دقيقة…</p>'; try { h = await UNIT.local('unit_home'); } catch (e) { box(`<h2>تعذر تجهيز نسخة التدريب</h2><p>${E(e.message)}</p>`); return null; } } return h; }
    const me = `<p class="sm mut">الحساب: <bdi>${E(h.email)}</bdi></p>`;
    if (h.join === 'new') box(`<h2 class="ih">${IC('reminder', 28)}طلبك في انتظار الموافقة</h2><p>وصل الطلب إلى رئيس الوحدة. افتح هذه الصفحة لاحقًا لتعرف النتيجة.</p>${me}<div class="row"><button class="b" id="ref">تحقق الآن</button>${other}</div>`);
    else if (h.join) box(`<h2>${h.join === 'off' ? 'حسابك موقوف' : 'لم تتم الموافقة على طلبك'}</h2><p>للاستفسار تواصل مع وحدة القياس والتقويم.</p>${me}${other}`);
    else {
      box(`<h2>طلب الدخول</h2><p>هذه أول مرة لك هنا. اكتب بياناتك ليوافق عليها رئيس الوحدة.</p>${me}<form id="jf" style="display:grid;gap:14px"><label class="l">الاسم كاملًا<input class="f" id="jn" required minlength="5" maxlength="100" value="${E(s.user.user_metadata?.full_name)}"></label><label class="l">القسم أو جهة العمل<input class="f" id="jo" required maxlength="150"></label><label class="l">لماذا تحتاج الدخول؟ (اختياري)<input class="f" id="jw" maxlength="300"></label><div class="row"><button class="b">أرسل الطلب</button>${other.replace('<button', '<button type="button"')}</div></form>`);
      $('jf').onsubmit = async e => { e.preventDefault(); try { await live('unit_join', { p: { name: $('jn').value, org: $('jo').value, why: $('jw').value } }); enter(m); } catch (x) { toast(x.message); } };
    }
    const r = $('ref'); if (r) r.onclick = () => enter(m).then(x => x && location.reload()); return null;
  }
  const bar = h => { $('tools').innerHTML = `<div class="row np" style="gap:8px"><span class="sm">${E(h.name)}</span><button class="b a" id="gx">خروج</button></div>`; $('gx').onclick = out; };
  W.GATE = { sb, rpc, enter, out, base, root, bar };
})(window);
