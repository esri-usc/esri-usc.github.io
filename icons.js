/* أيقونات المنصة: خط 3 على شبكة 48. اللون من النص، ولون التمييز من --io */
(function (W) {
  'use strict';
  const K = {
    'chat': '<path d="M8 40l2.6-8A16 16 0 1 1 17 38.200z"/><path d="M17 21h14M17 28h9" stroke="var(--io,#f0a020)"/>',
    'home': '<path d="M6 23 24 7l18 16"/><path d="M11 19v18a4 4 0 0 0 4 4h18a4 4 0 0 0 4-4V19"/><path d="M18 30l4.5 4.5L31 25.5" stroke="var(--io,#f0a020)"/>',
    'cycles': '<path d="M26.81 7.23A17 17 0 0 1 31.59 8.79"/><path d="M36.13 12.08A17 17 0 0 1 39.08 16.15"/><path d="M40.81 21.49A17 17 0 0 1 40.81 26.51"/><path d="M39.08 31.85A17 17 0 0 1 36.13 35.92"/><path d="M31.59 39.21A17 17 0 0 1 26.81 40.77"/><path d="M21.19 40.77A17 17 0 0 1 16.41 39.21"/><path d="M11.87 35.92A17 17 0 0 1 8.92 31.85"/><path d="M7.19 26.51A17 17 0 0 1 7.19 21.49" stroke="var(--io,#f0a020)"/><path d="M8.92 16.15A17 17 0 0 1 11.87 12.08" stroke="var(--io,#f0a020)"/><path d="M16.41 8.79A17 17 0 0 1 21.19 7.23" stroke="var(--io,#f0a020)"/><circle cx="24" cy="24" r="4.5" fill="var(--io,#f0a020)" stroke="none"/>',
    'bank': '<rect x="6" y="17" width="30" height="25" rx="4"/><path d="M12 17v-3a3 3 0 0 1 3-3h24a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3h-3"/><path d="M29.5 25h.01M29.5 33h.01" stroke="var(--io,#f0a020)" stroke-width="4.5"/><path d="M23 25H13M23 33H13"/>',
    'crs': '<path d="M24 13c-4-4-10-5-18-5v28c8 0 14 1 18 5 4-4 10-5 18-5V8c-8 0-14 1-18 5z"/><path d="M24 13v27"/><path d="M30 24l3 3 5-6" stroke="var(--io,#f0a020)"/>',
    'cal': '<rect x="6" y="10" width="36" height="32" rx="4"/><path d="M15 5v9M33 5v9M6 20h36"/><rect x="27" y="26" width="9" height="9" rx="2" fill="var(--io,#f0a020)" stroke="none"/><path d="M13 27h7M13 34h7"/>',
    'imp': '<path d="M42 41H6"/><path d="M37 41V31M27 41V25M17 41V18"/><path d="M39 21 28 13l-5 3L9 6" stroke="var(--io,#f0a020)"/><path d="M9 13V6h7" stroke="var(--io,#f0a020)"/>',
    'rep': '<path d="M12 6h17l9 9v23a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z"/><path d="M29 6v9h9"/><path d="M31 24H19M31 31H23" stroke="var(--io,#f0a020)"/>',
    'meet': '<circle cx="24" cy="15" r="5"/><circle cx="9.5" cy="20" r="3.5"/><circle cx="38.5" cy="20" r="3.5"/><path d="M15 34c0-6 3-10 9-10s9 4 9 10"/><path d="M5 40h38" stroke="var(--io,#f0a020)"/><path d="M4 33c0-3 2-5 5-5M44 33c0-3-2-5-5-5"/>',
    'req': '<path d="M42 28v9a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4v-9"/><path d="M6 28h10l3 5h10l3-5h10"/><path d="M24 6v17M17 16l7 7 7-7" stroke="var(--io,#f0a020)"/>',
    'ref': '<path d="M8 8h8v33H8zM16 8h8v33h-8z"/><path d="M28 11l7.500-2L43 38l-7.500 2z" stroke="var(--io,#f0a020)"/><path d="M4 41h24"/>',
    'set': '<path d="M6 12h22M38 12h4M6 24h5M21 24h21M6 36h16M32 36h10"/><circle cx="33" cy="12" r="5" stroke="var(--io,#f0a020)"/><circle cx="16" cy="24" r="5" stroke="var(--io,#f0a020)"/><circle cx="27" cy="36" r="5" stroke="var(--io,#f0a020)"/>',
    '1': '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="2.5" fill="var(--io,#f0a020)" stroke="none"/><path d="M24 24 40 8" stroke="var(--io,#f0a020)"/>',
    '2': '<path d="M31 8l9 9-22 22-11 2 2-11z"/><path d="M26 13l9 9"/><path d="M28 41h14" stroke="var(--io,#f0a020)"/>',
    '3': '<circle cx="21" cy="21" r="14"/><path d="M31.5 31.5 42 42"/><path d="M15 21l4.5 4.5L27.5 17" stroke="var(--io,#f0a020)"/>',
    '4': '<path d="M18 27c0-4-3-6-3-11a9 9 0 0 1 18 0c0 5-3 7-3 11"/><path d="M9 34a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4v2H9z"/><path d="M9 42h30" stroke="var(--io,#f0a020)"/>',
    '5': '<path d="M42 6 6 21l13 6 6 14z"/><path d="M42 6 19 27" stroke="var(--io,#f0a020)"/>',
    '6': '<path d="M42 9H22M42 24H12M42 39H28"/><path d="M20 4v40" stroke="var(--io,#f0a020)"/>',
    '7': '<path d="M12 6h17l9 9v23a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z"/><path d="M29 6v9h9"/><circle cx="23" cy="27" r="6.5" stroke="var(--io,#f0a020)"/><path d="M19.5 32.5 18 40l5-2.5 5 2.5-1.5-7.5" stroke="var(--io,#f0a020)"/>',
    '8': '<path d="M18 36c0-4-7-7-7-16a13 13 0 0 1 26 0c0 9-7 12-7 16z"/><path d="M20 43h8"/><path d="M24 28V16M18.5 21.5 24 16l5.5 5.5" stroke="var(--io,#f0a020)"/>',
    '9': '<rect x="8" y="9" width="32" height="33" rx="4"/><rect x="17" y="5" width="14" height="8" rx="3"/><path d="M31 22l-3 3-1.5-1.5M31 32l-3 3-1.5-1.5" stroke="var(--io,#f0a020)"/><path d="M21 24h-6M21 34h-6"/>',
    '10': '<path d="M6 19v10h7l15 9V10l-15 9z"/><path d="M34 18c3 3 3 9 0 12M39 13c6 6 6 16 0 22" stroke="var(--io,#f0a020)"/>',
    'head': '<circle cx="24" cy="16" r="7"/><path d="M10 41c0-8 6-13 14-13s14 5 14 13"/><path d="M24 25.5l-4 5 4 9 4-9z" fill="var(--io,#f0a020)" stroke="none"/>',
    'deputy': '<circle cx="20" cy="16" r="7"/><path d="M6 41c0-8 6-13 14-13s14 5 14 13"/><path d="M37 16v14M31 23h12" stroke="var(--io,#f0a020)"/>',
    'member': '<circle cx="20" cy="16" r="7"/><path d="M6 41c0-8 6-13 14-13s14 5 14 13"/><path d="M32 24l4 4 8-9" stroke="var(--io,#f0a020)"/>',
    'qa': '<path d="M24 5l15 5v12c0 10-6 17-15 21C15 39 9 32 9 22V10z"/><path d="M17 23l5 5 9-10" stroke="var(--io,#f0a020)"/>',
    'org': '<circle cx="18" cy="20" r="7"/><path d="M4 45c0-8 6-13 14-13s14 5 14 13"/><path d="M28 6h14v10h-7l-4 4v-4h-3z" stroke="var(--io,#f0a020)"/>',
    'measure': '<g transform="rotate(-45 24 24)"><rect x="4" y="16" width="40" height="16" rx="3"/><path d="M12 16v6M20 16v9M28 16v6M36 16v9" stroke="var(--io,#f0a020)"/></g>',
    'evaluate': '<path d="M7 34a17 17 0 1 1 34 0"/><path d="M24 34 32 20" stroke="var(--io,#f0a020)"/><circle cx="24" cy="34" r="3" fill="var(--io,#f0a020)" stroke="none"/><path d="M7 41h34"/>',
    'privacy': '<rect x="9" y="21" width="30" height="21" rx="4"/><path d="M15 21v-5a9 9 0 0 1 18 0v5"/><circle cx="24" cy="30" r="2.5" fill="var(--io,#f0a020)" stroke="none"/><path d="M24 31v4" stroke="var(--io,#f0a020)"/>',
    'qr': '<rect x="6" y="6" width="13" height="13" rx="2"/><rect x="29" y="6" width="13" height="13" rx="2"/><rect x="6" y="29" width="13" height="13" rx="2"/><path d="M29 30h5v5M42 29v4M29 42h4M41 41h.01" stroke="var(--io,#f0a020)"/>',
    'reminder': '<path d="M12 34V21a12 12 0 0 1 24 0v13l4 3H8z"/><path d="M20 42h8"/><circle cx="36" cy="11" r="5" fill="var(--io,#f0a020)" stroke="none"/>',
    'backup': '<path d="M14 37a9 9 0 0 1-1-18 12 12 0 0 1 23-1 9.5 9.5 0 0 1-1 19"/><path d="M24 23v18M17.5 34.5 24 41l6.5-6.5" stroke="var(--io,#f0a020)"/>',
    'training': '<path d="M24 9 3 19l21 10 21-10z"/><path d="M12 24v11c3 4 7 5 12 5s9-1 12-5V24"/><path d="M45 19v12" stroke="var(--io,#f0a020)"/>',
    'evidence': '<path d="M40 22 25 37a9 9 0 0 1-13-13L27 9a6 6 0 0 1 9 9L21 33a3 3 0 0 1-4-4l13-13"/>'
  };
  W.IC = (k, s) => K[k] ? `<svg class="ic" width="${s || 24}" height="${s || 24}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${K[k]}</svg>` : '';
})(window);
