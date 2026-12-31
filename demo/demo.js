/* نسخة التدريب: قاعدة البيانات نفسها، لكنها تعمل داخل هذا المتصفح ولا تتصل بالبيانات الفعلية. */
(function (W, D) {
  'use strict';
  const dir = D.currentScript.src.replace(/demo\.js.*$/, ''), CDN = 'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.6.4/dist/index.js';
  const T = 'settings staff surveys versions cycles responses texts codes rate actions meetings decisions requests plan log joins courses uses batches sends'.split(' '), ID = 'cycles actions meetings decisions requests log'.split(' ');
  const WHO = { head: 'رئيس الوحدة', deputy: 'نائب الرئيس', member: 'عضو الوحدة', qa: 'وحدة الجودة', org: 'صاحب طلبات' };
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  try { Object.keys(localStorage).filter(k => k.startsWith('unit-s-')).forEach(k => /-(ok|id|ids|done)$/.test(k) ? /\/s\//.test(location.pathname) && k.includes(new URLSearchParams(location.search).get('t') || '#') && localStorage.removeItem(k) : 0); } catch { }
  const who = () => WHO[ls.get('unit-demo-who')] ? ls.get('unit-demo-who') : 'head';
  const idb = (m, f) => new Promise((ok, no) => { const o = indexedDB.open('unit-demo', 1); o.onupgradeneeded = () => o.result.createObjectStore('s'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('s', m), r = f(t.objectStore('s')); t.oncomplete = () => { ok(r.result); o.result.close(); }; t.onerror = () => no(t.error); }; });
  let db, types, stamp;
  async function save() { const q = await db.query('select ' + T.map(t => `(select coalesce(jsonb_agg(to_jsonb(x)), '[]') from public.unit_${t} x) as ${t}`).join(',')); stamp = String(Date.now()) + Math.random(); await idb('readwrite', s => s.put(JSON.stringify(q.rows[0]), 'v3')); ls.set('unit-demo-v', stamp); }
  async function clear() { await db.exec(`truncate ${T.filter(t => !['settings', 'staff', 'surveys', 'plan'].includes(t)).map(t => 'public.unit_' + t).join(',')} restart identity cascade`); }
  async function restore(given) {
    const j = given ? 1 : await idb('readonly', s => s.get('v3')); if (!j) return false; const d = given || JSON.parse(j);
    await db.exec(`truncate ${T.map(t => 'public.unit_' + t).join(',')} restart identity cascade`);
    for (const t of T) await db.query(`insert into public.unit_${t} overriding system value select * from jsonb_populate_recordset(null::public.unit_${t}, $1::text::jsonb)`.replace(ID.includes(t) ? '' : ' overriding system value', ''), [JSON.stringify(d[t] || [])]);
    for (const t of ID) await db.exec(`select setval(pg_get_serial_sequence('public.unit_${t}', 'id'), greatest(1, (select coalesce(max(id), 0) from public.unit_${t})), exists (select 1 from public.unit_${t}))`);
    stamp = ls.get('unit-demo-v'); return true;
  }
  const ready = (async () => {
    const txt = f => fetch(dir + f + '?v=6').then(r => { if (!r.ok) throw new Error('تعذر تحميل نسخة التدريب'); return r.text(); });
    const [{ PGlite }, pre, unit, data] = await Promise.all([import(CDN), txt('pre.sql'), txt('unit.sql'), txt('data.sql')]);
    db = await PGlite.create(); await db.exec(pre); await db.exec(unit.replace(/create extension[^;]*;/, '')); await db.exec(data);
    types = {}; (await db.query("select proname n, proargnames a, array(select format_type(o, null) from unnest(proargtypes::oid[]) o) t from pg_proc where pronamespace = 'public'::regnamespace and proname like 'unit\\_%'")).rows.forEach(r => types[r.n] = Object.fromEntries((r.a || []).map((x, i) => [x, r.t[i]])));
    if (!await restore()) { await db.exec('select demo_staff(); select demo_fill()'); await save(); }
  })();
  let chain = ready; const queue = f => chain = chain.catch(() => { }).then(() => ready).then(f);
  W.UNIT.local = (fn, args) => queue(async () => {
    if (ls.get('unit-demo-v') !== stamp) await restore();
    const open = ['unit_form', 'unit_submit'].includes(fn), a = Object.entries(args || {}), t = types[fn];
    await db.query("select set_config('request.jwt.claims', $1, false)", [open ? '' : JSON.stringify({ email: who() + '@demo.test', app_metadata: { providers: ['google'] } })]);
    const r = (await db.query(`select to_jsonb(public.${fn}(${a.map(([k], i) => `${k} := $${i + 1}::text::${t[k]}`).join(', ')})) o`, a.map(([k, v]) => v == null ? null : t[k] === 'jsonb' ? JSON.stringify(v) : String(v)))).rows[0]?.o ?? null;
    if (!/_(state|results|version|home|see|form)$/.test(fn)) await save(); return r;
  });
  const st = D.createElement('style'); st.textContent = '#dm{background:#ffe08a;color:#3a2c00;padding:8px 16px;font-size:14.5px}#dm .w{display:flex;gap:8px 12px;flex-wrap:wrap;align-items:center}#dm b{flex:1 1 230px}#dm summary{cursor:pointer;min-height:38px;display:flex;align-items:center;text-decoration:underline}#dm details div{display:flex;gap:8px;flex-wrap:wrap;padding-bottom:6px}#dm button,#dm select,#dm a{font:inherit;min-height:38px;border:1px solid #8a6a00;border-radius:8px;background:#fff;color:inherit;padding:4px 12px;text-decoration:none;display:inline-flex;align-items:center}.rep::before{content:"بيانات تجريبية للتدريب، وليست نتائج فعلية";display:block;text-align:center;font-weight:700;background:#ffe08a;color:#3a2c00;padding:6px;margin-bottom:12px}@media print{#dm{display:none}}'; D.head.append(st);
  const b = D.createElement('div'); b.id = 'dm'; const staff = !/\/s\//.test(location.pathname);
  b.innerHTML = `<div class="w"><b>نسخة تدريب. البيانات خيالية ومحفوظة على هذا الجهاز فقط.</b>${staff ? `<label>جرّب كأنك: <select id="dmw">${Object.entries(WHO).map(([k, t]) => `<option value="${k}" ${k === who() ? 'selected' : ''}>${t}</option>`).join('')}</select></label><details><summary>أدوات التدريب</summary><div><button data-d="more">أضف 10 إجابات للمفتوح</button><button data-d="file">جرّب نسخة احتياطية</button><button data-d="empty">أفرغ البيانات</button><button data-d="fill">أعد البيانات التجريبية</button><a href="${dir}../admin/">الموقع الفعلي</a></div></details>` : '<span>يمكنك الإجابة أكثر من مرة: أعد فتح الصفحة.</span>'}</div>`;
  D.body.prepend(b);
  const S = { more: async () => { const n = (await db.query('select demo_more() n')).rows[0].n; if (!n) throw new Error('لا يوجد استبيان مفتوح الآن'); }, empty: async () => { await clear(); await db.exec('select demo_staff()'); }, fill: async () => { await clear(); await db.exec('select demo_staff(); select demo_fill()'); } };
  /* يستعيد ملف النسخة داخل هذا المتصفح فقط، ليثبت أنها سليمة دون لمس البيانات الفعلية */
  const pick = () => { const f = D.createElement('input'); f.type = 'file'; f.accept = '.sql,.txt'; f.onchange = async () => { try {
    const x = await f.files[0].text(), d = JSON.parse(x.split('$bk$')[1] || ''); if (!d.surveys?.length) throw 0; const who4 = Object.keys(WHO).map(k => [k + '@demo.test', WHO[k] + ' (تجريبي)', k]);
    d.staff = d.staff.filter(x => !x.email.endsWith('@demo.test')).concat(who4.map(([email, name, role]) => ({ email, name, role, active: true })));
    await queue(async () => { await restore(d); await save(); }); W.U?.toast(`النسخة سليمة: ${d.cycles.length} دورة، ${d.responses.length} إجابة، ${d.surveys.length} استبيانًا`); setTimeout(() => location.reload(), 3000);
  } catch (e) { W.U?.toast('الملف ليس نسخة سليمة من المنصة'); } }; f.click(); };
  let sure = null;
  b.addEventListener('click', e => { const t = e.target.closest('[data-d]'); if (!t) return; const k = t.dataset.d;
    if (k === 'file') return pick();
    if (k !== 'more' && sure !== k) { sure = k; const o = t.textContent; t.textContent = 'اضغط مرة أخرى للتأكيد'; setTimeout(() => { if (sure === k) { sure = null; t.textContent = o; } }, 4000); return; }
    sure = null; b.querySelectorAll('button').forEach(x => x.disabled = true); t.textContent = 'جارٍ التنفيذ…'; queue(async () => { if (ls.get('unit-demo-v') !== stamp) await restore(); await S[k](); await save(); }).then(() => location.reload(), x => { W.U?.toast(x.message); setTimeout(() => location.reload(), 2500); }); });
  b.addEventListener('change', e => { ls.set('unit-demo-who', e.target.value); location.href = e.target.value === 'org' ? dir : dir + 'admin/'; });
})(window, document);
