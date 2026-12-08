// ════════════════════════════════════════════════════════════════════════════
// stages.js — ÉN stegmodell for en låt, brukt av Lyric Lab, Pipeline, Studio-
// visningen i album/mixtapes og boardet.
//
//   Idé → Skriving → Innspilling → Miks → Master → Ferdig
//
// Kilden er låtens «Ferdig %» (beat.done). Steget regnes ut fra prosenten med
// de samme grensene overalt, og å velge et steg setter prosenten inn i stegets
// område (står den allerede der, røres den ikke).
//
//   mvStages.list                → [{ key, label, min, max, set }]
//   mvStages.of(beat)            → stegobjekt
//   mvStages.index(beat)         → 0–5
//   mvStages.set(beat, key)      → endrer beat.done ved behov, returnerer true om endret
//   mvStages.normalizeAlbum(s)   → eldre albumstatus («Mixing», «Mastering») → ny
// ════════════════════════════════════════════════════════════════════════════
(function(){
  'use strict';
  const LIST = [
    { key: 'idea',    label: 'Idé',         min: 0,   max: 0,   set: 0   },
    { key: 'writing', label: 'Skriving',    min: 1,   max: 24,  set: 10  },
    { key: 'record',  label: 'Innspilling', min: 25,  max: 49,  set: 30  },
    { key: 'mix',     label: 'Miks',        min: 50,  max: 74,  set: 55  },
    { key: 'master',  label: 'Master',      min: 75,  max: 99,  set: 80  },
    { key: 'done',    label: 'Ferdig',      min: 100, max: 100, set: 100 },
  ];
  const pct = b => Math.max(0, Math.min(100, Number(b && b.done) || 0));
  const hasAudio  = b => !!(b && (b.audio_url || b.url));
  const hasLyrics = b => !!(b && (((b.lyricSections || []).some(s => s && s.text && s.text.trim())) || String(b.lyrics || '').trim()));

  function index(b){
    const p = pct(b);
    if (p >= 100) return 5;
    if (p >= 75)  return 4;
    if (p >= 50)  return 3;
    if (p >= 25)  return 2;
    // Steget følger bare prosenten, så et valgt steg alltid «blir stående»
    // (lyd/tekst brukes til «neste steg»-hint i Pipeline, ikke til steget).
    return p > 0 ? 1 : 0;
  }
  function of(b){ return LIST[index(b)]; }
  function set(b, key){
    const s = LIST.find(x => x.key === key); if (!b || !s) return false;
    if (index(b) === LIST.indexOf(s)) return false;          // allerede i dette steget
    b.done = s.set;
    return true;
  }
  // Albumstatus brukte «Mixing»/«Mastering» enkelte steder og «Miks»/«Master» andre
  // Samme seks ord som låtstegene — også siste steg («Ferdig», før «Klar for release»)
  const ALBUM = ['Idé', 'Skriving', 'Innspilling', 'Miks', 'Master', 'Ferdig'];
  const ALBUM_ALIASES = { 'Mixing': 'Miks', 'Mastering': 'Master', 'Demo': 'Innspilling', 'Valgt': 'Skriving', 'Klar for release': 'Ferdig' };
  function normalizeAlbum(s){ return ALBUM_ALIASES[s] || s || 'Idé'; }

  // Stegfargen (samme i Pipeline, Studio og Lyric Lab) og ett prosentformat:
  // «18 %» på norsk (mellomrom etter tallet), «18%» på engelsk
  const COLOR = { idea: 'var(--stage-idea)', writing: 'var(--stage-writing)', record: 'var(--stage-record)', mix: 'var(--accent-ink)', master: 'var(--stage-master)', done: 'var(--ok)' };
  LIST.forEach(s => { s.color = COLOR[s.key]; });
  function fmt(n){ const v = Math.round(Number(n) || 0); return (window.mvI18n && window.mvI18n.lang === 'en') ? v + '%' : v + '\u00a0%'; }

  // Én stegvelger overalt (låt i Lyric Lab, album på albumsiden og i Pipeline): en farget pille
  // som er en vanlig <select> under, så den virker med tastatur og skjermleser.
  // pill({ value: albumsteg («Miks») eller låtnøkkel («mix»), album: true|false, onchange: 'js(this.value)', label, id })
  function pill(o){
    const isAlbum = !!o.album;
    const cur = isAlbum ? normalizeAlbum(o.value) : (o.value || 'idea');
    const curKey = isAlbum ? ((LIST.find(s => s.label === cur) || LIST[0]).key) : cur;
    const opts = LIST.map(s => { const v = isAlbum ? s.label : s.key; const on = isAlbum ? s.label === cur : s.key === cur;
      return `<option value="${v}"${on ? ' selected' : ''}>${s.label}</option>`; }).join('');
    return `<select class="ll-status-pill mv-stage-pill ll-stage-${curKey}"${o.id ? ` id="${o.id}"` : ''} aria-label="${o.label || 'Steg'}" onchange="${o.onchange}">${opts}</select>`;
  }

  document.addEventListener('change', e => {
    const el = e.target; if (!el.classList || !el.classList.contains('mv-stage-pill')) return;
    const s = LIST.find(x => x.key === el.value || x.label === normalizeAlbum(el.value)); if (!s) return;
    LIST.forEach(x => el.classList.remove('ll-stage-' + x.key)); el.classList.add('ll-stage-' + s.key);
  }, true);
  // ── Én stegvelger overalt: samme meny (felles menystil) i stedet for nettleserens egen liste ──
  // <select> beholdes under (verdi, onchange, skjermleser); vi viser bare vår meny når den åpnes.
  let stageMenu = null;
  function closeStageMenu(focusSel){ if (!stageMenu) return; const s = stageMenu._sel; stageMenu.remove(); stageMenu = null; if (focusSel && s) s.focus(); }
  function openStageMenu(sel){
    closeStageMenu();
    const m = document.createElement('div'); m.className = 'mv-cm mv-stage-menu'; m.setAttribute('role', 'listbox'); m._sel = sel;
    m.innerHTML = [...sel.options].map(o => { const s = LIST.find(x => x.key === o.value || x.label === normalizeAlbum(o.value)) || LIST[0];
      return `<button type="button" class="mv-cm-item${o.selected ? ' is-current' : ''}" role="option" aria-selected="${o.selected}" data-v="${o.value.replace(/"/g, '&quot;')}"><span class="mv-stage-dot" style="--chip-c:${s.color}"></span><span class="mv-cm-text">${o.text}</span>${o.selected ? '<span class="mv-stage-cur" aria-hidden="true">✓</span>' : ''}</button>`; }).join('');
    document.body.appendChild(m); stageMenu = m;
    const r = sel.getBoundingClientRect(), mh = m.offsetHeight, mw = m.offsetWidth;
    const top = (r.bottom + 6 + mh > innerHeight - 8) ? Math.max(8, r.top - 6 - mh) : r.bottom + 6;
    m.style.top = top + 'px'; m.style.left = Math.max(8, Math.min(innerWidth - mw - 8, r.left)) + 'px';
    m.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return;
      if (sel.value !== b.dataset.v){ sel.value = b.dataset.v; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      closeStageMenu(true); });
    m.addEventListener('keydown', e => { const items = [...m.querySelectorAll('[data-v]')], i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown'){ e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp'){ e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === 'Escape' || e.key === 'Tab'){ e.preventDefault(); e.stopPropagation(); closeStageMenu(true); } });
    (m.querySelector('.is-current') || m.querySelector('[data-v]')).focus();
  }
  document.addEventListener('mousedown', e => {
    const sel = e.target.closest && e.target.closest('select.mv-stage-pill');
    if (sel && !sel.disabled){ e.preventDefault(); stageMenu && stageMenu._sel === sel ? closeStageMenu(true) : (sel.focus(), openStageMenu(sel)); return; }
    if (stageMenu && !stageMenu.contains(e.target)) closeStageMenu(false);
  }, true);
  document.addEventListener('keydown', e => {
    const sel = e.target; if (!(sel instanceof HTMLSelectElement) || !sel.classList.contains('mv-stage-pill')) return;
    if (e.key === 'Enter' || e.key === ' ' || ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.altKey)){ e.preventDefault(); openStageMenu(sel); }
  }, true);
  addEventListener('scroll', () => closeStageMenu(false), true);
  window.mvStages = { list: LIST, of, index, set, pct, fmt, hasAudio, hasLyrics, album: ALBUM, normalizeAlbum, pill };

  // ── Hver låt sin egen CD ───────────────────────────────────────────────────
  // Små, faste forskjeller regnet ut fra låtens ID (samme låt = samme plate):
  // hvor regnbueglansen står, en svak fargetone (sølv, varm, gull, blå, grønn — som CD-R),
  // klart eller frostet nav, og hvor den svake brennringen ligger.
  const TINTS = ['transparent', 'rgb(255 232 196 / .10)', 'rgb(236 200 120 / .16)', 'rgb(150 190 235 / .13)', 'rgb(160 210 180 / .12)', 'rgb(235 205 230 / .10)'];
  // Trykt ring rundt midten (som på en CD-R) — én av seks farger i appens palett, så platene skilles også i små størrelser
  const LABELS = ['rgb(214 129 85 / .55)', 'rgb(201 166 92 / .55)', 'rgb(132 160 120 / .55)', 'rgb(110 140 170 / .55)', 'rgb(150 110 140 / .5)', 'rgb(176 150 120 / .5)'];
  function hash(str){ let h = 2166136261; for (const ch of String(str || '')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  window.mvCdStyle = function(id){
    const h = hash(id);
    const from = h % 360;
    const tint = TINTS[(h >>> 9) % TINTS.length];
    const hub = ((h >>> 13) & 1) ? 'rgb(255 255 255 / .62)' : 'rgb(214 220 226 / .4)';
    const burn = 58 + ((h >>> 17) % 30);                 // 58–87 %
    const label = LABELS[(h >>> 21) % LABELS.length];
    return `--cd-from:${from}deg;--cd-tint:${tint};--cd-hub:${hub};--cd-burn:${burn}%;--cd-label:${label}`;
  };
  // Låtens CD med bildet trykt på etiketten (låtens cover, ellers albumets) — samme «ansikt» overalt
  const cssUrl = u => String(u).replace(/["'\\()\s]/g, c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'));
  // opts.track: spornummer trykt på platen; opts.ring: kant i låtens stegfarge (i albumet, der coverne ofte er like)
  window.mvCdHtml = function(b, cls, art, opts){
    if (!b) return '';
    const pic = art || b.cover || '';
    const o = opts || {};
    const ring = o.ring ? `<i class="mv-cd-ring" style="--cd-ring:${o.ring}"></i>` : '';
    const no = o.track ? `<b class="mv-cd-no">${String(o.track).padStart(2, '0')}</b>` : '';
    return `<span class="mv-cd ${cls || ''}" aria-hidden="true" style="${window.mvCdStyle(b.id)}">${pic ? `<i class="mv-cd-art" style="background-image:url('${cssUrl(pic)}')"></i>` : ''}${ring}${no}</span>`;
  };
})();
