/* أدوات مشتركة بين كل الصفحات */
(function (W) {
  'use strict';
  const D = document, $ = i => D.getElementById(i), E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const FT = { 'Almarai': 'المراعي', 'Cairo': 'القاهرة', 'Tajawal': 'تجوال', 'Readex Pro': 'ريدكس', 'IBM Plex Sans Arabic': 'بلكس العربي', 'Noto Naskh Arabic': 'نسخ' };
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } };
  const face = f => { if (!FT[f]) f = 'Almarai'; if (f !== 'Almarai' && !$('ft-' + f)) { const l = D.createElement('link'); l.id = 'ft-' + f; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + ':wght@400;700&display=swap'; D.head.append(l); } D.body.style.setProperty('--ff', '"' + f + '"'); };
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
  W.U = { $, ph, nice, wa, E, FT, get, put, face, rpc, toast, day, form, read, axes, AG, AV };
  face(get('unit-font'));
})(window);
