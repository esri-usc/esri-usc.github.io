/* تحويل أي تقرير أو خطاب معروض في الصفحة إلى ملف Word ملوّن من اليمين إلى اليسار، داخل المتصفح وبلا خدمة خارجية */
(function (W) {
  'use strict';
  /* الألوان من المظهر المختار في المنصة، وتُقرأ عند كل تنزيل */
  let G, O, INK, MUT, SOFT, SAND, OR, LN, BD, BI, LB, LI; const FULL = 9900, ink = () => { const c = getComputedStyle(document.documentElement), v = (n, d) => { let x = c.getPropertyValue(n).trim().replace('#', '').slice(0, 6); if (x.length === 3) x = [...x].map(y => y + y).join(''); return /^[0-9a-f]{6}$/i.test(x) ? x.toUpperCase() : d; }; [G, O, INK, MUT, SOFT, SAND, OR, LN, BD, BI, LB, LI] = [['--g', '1D5C94'], ['--ac', 'F2B33D'], ['--ink', '15212C'], ['--mut', '4D5F6E'], ['--tint', 'EAF4FB'], ['--sand', 'E1F0FA'], ['--or', 'A8480F'], ['--line', 'CFE0EE'], ['--h', 'C5E4F6'], ['--hi', '14355A'], ['--lt', 'F8B27A'], ['--li', '3D1C00']].map(a => v(...a)); };
  const X = s => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/', OD = NS + 'officeDocument/2006/relationships';
  const png = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), k = Math.min(220 / i.naturalWidth, 220 / i.naturalHeight); x.beginPath(); x.arc(110, 110, 110, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip(); x.drawImage(i, 110 - i.naturalWidth * k / 2, 110 - i.naturalHeight * k / 2, i.naturalWidth * k, i.naturalHeight * k); const b = await new Promise(r => c.toBlob(r, 'image/png')); return new Uint8Array(await b.arrayBuffer()); };
  function build(pages, foot) {
    ink();
    const links = [], lists = []; let brk = false;
    const rpr = o => `<w:rPr><w:rFonts w:ascii="${o.f || 'Arial'}" w:hAnsi="${o.f || 'Arial'}" w:cs="${o.f || 'Arial'}" w:eastAsia="${o.f || 'Arial'}"/>${o.b ? '<w:b/><w:bCs/>' : ''}<w:color w:val="${o.c || INK}"/><w:sz w:val="${o.z || 24}"/><w:szCs w:val="${o.z || 24}"/>${o.u ? '<w:u w:val="single"/>' : ''}${o.bg ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.bg}"/>` : ''}${o.ltr ? '' : '<w:rtl/>'}</w:rPr>`;
    const run = (t, o) => t.split('\n').map((x, i) => (i ? `<w:r>${rpr(o)}<w:br/></w:r>` : '') + (x ? `<w:r>${rpr(o)}<w:t xml:space="preserve">${X(x)}</w:t></w:r>` : '')).join('');
    const skip = n => n.nodeType === 1 && (n.matches('.np,input,textarea,select,script,svg,img,.ctl,[hidden],.i') || n.tagName === 'BUTTON' && !n.matches('.lk'));
    function inl(n, o) {
      let s = ''; for (const k of n.childNodes) {
        if (k.nodeType === 3) { const t = o.pre ? k.data : k.data.replace(/[ \t\r\n]+/g, ' '); for (const u of t.split(/([☐✓])/)) if (u) s += run(u, /[☐✓]/.test(u) ? { ...o, b: 0, f: 'Segoe UI Symbol' } : { ...o, ltr: !/[\u0600-\u06ff]/.test(u) && /[A-Za-z]{2}/.test(u) }); continue; }
        if (k.nodeType !== 1 || skip(k)) continue; const t = k.tagName;
        if (t === 'BR') s += '<w:r><w:br/></w:r>';
        else if (t === 'A' && /^https?:/.test(k.getAttribute('href') || '')) { links.push(k.href); s += `<w:hyperlink r:id="L${links.length}">${inl(k, { ...o, c: '1A5FB4', u: 1 })}</w:hyperlink>`; }
        else if (k.matches('.tag')) { const g = k.matches('.g'), r = k.matches('.o'); s += run(' ' + k.textContent.trim() + ' ', { ...o, b: 1, c: g ? 'FFFFFF' : r ? LI : INK, bg: g ? G : r ? LB : SAND }) + run(' ', o); }
        else s += inl(k, { ...o, b: o.b || t === 'B' || t === 'STRONG', c: /--or/.test(k.getAttribute('style') || '') ? OR : o.c });
      } return s;
    }
    const par = (body, p = {}) => `<w:p><w:pPr>${p.style ? `<w:pStyle w:val="${p.style}"/>` : ''}${p.keep ? '<w:keepNext/>' : ''}${p.brk ? '<w:pageBreakBefore/>' : ''}${p.num ? `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${p.num}"/></w:numPr>` : ''}${p.bar ? `<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="3" w:color="${p.bar}"/></w:pBdr>` : ''}${p.bg ? `<w:shd w:val="clear" w:color="auto" w:fill="${p.bg}"/>` : ''}<w:bidi/><w:spacing w:before="${p.sb ?? 0}" w:after="${p.sa ?? 110}" w:line="${p.ln || 288}" w:lineRule="auto"/><w:jc w:val="${p.jc || 'left'}"/></w:pPr>${body}</w:p>`;
    const cell = (w, body, o = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${o.span > 1 ? `<w:gridSpan w:val="${o.span}"/>` : ''}${o.line ? '<w:tcBorders><w:bottom w:val="single" w:sz="8" w:space="0" w:color="000000"/></w:tcBorders>' : ''}${o.bg ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.bg}"/>` : ''}<w:vAlign w:val="${o.va || 'center'}"/></w:tcPr>${body}</w:tc>`;
    const tbl = (g, rows, line, mar) => `<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="${g.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(k => `<w:${k} w:val="${line ? 'single' : 'nil'}" w:sz="4" w:space="0" w:color="${LN}"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="${mar ?? 60}" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="${mar ?? 60}" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${g.map(x => `<w:gridCol w:w="${x}"/>`).join('')}</w:tblGrid>${rows}</w:tbl>`;
    const gap = h => `<w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0" w:line="${h || 120}" w:lineRule="exact"/></w:pPr></w:p>`;
    function table(t) {
      const R = [...t.rows].filter(r => !r.closest('.np')), n = Math.max(...R.map(r => [...r.cells].reduce((a, c) => a + c.colSpan, 0))), L = Array(n).fill(4);
      R.forEach(r => { let j = 0; for (const c of r.cells) { const s = c.textContent.trim(); if (c.colSpan === 1) L[j] = Math.max(L[j], Math.min(46, s.length), Math.min(20, ...[Math.max(0, ...s.split(/\s+/).map(x => x.length + 2))])); j += c.colSpan; } });
      const q = L.map(x => Math.sqrt(x) * (x < 5 ? .8 : 1)), S = q.reduce((a, b) => a + b, 0), g = t.dataset.g ? t.dataset.g.split(',').map(x => Math.round(x / 100 * FULL)) : q.map(x => Math.round(x / S * FULL)), pf = t.matches('.pf,.fl'), z = pf ? (n > 8 ? 18 : 20) : n > 8 ? 17 : n > 6 ? 19 : 21; let k = 0;
      const rows = R.map(r => { const h = !!r.closest('thead'); let j = 0; const ax = r.matches('.ax'); if (!h && !r.matches('.cm')) k++; if (ax) k = 0; return `<w:tr><w:trPr><w:cantSplit/>${h ? '<w:tblHeader/>' : ''}</w:trPr>${[...r.cells].map(c => { const w = g.slice(j, j + c.colSpan).reduce((a, b) => a + b, 0), first = !j; j += c.colSpan; return cell(w, par(inl(c, { z: pf && !h && c.matches('.c') ? 26 : pf && h && c.matches('.c') ? 15 : z, b: h || ax || !pf && first && n > 1 && n < 7, c: h ? 'FFFFFF' : INK }), { sa: 0, ln: pf ? 250 : 264, jc: c.matches('.c') ? 'center' : '', keep: ax }), { span: c.colSpan, bg: h ? G : ax ? SAND : k % 2 ? 'FFFFFF' : SOFT }); }).join('')}</w:tr>`; }).join('');
      return tbl(g, rows, 1) + gap(200);
    }
    function bar(n) {
      const [a, , v] = n.children, i = n.querySelector('.x i'), p = Math.max(2, Math.min(98, parseFloat(i?.style.width) || 2)), low = n.matches('.l'), w = 5200, f = Math.round(w * p / 100);
      return tbl([3600, f, w - f, 1100], `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cell(3600, par(inl(a, { z: 21 }), { sa: 0 }))}${cell(f, par('', { sa: 0 }), { bg: low ? OR : G })}${cell(w - f, par('', { sa: 0 }), { bg: 'DCE6ED' })}${cell(1100, par(inl(v, { z: 22, b: 1, c: low ? OR : G }), { sa: 0, jc: 'center' }))}</w:tr>`, 0, 20) + gap(70);
    }
    const heads = n => [...n.querySelectorAll('.h h3,.h p')];
    function blk(n) {
      let s = ''; for (const k of n.childNodes) {
        if (k.nodeType === 3) { if (k.data.trim()) s += par(run(k.data.trim(), {})); continue; } if (k.nodeType !== 1 || skip(k) || k.matches('.h')) continue;
        const t = k.tagName, P = { brk }; if (/^(H[1-6]|P)$/.test(t)) brk = false;
        if (k.matches('.brk')) P.brk = true;
        if (t === 'TABLE') s += table(k);
        else if (k.matches('.bar')) s += bar(k);
        else if (k.matches('.sg,p.row.sp')) { const c = [...k.children], w = Math.round(FULL / c.length); s += (k.matches('.dl') ? '' : gap(360)) + tbl(c.map(() => w), `<w:tr>${c.map(x => cell(w, par(inl(x, { b: 1, z: 21 }), { sa: 0 }))).join('')}</w:tr>`, 0) + gap(); }
        else if (t === 'H2') s += par(inl(k, { b: 1, z: 30, c: 'FFFFFF' }), { ...P, keep: 1, bg: G, sb: P.brk ? 0 : 280, sa: 160, style: 'Heading1' });
        else if (t === 'H3') s += par(inl(k, { b: 1, z: 27, c: G }), { ...P, keep: 1, bar: O, sb: 220, sa: 110, style: 'Heading2' });
        else if (/^H[4-6]$/.test(t)) s += par(inl(k, { b: 1, z: 24, c: OR }), { ...P, keep: 1, sb: 160, sa: 80, style: 'Heading3' });
        else if (k.matches('.ln')) s += `<w:p><w:pPr><w:tabs><w:tab w:val="left" w:leader="dot" w:pos="9600"/></w:tabs><w:bidi/><w:spacing w:before="170" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:color w:val="9AAEBD"/></w:rPr><w:tab/></w:r></w:p>`;
        else if (t === 'P') { const b = k.dataset.w ? run(k.dataset.w, { z: 20, c: MUT }) : inl(k, { z: k.matches('.sm') ? 20 : 24, c: k.matches('.mut') ? MUT : INK, pre: /pre-line/.test(k.getAttribute('style') || '') }); if (b) s += par(b, { ...P, bg: k.matches('.note') ? SAND : k.matches('.sj') ? SOFT : '', bar: k.matches('.sj') ? O : '', keep: k.matches('.sj,.qq,.how') }); }
        else if (t === 'UL' || t === 'OL') { let id = 1; if (t === 'OL') { lists.push(k.start || 1); id = lists.length + 1; } for (const l of k.children) s += par(inl(l, { z: 24 }), { num: id, sa: 60 }); s += gap(100); }
        else if (t !== 'BR') s += blk(k);
      } return s;
    }
    let pid = 0;
    const pic = (r, e) => `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${e}" cy="${e}"/><wp:docPr id="${++pid}" name="logo${pid}"/><a:graphic xmlns:a="${NS}drawingml/2006/main"><a:graphicData uri="${NS}drawingml/2006/picture"><pic:pic xmlns:pic="${NS}drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${pid}" name="logo"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${r}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${e}" cy="${e}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
    const band = n => { const L = heads(n), a = 1500, m = FULL - 2 * a, E = 760000, W_ = n.matches('.lt'), K = W_ ? { line: 1 } : { bg: BD }; return tbl([a, m, a], `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cell(a, par(pic('I1', E), { jc: 'center', sa: 0 }), K)}${cell(m, L.map((x, i) => par(inl(x, { b: !i, z: i ? 21 : 30, c: W_ ? '000000' : BI }), { jc: 'center', sa: 20 })).join('') || par(''), K)}${cell(a, par(pic('I2', E), { jc: 'center', sa: 0 }), K)}</w:tr>${W_ ? '' : `<w:tr><w:trPr><w:trHeight w:val="70" w:hRule="exact"/></w:trPr>${cell(FULL, gap(60), { span: 3, bg: O })}</w:tr>`}`, 0, W_ ? 110 : 60) + gap(200); };
    const body = pages.map((n, i) => (i ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : '') + (n.querySelector('.h') ? band(n) : '') + blk(n)).join('');
    const ns = `xmlns:w="${NS}wordprocessingml/2006/main" xmlns:r="${OD}" xmlns:wp="${NS}drawingml/2006/wordprocessingDrawing"`;
    const fld = f => `<w:r>${rpr({ z: 18, c: MUT })}<w:fldChar w:fldCharType="begin"/></w:r><w:r>${rpr({ z: 18, c: MUT })}<w:instrText xml:space="preserve"> ${f} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r>${rpr({ z: 18, c: MUT })}<w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
    const num = (id, f, t) => `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${f}"/><w:lvlText w:val="${t}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="500" w:hanging="360"/></w:pPr><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:bCs/><w:color w:val="${f === 'bullet' ? O : G}"/></w:rPr></w:lvl></w:abstractNum>`;
    return {
      links, doc: `${H}<w:document ${ns}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="F1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="1003" w:bottom="850" w:left="1003" w:header="400" w:footer="400" w:gutter="0"/><w:bidi/></w:sectPr></w:body></w:document>`,
      foot: `${H}<w:ftr ${ns}>${par(run(foot + '   ·   صفحة ', { z: 18, c: MUT }) + fld('PAGE') + run(' من ', { z: 18, c: MUT }) + fld('NUMPAGES'), { jc: 'center', sa: 0 })}</w:ftr>`,
      num: `${H}<w:numbering ${ns}>${num(0, 'bullet', '●')}${num(1, 'decimal', '%1.')}<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${lists.map((s, i) => `<w:num w:numId="${i + 2}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="${s}"/></w:lvlOverride></w:num>`).join('')}</w:numbering>`,
      sty: `${H}<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="ar-EG" w:bidi="ar-EG"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${[1, 2, 3].map(i => `<w:style w:type="paragraph" w:styleId="Heading${i}"><w:name w:val="heading ${i}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:outlineLvl w:val="${i - 1}"/></w:pPr></w:style>`).join('')}</w:styles>`
    };
  }
  /* els: عنصر أو أكثر، كل منها يبدأ في صفحة جديدة */
  async function make(els, root, foot) {
    const P = [].concat(els), d = build(P, foot), rel = (i, t, u, x) => `<Relationship Id="${i}" Type="${OD}/${t}" Target="${X(u)}"${x ? ' TargetMode="External"' : ''}/>`, [a, b] = await Promise.all([png(root + 'img/usc.webp'), png(root + 'img/esri.webp')]);
    const ct = (p, t) => `<Override PartName="/word/${p}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${t}+xml"/>`;
    return W.XL.zip([['[Content_Types].xml', `${H}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${ct('document', 'document.main')}${ct('styles', 'styles')}${ct('numbering', 'numbering')}${ct('footer1', 'footer')}${ct('settings', 'settings')}</Types>`],
      ['_rels/.rels', `${H}<Relationships xmlns="${NS}package/2006/relationships">${rel('R1', 'officeDocument', 'word/document.xml')}</Relationships>`],
      ['word/document.xml', d.doc], ['word/styles.xml', d.sty], ['word/numbering.xml', d.num], ['word/settings.xml', `${H}<w:settings xmlns:w="${NS}wordprocessingml/2006/main"><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`], ['word/footer1.xml', d.foot],
      ['word/_rels/document.xml.rels', `${H}<Relationships xmlns="${NS}package/2006/relationships">${rel('S1', 'styles', 'styles.xml')}${rel('N1', 'numbering', 'numbering.xml')}${rel('F1', 'footer', 'footer1.xml')}${rel('T1', 'settings', 'settings.xml')}${rel('I1', 'image', 'media/usc.png')}${rel('I2', 'image', 'media/esri.png')}${d.links.map((u, i) => rel('L' + (i + 1), 'hyperlink', u, 1)).join('')}</Relationships>`],
      ['word/media/usc.png', a], ['word/media/esri.png', b]], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }
  W.WORD = { make };
})(window);
