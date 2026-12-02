// ════════════════════════════════════════════════════════════════════════════
// router.js — egen adresse per side, så tilbake/frem-knappene i nettleseren
// hopper mellom sidene (og en side kan bokmerkes / deles som lenke).
//
//   …/Music-Vault/#beats   …/#album   …/#lyric-lab   osv.
//
// Fanene byttes fortsatt av de eksisterende .tab-btn-knappene. Routeren
// følger med på hvilken knapp som er aktiv (uansett HVORDAN den ble aktiv —
// klikk, snarvei på Hjem, høyreklikkmeny …) og legger inn en historikk-
// oppføring. Ved tilbake/frem klikker den riktig knapp. Spørreparametere
// (delingslenker o.l.) røres ikke.
// ════════════════════════════════════════════════════════════════════════════
(function(){
  'use strict';
  const SLUG = {
    hjem:'hjem', beats:'beats', docs:'docs', mixtapes:'mixtapes', albums:'album',
    pipeline:'pipeline', lyriclab:'lyric-lab', archive:'arkivert', label:'label',
    adminpanel:'admin', integrations:'integrasjoner', artistpage:'artistside'
  };
  const TAB = {};
  Object.keys(SLUG).forEach(t => { TAB[SLUG[t]] = t; });
  TAB.albums = 'albums'; TAB.lyriclab = 'lyriclab'; TAB.archive = 'archive'; TAB.home = 'hjem'; TAB.explore = 'hjem';
  // Engelske adresser virker også (#archived, #artist-page …) — ellers havnet man stille på Hjem
  Object.assign(TAB, { archived:'archive', 'artist-page':'artistpage', artist:'artistpage', integrations:'integrations', album:'albums', 'lyric-lab':'lyriclab', lyrics:'lyriclab', settings:'hjem' });
  const TITLE = 'Music Vault';

  let current = null;        // fanen adressen viser nå
  const pendingSub = {};     // det som er åpent inne i en side som ikke er registrert ennå
  let applying = false;      // vi bytter fane fordi adressen endret seg

  const btnFor = tab => document.querySelector('.tab-btn[data-tab="' + tab + '"]');
  const activeTab = () => document.querySelector('.tab-btn.active')?.dataset?.tab || null;
  const tabFromHash = () => {
    const h = decodeURIComponent((location.hash || '').replace(/^#\/?/, '')).toLowerCase().split(/[/?]/)[0];
    return TAB[h] || null;
  };
  const unlocked = () => {
    const ls = document.getElementById('lockScreen');
    return !ls || getComputedStyle(ls).display === 'none';
  };
  const SLUG_EN = { hjem:'home', albums:'albums', lyriclab:'lyric-lab', archive:'archived', integrations:'integrations', artistpage:'artist-page' };
  const slugFor = tab => (window.mvI18n && window.mvI18n.lang === 'en' && SLUG_EN[tab]) || SLUG[tab] || tab;
  const urlFor = tab => location.pathname + location.search + '#' + slugFor(tab);
  const label = tab => (btnFor(tab)?.textContent || '').trim();

  function setTitle(tab){
    const l = label(tab);
    document.title = l && tab !== 'hjem' ? l + ' · ' + TITLE : TITLE;
  }

  // Fanen ble byttet i appen → oppdater adressen
  function onTabChanged(){
    if (!unlocked()) return;
    const tab = activeTab(); if (!tab || tab === current) return;
    const prev = current; current = tab; setTitle(tab);
    if (applying) return;
    // Har siden allerede sagt hva som er åpent inne i den (setSub før fanen ble registrert), tas det med
    const sub = pendingSub[tab]; delete pendingSub[tab];
    const url = urlFor(tab) + (sub ? '/' + sub : '');
    if (prev === null) history.replaceState({ mvTab: tab }, '', url);   // første side: ingen ekstra steg
    else history.pushState({ mvTab: tab }, '', url);
  }

  // Adressen endret seg (tilbake/frem, eller lenke) → bytt fane
  function goTo(tab){
    const b = btnFor(tab);
    if (!b || b.style.display === 'none' || getComputedStyle(b).display === 'none'){
      // Siden finnes ikke for denne brukeren (f.eks. Admin) → vis Hjem
      tab = 'hjem';
      history.replaceState({ mvTab: tab }, '', urlFor(tab));
    }
    if (tab === activeTab()){ current = tab; setTitle(tab); return; }
    applying = true;
    try{ btnFor(tab)?.click(); }
    finally{ setTimeout(()=>{ applying = false; current = activeTab(); setTitle(current); }, 0); }
  }

  function onPop(){
    if (!unlocked()) return;
    const raw = (location.hash || '').replace(/^#\/?/, '');
    const tab = tabFromHash() || 'hjem';
    if (raw && !tabFromHash() && typeof window.showToast === 'function') window.showToast('Fant ikke siden — viser Hjem');
    const parts = subFromHash();
    goTo(tab); restoreSub(tab, parts);   // også det som var åpent inne i siden (album, låt, Pipeline-visning)
  }

  // Det som er åpent inne i en side står i adressen, så oppdatering, tilbake og lenker lander riktig:
  //   #album/<id>   #pipeline/<prosjekt>[/board]   #lyric-lab/<låt>
  // replaceState: ingen ekstra steg i historikken.
  const subFromHash = () => { const parts = (location.hash || '').replace(/^#\/?/, '').split('?')[0].split('/'); return parts.length > 1 ? parts.slice(1).map(decodeURIComponent) : []; };
  function restoreSub(tab, parts){
    if (!parts || !parts.length) return;
    setTimeout(()=>{ try{
      if (tab === 'albums' && typeof window.openAlbum === 'function') window.openAlbum(parts[0]);
      else if (tab === 'lyriclab' && typeof window.openInLyricLab === 'function') window.openInLyricLab(parts[0]);
      else if (tab === 'pipeline'){
        localStorage.setItem('mv_pl_project', parts[0]);
        if (parts[1] === 'board') localStorage.setItem('mv_pl_subtab', 'board');
        if (typeof window.renderPipelineV2 === 'function') window.renderPipelineV2();
      }
    }catch(e){} }, 120);
  }
  function setSub(tab, sub){
    if (!unlocked() || activeTab() !== tab) return;
    // Fanen er ikke registrert ennå (siden tegnes før routeren ser fanebyttet): husk det til da,
    // ellers ville vi skrevet over forrige sides oppføring i historikken
    if (current !== tab){ pendingSub[tab] = sub || ''; return; }
    const url = location.pathname + location.search + '#' + slugFor(tab) + (sub ? '/' + sub : '');
    if (location.href.endsWith(url)) return;
    history.replaceState({ mvTab: tab, sub: sub || null }, '', url);
  }
  // Fanen i nettleseren viser hva som er åpent: «Kobber · Lyric Lab · Music Vault»
  const setName = (tab, name) => { if (name && activeTab() === tab) document.title = name + ' · ' + (label(tab) || tab) + ' · ' + TITLE; else if (activeTab() === tab) setTitle(tab); };
  const setAlbum = id => {
    setSub('albums', id ? encodeURIComponent(id) : '');
    const st = typeof state !== 'undefined' ? state : window.state;   // state er en global «let», ikke på window
    const a = id && st && (st.albums || []).find(x => String(x.id) === String(id));
    setName('albums', a && a.name);
  };

  // Første visning etter innlogging: følg adressen hvis den peker på en side
  let started = false;
  function start(){
    if (started || !unlocked()) return;
    started = true;
    const want = tabFromHash(), parts = subFromHash();
    if (want && want !== activeTab()){
      // Vent litt så pakke/rolle har bestemt hvilke faner som vises
      setTimeout(()=>{ current = null; goTo(want); current = activeTab(); history.replaceState({ mvTab: current }, '', urlFor(current)); setTitle(current); restoreSub(want, parts); }, 350);
    } else {
      onTabChanged(); restoreSub(want || activeTab(), parts);
    }
  }

  function init(){
    const nav = document.querySelector('.mv-tabs') || document.body;
    new MutationObserver(()=>{ if (started) onTabChanged(); })
      .observe(nav, { subtree:true, attributes:true, attributeFilter:['class'] });
    // Låseskjermen skjules ved innlogging → start
    const ls = document.getElementById('lockScreen');
    if (ls) new MutationObserver(()=>{ if (unlocked()) start(); else { started = false; current = null; } })
      .observe(ls, { attributes:true, attributeFilter:['style','class'] });
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', ()=>{ if (started && tabFromHash() && tabFromHash() !== activeTab()) onPop(); });
    start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.mvRouter = { goTo, slug: t => SLUG[t], setAlbum, setSub, setName };
})();
