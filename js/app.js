// === main-script-2 ===
(function(){
  const PRODUCER_TABS=["mixtapes","pipeline","docs"];
  function safeTab(tab){return PRODUCER_TABS.includes(tab)?tab:"mixtapes";}
  window.showProducerAllowedTab=function(tab){
    const target=safeTab(tab);
    document.body.classList.toggle('producer-mode',typeof isProducerUser==='function'&&isProducerUser());
    document.querySelectorAll('.tab-btn').forEach(btn=>{
      const isActive=btn.dataset.tab===target;
      btn.classList.toggle('active',isActive);
      if(typeof isProducerUser==='function'&&isProducerUser()){
        btn.style.display=PRODUCER_TABS.includes(btn.dataset.tab)?'inline-flex':'none';
      }else{
        btn.style.display='';
      }
    });
    document.querySelectorAll('.tab-view').forEach(view=>view.classList.add('hidden'));
    const view=document.getElementById(target+'Tab');
    if(view)view.classList.remove('hidden');
    if(target==='pipeline'&&typeof renderPipeline==='function')renderPipeline();
    if(target==='mixtapes'&&typeof renderMixtapes==='function')renderMixtapes();
    if(target==='docs'&&typeof window.renderDocs==='function')window.renderDocs();
  };
  const previousApply=window.applyRoleMode;
  window.applyRoleMode=function(){
    if(typeof previousApply==='function')previousApply();
    if(typeof isProducerUser==='function'&&isProducerUser()){
      const active=document.querySelector('.tab-btn.active')?.dataset?.tab||'mixtapes';
      window.showProducerAllowedTab(active);
    }
  };
  document.querySelectorAll('.tab-btn').forEach(btn=>{
    btn.addEventListener('click',function(e){
      if(!(typeof isProducerUser==='function'&&isProducerUser()))return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const tab=btn.dataset.tab;
      if(!PRODUCER_TABS.includes(tab)){
        if(typeof showToast==='function')showToast('Produsentmodus har tilgang til mixtapes og pipeline');
        return false;
      }
      window.showProducerAllowedTab(tab);
      return false;
    },true);
  });
  document.addEventListener('DOMContentLoaded',()=>{
    if(typeof isProducerUser==='function'&&isProducerUser())window.showProducerAllowedTab(document.querySelector('.tab-btn.active')?.dataset?.tab||'mixtapes');
  });
})();


/* === UX UPGRADE PACK === */
(function(){
  const _oldSaveState = window.saveState;
  const _oldRenderAll = window.renderAll;
  const _oldShowToast = window.showToast;
  let _toastTimer=null;
  let _selectedBeats=new Set();

  window.showToast=function(msg, actionLabel, actionFn){
    let t=document.getElementById('_toast');
    if(!t){t=document.createElement('div');t.id='_toast';t.style.cssText='position:fixed;bottom:22px;right:22px;background:rgb(var(--panel-rgb) / .96);backdrop-filter:blur(16px);border:1px solid rgb(var(--ink-rgb) / .2);border-radius:14px;padding:11px 14px;font-size:13px;z-index:9999;transform:translateY(60px);opacity:0;transition:all .25s;box-shadow:0 18px 50px rgb(var(--shadow-rgb) / calc(.35 * var(--shadow-k)));display:flex;align-items:center;gap:4px;pointer-events:auto';document.body.appendChild(t);}
    t.innerHTML=`<span>${esc(String(msg||''))}</span>${actionLabel?`<button class="toast-action" id="toastActionBtn">${esc(actionLabel)}</button>`:''}`;
    if(actionLabel&&actionFn){const b=document.getElementById('toastActionBtn'); if(b)b.onclick=()=>{actionFn();t.style.opacity='0';};}
    t.style.transform='translateY(0)';t.style.opacity='1';
    clearTimeout(_toastTimer);_toastTimer=setTimeout(()=>{t.style.transform='translateY(60px)';t.style.opacity='0';},actionLabel?7000:2600);
  };

  window.saveState=function(){
    if(typeof _oldSaveState==='function')_oldSaveState();
    showSavePulse();
  };

  function showSavePulse(){
    let el=document.getElementById('autosaveIndicator');
    if(!el){el=document.createElement('div');el.id='autosaveIndicator';el.className='autosave-indicator';document.body.appendChild(el);}
    el.textContent='✓ Lagret';el.classList.add('show');
    clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),1200);
  }

  function ensureUxData(){
    state.settings=state.settings||{};
    state.settings.lastBackup=state.settings.lastBackup||'';
    (state.beats||[]).forEach(b=>{
      if(!b.uploadedAt)b.uploadedAt=b.createdAt||Date.now();
      if(!b.uploadStatus)b.uploadStatus='sendt inn';
      if(!b.priority)b.priority='medium';
      if(typeof b.comments==='undefined')b.comments='';
      if(typeof b.pipelineNotes==='undefined')b.pipelineNotes='';
      if(typeof b.lyricsNotes==='undefined')b.lyricsNotes=b.lyricsNotes||'';
      if(typeof b.structure==='undefined')b.structure='Intro / Verse / Hook / Verse / Hook / Outro';
      if(typeof b.credits==='undefined')b.credits='';
      if(typeof b.bpm==='undefined')b.bpm='';
      if(typeof b.key==='undefined')b.key='';
      if(typeof b.energy==='undefined')b.energy='';
      if(typeof b.mood==='undefined')b.mood='';
      if(typeof b.tags==='undefined')b.tags='';
    });
    (state.mixtapes||[]).forEach((m,i)=>{if(!m.status)m.status='Åpen for uploads'; if(typeof m.description==='undefined')m.description=''; if(!m.color)m.color=cassColor(m,i);});
    (state.albums||[]).forEach(a=>{if(!a.status)a.status='Idé'; if(typeof a.archived==='undefined')a.archived=false;});
  }


  function installRoleBadge(){
    // Erstattet av mvUserCorner i lock.js — ikke gjør noe
    const old = document.getElementById('roleBadge');
    if(old) old.remove();
  }


  function emptyState(icon,title,text,btn,onclick){return `<div class="empty-state"><div><div class="empty-icon">${icon}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${btn?`<button class="primary-btn" onclick="${onclick}">${esc(btn)}</button>`:''}</div></div>`;}
  window.uxEmptyState=emptyState;

  const _oldRenderMixtapes=window.renderMixtapes;
  window.renderMixtapes=function(){
    ensureUxData();
    if(typeof _oldRenderMixtapes==='function')_oldRenderMixtapes();
    const grid=document.getElementById('mixtapeGrid');
    if(grid && !(state.mixtapes||[]).length){grid.innerHTML=emptyState('<span class="ic ic-cassette" aria-hidden="true"></span>','Ingen mixtapes ennå','Lag en mixtape for å samle beats og produsent-uploads.','Lag mixtape',"document.getElementById('newMixtapeBtn').click()");}
    injectProducerDashboard();
    hydrateCards();
  };

  const _oldRenderAlbums=window.renderAlbums;
  window.renderAlbums=function(){
    ensureUxData();
    if(typeof _oldRenderAlbums==='function')_oldRenderAlbums();
    const grid=document.getElementById('albumGrid');
    if(grid && !(state.albums||[]).filter(a=>!a.archived).length){grid.innerHTML=emptyState('<span class="ic ic-disc" aria-hidden="true"></span>','Ingen albumer ennå','Lag et album for å flytte favorittbeats over til demoer.','Lag album',"document.getElementById('newAlbumBtn').click()");}
    hydrateCards();
  };

  const _oldRenderPipeline=window.renderPipeline;
  window.renderPipeline=function(){
    if(typeof _oldRenderPipeline==='function')_oldRenderPipeline();
    enhancePipeline();
  };

  function enhancePipeline(){
    const board=document.getElementById('pipelineBoard'); if(!board)return;
    if(!state.albums?.length){board.innerHTML=emptyState('<span class="ic ic-chart" aria-hidden="true"></span>','Pipeline er tom','Lag et album og legg til demoer for å bygge pipeline.','Lag album',"document.querySelector('[data-tab=albums]').click();setTimeout(()=>document.getElementById('newAlbumBtn')?.click(),80)");return;}
    if(!document.getElementById('pipelineFilterbar')){
      board.insertAdjacentHTML('beforebegin',`<div id="pipelineFilterbar" class="pipeline-filterbar"><input id="pipelineSearch" class="ux-input" placeholder="Søk i pipeline"><select id="pipelineStatusFilter" class="ux-input"><option value="">Alle statuser</option><option>Idé</option><option>Demo</option><option>Valgt</option><option>Miks</option><option>Master</option><option>Klar for release</option></select><select id="pipelinePriorityFilter" class="ux-input"><option value="">Alle prioriteter</option><option value="high">Høy</option><option value="medium">Medium</option><option value="low">Lav</option></select></div>`);
      ['pipelineSearch','pipelineStatusFilter','pipelinePriorityFilter'].forEach(id=>document.getElementById(id)?.addEventListener('input',filterPipeline));
    }
    board.querySelectorAll('.pipeline-beat-row').forEach(row=>{
      const name=row.querySelector('.pipeline-beat-name')?.textContent||'';
      const beat=(state.beats||[]).find(b=>b.name===name);
      if(beat){const col=beatMixtapeColor(beat.id,'album')||'var(--accent)';row.style.setProperty('--chip-color',col);row.dataset.priority=beat.priority||'medium';row.dataset.status=beat.stage||'';row.insertAdjacentHTML('beforeend',`<span class="beat-chip"><span class="color-dot" style="--chip-color:${col}"></span>${esc(beat.priority||'medium')}</span>`);}
    });
    filterPipeline();
  }
  function filterPipeline(){
    const q=(document.getElementById('pipelineSearch')?.value||'').toLowerCase();
    const st=document.getElementById('pipelineStatusFilter')?.value||'';
    const pr=document.getElementById('pipelinePriorityFilter')?.value||'';
    document.querySelectorAll('.pipeline-beat-row').forEach(row=>{const ok=(!q||row.textContent.toLowerCase().includes(q))&&(!st||row.dataset.status===st)&&(!pr||row.dataset.priority===pr);row.style.display=ok?'flex':'none';});
  }

  const _oldRenderAlbumDetail=window.renderAlbumDetail;
  window.renderAlbumDetail=function(){
    if(typeof _oldRenderAlbumDetail==='function')_oldRenderAlbumDetail();
    redesignAlbumDetail();
  };

  function redesignAlbumDetail(){
    const album=state.albums?.find(a=>a.id===currentAlbumId);
    const hd=document.getElementById('albumDetailHd');
    if(!album||!hd)return;
    const beats=beatsFromIds(album.beatIds);
    const avg=beats.length?Math.round(beats.reduce((s,b)=>s+Number(b.done||0),0)/beats.length):0;
    const isPlaying=bottomPlayer.context?.type==='album'&&bottomPlayer.context?.id===album.id&&!bottomPlayer.audio.paused;
    const cover=album.cover
      ?`<img src="${esc(album.cover)}" alt="${esc(album.name)}">`
      :`<div class="album-detail-cover-ph">♪</div>`;
    const label=album.cover
      ?`<img src="${esc(album.cover)}" alt="">`
      :`<div class="album-detail-cover-ph" style="font-size:22px;border-radius:50%">♪</div>`;
    hd.classList.toggle('is-playing-album',!!isPlaying);
    hd.innerHTML=`
      <div class="album-detail-premium">
        <div class="album-detail-art">
          <div class="album-detail-vinyl" aria-hidden="true">
            <div class="album-detail-vinyl-disc">
              <div class="album-detail-vinyl-label">${label}</div>
              <div class="album-detail-vinyl-hole"></div>
            </div>
          </div>
          <div class="album-detail-cover-card"${album.cover?` role="button" tabindex="0" aria-label="Vis cover stort" data-cover-viewer`:''}>${cover}</div>
        </div>

        <div class="album-detail-main">
          <div class="eyebrow">Album</div>
          <h2>${esc(album.name)}</h2>
          <p class="album-detail-sub">
            <span>${beats.length} låt${beats.length===1?'':'er'}</span>
            <span>•</span>
            <span>${(()=>{const s=beats.reduce((t,b)=>t+Number(b.duration||0),0);const m=Math.floor(s/60),sec=Math.floor(s%60);return s>0?m+':'+String(sec).padStart(2,'0'):'--:--';})()}</span>
            <span>•</span>
            <span>${avg} % ferdig</span>
          </p>
          <div class="album-detail-actions">
            ${beats.length ? `<button class="primary-btn" id="playAlbumBtn" onclick="playAlbumFromStart('${album.id}')"><span class="ic ic-play" aria-hidden="true"></span> Spill fra start</button>` : ''}
            ${!album._shared ? `<button class="ghost-btn" data-share="album|${album.id}|${esc(album.name)}" onclick="mvShare(this)"><span class="ic ic-user" aria-hidden="true"></span> Del med bruker</button>` : ''}
            <!-- Alt annet i én meny: albumbilde, A/B-side, pitch, arkiver og slett (før 9 knapper, «Bytt albumbilde» to ganger) -->
            <details class="mv-proj-menu album-more-menu">
              <summary class="ghost-btn" aria-label="Flere valg for albumet">⋯ Album</summary>
              <div class="mv-proj-menu-panel">
                ${window.isOwnerOrEditor && window.isOwnerOrEditor(album) ? `<label class="ghost-btn" style="cursor:pointer"><span class="ic ic-image" aria-hidden="true"></span> Bytt albumbilde<input type="file" accept="image/*" hidden onchange="setAlbumCover('${album.id}',this.files[0]);mvCloseAlbumMenu()"></label>` : ''}
                <button class="ghost-btn" onclick="albumToggleABSide('${album.id}');mvCloseAlbumMenu()" id="abSideBtn" title="Vis låtene som A- og B-side, som på en vinylplate"><span class="ic ic-disc" aria-hidden="true"></span> A/B-side</button>
                ${window.isOwnerOrEditor && window.isOwnerOrEditor(album) ? `<button class="ghost-btn" onclick="window.albumPitchMode('${album.id}')" title="Én side som presenterer albumet for label eller samarbeidspartnere"><span class="ic ic-file" aria-hidden="true"></span> Pitch-side</button>` : ''}
                ${!album._shared ? `<button class="ghost-btn mv-menu-sep" onclick="archiveCurrentCollection('album')"><span class="ic ic-archive" aria-hidden="true"></span> Arkiver album</button>` : ''}
                ${window.isOwnerOrEditor && window.isOwnerOrEditor(album) && album.archived ? `<hr class="album-menu-sep" aria-hidden="true"><button class="ghost-btn danger" onclick="document.getElementById('deleteAlbumBtn')?.click()"><span class="ic ic-trash" aria-hidden="true"></span> Slett album for godt</button>` : ''}
              </div>
            </details>
            <button class="small-btn danger hidden" id="stopAlbumBtn" onclick="stopCollectionPlayback()"><span class="ic ic-stop" aria-hidden="true"></span> Stopp</button>
          </div>
        </div>

        <aside class="album-detail-side">
          ${(()=>{ const cur = window.mvStages ? mvStages.normalizeAlbum(album.status) : (album.status||'Idé'); const list = window.mvStages ? mvStages.album : ['Idé','Skriving','Innspilling','Miks','Master','Klar for release']; return `
          <label class="meta-row album-status-row" for="albumStatusSel"><span>Steg</span>${window.mvHelpBtn ? mvHelpBtn('albumstage', 'Hva er albumets steg?') : ''}</label>
          ${window.mvStages && mvStages.pill ? mvStages.pill({ value: cur, album: true, id: 'albumStatusSel', label: 'Albumets steg', onchange: `albumStatusChange('${album.id}',this.value)` })
            : `<select class="ux-input" id="albumStatusSel" aria-label="Albumets steg" onchange="albumStatusChange('${album.id}',this.value)">${list.map(s=>`<option ${s===cur?'selected':''}>${esc(s)}</option>`).join('')}</select>`}
          <p class="album-stage-hint">Settes av deg — låtene har egne steg:</p>
          ${(()=>{ if(!window.mvStages) return ''; const bs=(album.beatIds||[]).map(id=>state.beats.find(b=>b.id===id)).filter(b=>b&&!b.archived); if(!bs.length) return '';
            const cnt=mvStages.list.map(s=>({s,n:bs.filter(b=>mvStages.of(b).key===s.key).length})).filter(x=>x.n);
            return `<div class="album-stage-dist" role="img" aria-label="${cnt.map(x=>x.n+' '+x.s.label).join(', ')}">${cnt.map(x=>`<i style="flex:${x.n};background:${x.s.color}"></i>`).join('')}</div>
              <div class="album-stage-legend">${cnt.map(x=>`<span><i style="background:${x.s.color}"></i>${x.n} ${esc(x.s.label)}</span>`).join('')}</div>`; })()}
          <div class="album-avg-lbl"><span>Låtene i snitt</span><b>${avg} % ferdig</b></div>
          <div class="progress-bar" role="progressbar" aria-valuenow="${avg}" aria-valuemin="0" aria-valuemax="100" aria-label="Låtene i snitt ${avg} % ferdig"><div style="width:${avg}%"></div></div>`; })()}
        </aside>
      </div>`;
  }
  // Load beat durations in background by probing audio metadata
  function loadMissingDurations(beats) {
    beats.forEach(b => {
      if (b.duration > 0) return; // already known
      const url = b.audio_url || b.url;
      if (!url) return;
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.addEventListener('loadedmetadata', () => {
        if (audio.duration > 0 && isFinite(audio.duration)) {
          b.duration = Math.round(audio.duration);
          if (typeof saveState === 'function') saveState();
          // Re-render header to show updated duration
          if (typeof redesignAlbumDetail === 'function') redesignAlbumDetail();
        }
      }, { once: true });
      audio.src = url;
    });
  }

  // Patch renderAlbumDetail to also load durations
  const _origRedesign = redesignAlbumDetail;
  redesignAlbumDetail = function() {
    _origRedesign();
    const album = state.albums?.find(a=>a.id===currentAlbumId);
    if (album) {
      const beats = beatsFromIds(album.beatIds).filter(b=>!b.duration||b.duration===0);
      if (beats.length) loadMissingDurations(beats);
    }
  };

  // Expose the premium header renderer so db.js (loaded after this file) can invoke it —
  // its renderAlbumDetail function declaration otherwise clobbers our wrapper at line ~161.
  window.redesignAlbumDetail = redesignAlbumDetail;
  // Owner/editor check for Pitch + "Bytt albumbilde" (admin-only actions). Was referenced but
  // never defined → buttons stayed hidden. Treat admins as owner/editor.
  if(!window.isOwnerOrEditor){
    window.isOwnerOrEditor = function(){
      return (typeof isAdmin==='function' ? isAdmin()
        : (sessionStorage.getItem('mv_role')==='admin' || sessionStorage.getItem('mv_package')==='admin'));
    };
  }

  window.albumStatusChange=function(id,val){const a=state.albums.find(x=>x.id===id);if(!a)return;const prev=a.status;a.status=val;saveState();renderAlbumDetail();showToast('✓ Albumets steg: '+val,'Angre',()=>{a.status=prev;saveState();renderAlbumDetail();});};

  // ── A/B Side toggle ────────────────────────────────────────────────────────
  let _abSideActive = false;
  window.albumToggleABSide = function(albumId) {
    _abSideActive = !_abSideActive;
    const btn = document.getElementById('abSideBtn');
    if (btn) { btn.classList.toggle('active', _abSideActive); btn.textContent = _abSideActive ? 'Full liste' : 'A/B-side'; }
    const album = state.albums.find(a=>a.id===albumId);
    if (!album) return;
    const beats = beatsFromIds(album.beatIds);
    const list  = document.getElementById('albumBeatList');
    if (!list) return;
    if (_abSideActive) {
      const mid = Math.ceil(beats.length / 2);
      list.insertAdjacentHTML('afterbegin', `
        <div class="ab-side-divider" id="abSideA"><span class="ab-side-label">A-SIDE</span></div>`);
      const bCards = list.querySelectorAll('.album-beat-card');
      if (bCards[mid]) bCards[mid].insertAdjacentHTML('beforebegin',
        `<div class="ab-side-divider" id="abSideB"><span class="ab-side-label">B-SIDE</span></div>`);
    } else {
      list.querySelectorAll('.ab-side-divider').forEach(el=>el.remove());
    }
  };

  // ── Pitch mode (one-pager) ────────────────────────────────────────────────
  window.albumPitchMode = function(albumId) {
    const album = state.albums?.find(a=>a.id===albumId);
    if (!album) return;
    const beats = beatsFromIds(album.beatIds);
    const totalSec = beats.reduce((s,b)=>s+Number(b.duration||0),0);
    const dur = totalSec>0 ? Math.floor(totalSec/60)+':'+String(Math.floor(totalSec%60)).padStart(2,'0') : null;
    const stCol = (() => { const l = window.mvStages ? mvStages.normalizeAlbum(album.status) : (album.status || 'Idé'); const s = window.mvStages && mvStages.list.find(x => x.label === l); return s ? s.color : 'var(--accent)'; })();
    const mid = Math.ceil(beats.length/2);
    const coverUrl = album.cover || '';
    const PREVIEW_SEC = 17;
    const CROSSFADE_SEC = 1.2;
    const SB_URL_P = window.MV_CONFIG.SUPABASE_URL;
    const SB_KEY_P = window.MV_CONFIG.SUPABASE_ANON_KEY;

    const ICONS_URL = new URL('css/icons.css', location.href).href;
    const escH = v => String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const albumName = escH(album.name||'Uten tittel');
    const beatsJson = JSON.stringify(beats.map(b=>({
      id:b.id, name:b.name, duration:b.duration||0, audio_url:b.audio_url||b.url||''
    })));

    const rows = beats.map((b,i)=>{
      const sideDiv = beats.length>=4&&(i===0||i===mid)
        ? `<div class="side-label">${i===0?'A':'B'}-side</div>` : '';
      const d=Number(b.duration||0), dStr=d>0?Math.floor(d/60)+':'+String(Math.floor(d%60)).padStart(2,'0'):'';
      return sideDiv+`<div class="track-row" data-idx="${i}" onclick="playPreview(${i})" role="button" tabindex="0" aria-label="Spill ${b.name.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();playPreview(${i})}">
        <span class="track-num">${String(i+1).padStart(2,'0')}</span>
        <div class="track-play-icon"><span class="ic ic-play" aria-hidden="true"></span></div>
        <span class="track-name">${b.name.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</span>
        <span class="track-dur">${dStr}</span>
      </div>`;
    }).join('');

    const html = `<!DOCTYPE html><html lang="no"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${albumName} — Music Vault</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=DM+Serif+Text&display=swap">
<link rel="stylesheet" href="${ICONS_URL}">
<style>
:root{--bg:#181615;--panel:#211d1a;--raised:#2a231e;--line:#40362f;--ctl:#897567;--text:#f4eadc;--muted:#bfb2a6;--faint:#a89a8d;--accent:#d68155;--accent-text:#f0a579;--accent-soft:#39271e;--on-accent:#21130e;--done:#a6be8b;--r:8px;--rp:12px}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--text);font:400 16px/1.55 "DM Sans",system-ui,sans-serif;min-height:100vh;padding:clamp(24px,6vw,72px) clamp(16px,4vw,32px) 48px;-webkit-font-smoothing:antialiased}
.page{max-width:820px;margin:0 auto}
.ic{display:inline-block;width:1.05em;height:1.05em;vertical-align:-.17em;background:currentColor;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat}
button{font:inherit;color:inherit;cursor:pointer}
:focus-visible{outline:2px solid var(--accent-text);outline-offset:3px}
.eyebrow{color:var(--accent-text);font:700 .72rem var(--body,"DM Sans");letter-spacing:.15em;text-transform:uppercase}
.hero{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(24px,5vw,56px);align-items:center;margin-bottom:clamp(32px,6vw,56px)}
.sleeve-wrap{position:relative;width:clamp(150px,26vw,220px);aspect-ratio:1;margin-right:clamp(40px,7vw,70px)}
.sleeve{position:relative;z-index:2;width:100%;height:100%;border-radius:var(--r);overflow:hidden;background:var(--raised);box-shadow:inset 0 0 0 1px rgba(244,234,220,.15),0 20px 50px rgba(0,0,0,.55)}
.sleeve img{width:100%;height:100%;object-fit:cover;display:block}
.sleeve-ph{width:100%;height:100%;display:grid;place-items:center;font-size:3rem;color:var(--muted)}
.vinyl-wrap{position:absolute;z-index:1;top:6%;right:-32%;width:88%;aspect-ratio:1}
.vinyl-disc{width:100%;height:100%;border-radius:50%;background:radial-gradient(circle,#1c1917 0%,#121010 45%,#1a1715 100%);box-shadow:0 8px 32px rgba(0,0,0,.6);animation:spin 4s linear infinite;position:relative}
.vinyl-grooves{position:absolute;inset:6%;border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 4px,rgba(255,255,255,.03) 4px 5px)}
.vinyl-label{position:absolute;inset:34%;border-radius:50%;background:var(--accent);display:grid;place-items:center;font:700 .62rem "DM Sans";letter-spacing:.12em;color:var(--on-accent)}
.vinyl-hole{position:absolute;top:50%;left:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:var(--bg)}
@keyframes spin{to{transform:rotate(360deg)}}
.vinyl-wrap.paused .vinyl-disc{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.vinyl-disc{animation:none}}
.hero-title{font:400 clamp(2rem,5vw,3.4rem)/1.05 "DM Serif Text",Georgia,serif;letter-spacing:-.02em;margin:.35rem 0 .6rem;overflow-wrap:anywhere}
.hero-meta{display:flex;flex-wrap:wrap;gap:.3rem .6rem;color:var(--muted);font-size:.98rem}
.hero-meta .dot{opacity:.6}
.controls{display:flex;align-items:center;gap:.6rem;margin-top:1.4rem;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:2.75rem;padding:0 1.1rem;border-radius:var(--r);border:1px solid var(--ctl);background:var(--panel);color:var(--text);font:600 .95rem "DM Sans"}
.btn:hover{background:var(--raised)}
.btn-primary{background:var(--accent);border-color:transparent;color:var(--on-accent)}
.btn-primary:hover{background:var(--accent-text)}
.btn-icon{width:2.75rem;padding:0}
.preview-label{color:var(--muted);font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:var(--rp);padding:clamp(14px,2.5vw,22px)}
.panel-title{font:400 1.7rem/1.1 "DM Serif Text",Georgia,serif;margin-bottom:.6rem}
.side-label{color:var(--accent-text);font:700 .7rem "DM Sans";letter-spacing:.15em;text-transform:uppercase;padding:1rem .5rem .35rem}
.side-label:first-child{padding-top:.2rem}
.track-row{position:relative;display:grid;grid-template-columns:2rem 2rem minmax(0,1fr) auto;align-items:center;gap:.5rem;padding:.65rem .5rem;border-bottom:1px solid var(--line);border-radius:0;cursor:pointer;overflow:hidden}
.track-row:last-child{border-bottom:0}
.track-row:hover{background:var(--raised);border-radius:var(--r)}
.track-num{color:var(--faint);font-size:.85rem;text-align:right;font-variant-numeric:tabular-nums}
.track-play-icon{width:2rem;height:2rem;border-radius:50%;display:grid;place-items:center;color:var(--muted);font-size:.85rem}
.track-row:hover .track-play-icon{background:var(--accent);color:var(--on-accent)}
.track-name{font-weight:600;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.track-dur{color:var(--muted);font-size:.88rem;font-variant-numeric:tabular-nums}
.track-row.active{background:var(--accent-soft);border-radius:var(--r);border-bottom-color:transparent}
.track-row.active .track-name{color:var(--accent-text)}
.track-row.active .track-play-icon{background:var(--accent);color:var(--on-accent)}
.track-row.active::after{content:'';position:absolute;left:0;bottom:0;height:2px;width:100%;background:var(--accent);transform:scaleX(var(--progress,0));transform-origin:left;transition:transform .3s linear}
.comments-section{margin-top:clamp(20px,4vw,32px)}
.comment-form{display:grid;gap:.6rem;margin-bottom:1.2rem}
.comment-input,.comment-name{width:100%;background:var(--bg);border:1px solid var(--ctl);border-radius:var(--r);color:var(--text);font:400 1rem "DM Sans";padding:.65rem .8rem;outline:none}
.comment-input{min-height:96px;resize:vertical}
.comment-input:focus,.comment-name:focus{border-color:var(--accent);outline:2px solid var(--accent-text);outline-offset:2px}
.comment-input::placeholder,.comment-name::placeholder{color:var(--muted)}
.comment-name-row{display:flex;gap:.6rem}
.comment-name{flex:1;min-width:0}
.comment-submit{min-height:2.75rem}
.comment-card{padding:.8rem .2rem;border-bottom:1px solid var(--line)}
.comment-card:last-child{border-bottom:0}
.comment-author{font-weight:700;color:var(--text)}
.comment-date{color:var(--muted);font-size:.85rem;margin-left:.5rem}
.comment-body{color:var(--text);opacity:.9;margin-top:.3rem;white-space:pre-wrap;line-height:1.6}
.no-comments{color:var(--muted);font-size:.92rem}
.footer{color:var(--faint);font-size:.82rem;text-align:center;margin-top:2.5rem;display:flex;align-items:center;justify-content:center;gap:.4rem}
.footer b{font:400 1rem "DM Serif Text",Georgia,serif;color:var(--text)}
@media (max-width:600px){
  .hero{grid-template-columns:1fr;justify-items:start}
  .sleeve-wrap{width:58vw;max-width:240px}
  .track-row{grid-template-columns:1.6rem 2rem minmax(0,1fr) auto}
  .comment-name-row{flex-direction:column}
}
</style>
</head><body>
<div class="page">
  <div class="hero">
    <div class="sleeve-wrap">
      <div class="sleeve">${coverUrl?`<img src="${escH(coverUrl)}" alt="">`:'<div class="sleeve-ph"><span class="ic ic-disc" aria-hidden="true"></span></div>'}</div>
      <div class="vinyl-wrap paused" id="vinylWrap">
        <div class="vinyl-disc">
          <div class="vinyl-grooves"></div>
          <div class="vinyl-label">${escH((album.name||'').slice(0,3).toUpperCase())}</div>
          <div class="vinyl-hole"></div>
        </div>
      </div>
    </div>
    <div class="hero-info">
      <p class="eyebrow">Album</p>
      <h1 class="hero-title">${albumName}</h1>
      <div class="hero-meta">
        <span>${beats.length} ${beats.length===1?'låt':'låter'}</span>
        ${dur?`<span class="dot">·</span><span>${dur}</span>`:''}
        <span class="dot">·</span><span>${new Date().getFullYear()}</span>
      </div>
      <div class="controls">
        <button class="btn btn-primary" id="playAllBtn" onclick="togglePlayAll()"><span class="ic ic-play" aria-hidden="true"></span> Spill preview</button>
        <button class="btn btn-icon" onclick="stopAll()" aria-label="Stopp" title="Stopp"><span class="ic ic-stop" aria-hidden="true"></span></button>
        <span class="preview-label" id="previewLabel">17 sek per låt</span>
      </div>
    </div>
  </div>
  <section class="panel">
  <h2 class="panel-title">Sporliste</h2>
  <div id="tracklist">${rows}</div>
  </section>
  <section class="panel comments-section">
    <h2 class="panel-title">Tilbakemeldinger</h2>
    <div class="comment-form">
      <textarea class="comment-input" id="commentBody" placeholder="Skriv en tilbakemelding..."></textarea>
      <div class="comment-name-row">
        <input class="comment-name" id="commentAuthor" placeholder="Ditt navn">
        <button class="btn btn-primary comment-submit" onclick="submitComment()">Send</button>
      </div>
    </div>
    <div id="commentsList"><div class="no-comments">Laster kommentarer...</div></div>
  </section>
  <div class="footer">Laget med <b>Music Vault</b></div>
</div>
<script>
const BEATS=${beatsJson};
const ALBUM_ID='${album.id}';
const SB_URL='${SB_URL_P}';
const SB_KEY='${SB_KEY_P}';
const VOL=0.3;
const PREVIEW_SEC=${PREVIEW_SEC};
const CROSSFADE_SEC=${CROSSFADE_SEC};
let audio=null,nextAudio=null,currentIdx=-1,progressInterval=null;
function stopAll(silent){
  clearInterval(progressInterval);
  if(audio){audio.pause();audio.src='';audio=null;}
  if(nextAudio){nextAudio.pause();nextAudio.src='';nextAudio=null;}
  document.querySelectorAll('.track-row').forEach(r=>{r.classList.remove('active');r.style.removeProperty('--progress');});
  document.getElementById('vinylWrap').classList.add('paused');
  const btn=document.getElementById('playAllBtn');
  btn.classList.remove('active-play');btn.innerHTML='<span class="ic ic-play" aria-hidden="true"></span> Spill preview';
  document.getElementById('previewLabel').textContent='17 sek per låt';
  if(!silent)currentIdx=-1;
}
async function playPreview(idx){
  clearInterval(progressInterval);
  if(audio){audio.pause();audio.src='';audio=null;}
  if(nextAudio){nextAudio.pause();nextAudio.src='';nextAudio=null;}
  const beat=BEATS[idx];if(!beat||!beat.audio_url){nextTrack(idx);return;}
  currentIdx=idx;
  document.querySelectorAll('.track-row').forEach((r,i)=>{r.classList.toggle('active',i===idx);r.style.removeProperty('--progress');});
  document.querySelectorAll('.track-row')[idx]?.scrollIntoView({behavior:'smooth',block:'nearest'});
  document.getElementById('vinylWrap').classList.remove('paused');
  document.getElementById('playAllBtn').classList.add('active-play');
  document.getElementById('playAllBtn').innerHTML='<span class="ic ic-pause" aria-hidden="true"></span> Spiller';
  document.getElementById('previewLabel').textContent=beat.name;
  audio=new Audio();audio.volume=VOL;
  try{const res=await fetch(beat.audio_url);if(res.ok){const blob=await res.blob();audio.src=URL.createObjectURL(blob);}else audio.src=beat.audio_url;}
  catch(e){audio.src=beat.audio_url;}
  audio.addEventListener('loadedmetadata',()=>{audio.currentTime=Math.max(0,(audio.duration||0)*0.08);});
  audio.play().catch(()=>{});
  const startTime=Date.now();
  progressInterval=setInterval(()=>{
    const elapsed=(Date.now()-startTime)/1000;
    const pct=Math.min(100,(elapsed/PREVIEW_SEC)*100);
    const row=document.querySelectorAll('.track-row')[idx];
    if(row)row.style.setProperty('--progress',(pct/100).toFixed(4));
    if(elapsed>=PREVIEW_SEC-CROSSFADE_SEC){
      if(audio)audio.volume=Math.max(0,VOL*((PREVIEW_SEC-elapsed)/CROSSFADE_SEC));
      if(!nextAudio&&idx+1<BEATS.length){const nb=BEATS[idx+1];if(nb?.audio_url){nextAudio=new Audio();nextAudio.volume=0;nextAudio.src=nb.audio_url;nextAudio.load();}}
    }
    if(elapsed>=PREVIEW_SEC)nextTrack(idx);
  },80);
}
function nextTrack(fromIdx){clearInterval(progressInterval);const next=fromIdx+1;if(next<BEATS.length)playPreview(next);else stopAll();}
function togglePlayAll(){
  if(currentIdx>=0&&audio&&!audio.paused){audio.pause();document.getElementById('vinylWrap').classList.add('paused');document.getElementById('playAllBtn').classList.remove('active-play');document.getElementById('playAllBtn').innerHTML='<span class="ic ic-play" aria-hidden="true"></span> Fortsett';clearInterval(progressInterval);}
  else if(currentIdx>=0&&audio&&audio.paused){audio.play();document.getElementById('vinylWrap').classList.remove('paused');document.getElementById('playAllBtn').classList.add('active-play');document.getElementById('playAllBtn').innerHTML='<span class="ic ic-pause" aria-hidden="true"></span> Spiller';}
  else playPreview(0);
}
async function loadComments(){
  try{
    const res=await fetch(SB_URL+'/rest/v1/pitch_comments?album_id=eq.'+ALBUM_ID+'&order=created_at.asc&select=*',{headers:{'apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY}});
    const comments=res.ok?await res.json():[];
    const el=document.getElementById('commentsList');
    const esc=v=>String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    el.innerHTML=comments.length?comments.map(c=>'<div class="comment-card"><span class="comment-author">'+esc(c.author)+'</span><span class="comment-date">'+new Date(c.created_at).toLocaleDateString('no-NO')+'</span><div class="comment-body">'+esc(c.comment)+'</div></div>').join(''):'<div class="no-comments">Ingen tilbakemeldinger ennå.</div>';
  }catch(e){document.getElementById('commentsList').innerHTML='<div class="no-comments">Kunne ikke laste.</div>';}
}
async function submitComment(){
  const body=document.getElementById('commentBody')?.value?.trim();
  const author=document.getElementById('commentAuthor')?.value?.trim()||'Anonym';
  if(!body)return;
  try{
    await fetch(SB_URL+'/rest/v1/pitch_comments',{method:'POST',headers:{'apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify({album_id:ALBUM_ID,author,comment:body,created_at:new Date().toISOString()})});
    document.getElementById('commentBody').value='';loadComments();
  }catch(e){}
}
loadComments();
</script></body></html>`;

    const blob2 = new Blob([html], {type:'text/html'});
    window.open(URL.createObjectURL(blob2), '_blank');
    if(typeof showToast==='function') showToast('✓ Pitch-side åpnet i ny fane');
  };
  window.setAlbumCover=function(id,file){if(!file)return;const r=new FileReader();r.onload=e=>{const a=state.albums.find(x=>x.id===id);if(a){a.cover=e.target.result;saveState();renderAlbumDetail();renderAlbums();showToast('✓ Albumbilde oppdatert');}};r.readAsDataURL(file);};

  const _oldRenderAlbumBeats=window.renderAlbumBeats;
  window.renderAlbumBeats=function(beats,mode,customEl){
    if(typeof _oldRenderAlbumBeats==='function')_oldRenderAlbumBeats(beats,mode,customEl);
    enhanceBeatCards(mode||'album', customEl||document.getElementById('albumBeatList'));
  };

  function enhanceBeatCards(mode,el){
    if(!el)return;
    if(!el.querySelector('.album-beat-card') && (!beatsFromDom(el).length))return;
    if(el.innerHTML.includes('Ingen låter')){
      el.innerHTML=emptyState(mode==='mixtape'?'<span class="ic ic-headphones" aria-hidden="true"></span>':'<span class="ic ic-disc" aria-hidden="true"></span>',mode==='mixtape'?'Mixtapen er tom':'Albumet er tomt',mode==='mixtape'?'Last opp beats eller legg til eksisterende beats.':'Legg til beats som demoer for å starte albumet.',mode==='mixtape'?'Last opp beats':'Legg til eksisterende',mode==='mixtape'?"document.getElementById('mixtapeUploadInput').click()":"document.getElementById('addBeatsToAlbumBtn').click()");
      return;
    }
    el.querySelectorAll('.album-beat-card').forEach(card=>{
      const id=card.dataset.beatId||card.id?.replace('abi-',''); const b=state.beats.find(x=>x.id===id); if(!b)return;
      card.classList.toggle('is-batch-selected',_selectedBeats.has(id));
      const title=card.querySelector('.ab-title');
      if(title&&!card.querySelector('.beat-chip-row')){const col=beatMixtapeColor(id,mode)||'var(--accent)';title.insertAdjacentHTML('afterend',`<div class="beat-chip-row" style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap"><span class="beat-chip"><span class="color-dot" style="--chip-color:${col}"></span>${esc(primaryMixtapeName(id)||'Mixtape')}</span></div>`);}
      const exp=card.querySelector('.ab-expand-left');
      if(exp&&!card.querySelector('.ux-extra-fields')) exp.insertAdjacentHTML('beforeend',extraBeatFields(b,mode));
    });
  }
  function beatsFromDom(el){return [...el.querySelectorAll('[data-beat-id]')].map(x=>x.dataset.beatId)}
  function primaryMixtapeName(id){const m=(state.mixtapes||[]).find(mt=>(mt.beatIds||[]).includes(id));return m?.name||'';}
  function extraBeatFields(b,mode){return ``;}
  window.updateBeatMeta=function(id,key,val){const b=state.beats.find(x=>x.id===id);if(!b)return;b[key]=val;saveState();showToast('✓ Oppdatert');};

  const _oldRemoveFromCollection=window.removeFromCollection;
  window.removeFromCollection=function(beatId,mode){const col=activeCollectionForMode(mode||'album'); if(!col)return; const before=col.beatIds.slice(); if(typeof _oldRemoveFromCollection==='function')_oldRemoveFromCollection(beatId,mode); showToast('✓ Beat fjernet','Angre',()=>{col.beatIds=before;saveState();mode==='mixtape'?renderMixtapeDetail():renderAlbumDetail();});};

  const _oldToggleFav=window.toggleFav;
  window.toggleFav=function(id,btn){if(typeof _oldToggleFav==='function')_oldToggleFav(id,btn); document.querySelectorAll(`#bi-${id},#abi-${id}`).forEach(el=>{el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1200);});};

  const _oldCreateBeatFromFile=window.createBeatFromFile;
  if(_oldCreateBeatFromFile){window.createBeatFromFile=async function(file){const b=await _oldCreateBeatFromFile(file); if(b){b.fileType=file.type||'';b.fileSize=file.size||0;b.uploadedAt=Date.now();b.producer=isProducerUser()?'Produsent':'Admin';b.uploadStatus='sendt inn';} return b;};}

  function injectProducerDashboard(){
    if(!isProducerUser())return;
    const list=document.getElementById('mixtapesListView'); if(!list||document.getElementById('producerDashboard'))return;
    list.insertAdjacentHTML('afterbegin',`<div id="producerDashboard" class="producer-dashboard"><h3 style="margin:0 0 6px">Produsent-dashboard</h3><p class="hint" style="margin:0 0 12px">Last opp beats, lag mixtapes og følg med på pipeline-status. Sletting og admin-endringer er låst.</p><button class="primary-btn" onclick="document.getElementById('newMixtapeBtn').click()">+ Ny mixtape</button> <label class="ghost-btn" style="cursor:pointer;margin-left:8px"><span class="ic ic-folder" aria-hidden="true"></span> Last opp beats<input type="file" accept="audio/*" multiple hidden onchange="producerQuickUpload(this.files)"></label></div>`);
  }
  window.producerQuickUpload=async function(files){let mt=state.mixtapes[0];if(!mt){mt={id:uid(),name:'Producer Uploads',beatIds:[],color:CASS_COLORS[0],status:'Åpen for uploads',createdAt:Date.now()};state.mixtapes.unshift(mt);}currentMixtapeId=mt.id;for(const f of [...files])addBeatToMixtape(await createBeatFromFile(f));saveState();renderMixtapes();showToast(`✓ ${files.length} beat${files.length===1?'':'s'} lastet opp`);};

  function hydrateCards(){document.querySelectorAll('.cassette-card,.album-card,.album-beat-card').forEach(el=>{el.addEventListener('dragstart',()=>document.body.classList.add('is-dragging'),{once:true});el.addEventListener('dragend',()=>document.body.classList.remove('is-dragging'),{once:true});});updatePlayingAnimations();}

  // ── Vinyl spin engine (V12 follow-up) ──────────────────────────────────────────────
  // rAF-driven instead of a CSS animation so the disc can gradually SPIN UP from a dead stop
  // and SPIN DOWN to a stop (a CSS `animation:spin infinite` can't ease in/out of full speed).
  // The angular velocity eases toward a target: full speed while the album plays, 0 when it stops.
  const VINYL_MAX_DPS = 360/6;     // top speed = 6s per revolution (slow, calm record spin)
  const VINYL_RAMP_TAU = 1.5;      // seconds — larger = more gradual spin-up / spin-down
  let _vinAngle=0,_vinVel=0,_vinTarget=0,_vinRaf=null,_vinLast=0;
  function _vinFrame(t){
    if(!_vinLast)_vinLast=t;
    const dt=Math.min(0.05,(t-_vinLast)/1000);_vinLast=t;
    const k=1-Math.exp(-dt/VINYL_RAMP_TAU);          // smooth approach toward target velocity
    _vinVel+=(_vinTarget-_vinVel)*k;
    _vinAngle=(_vinAngle+_vinVel*dt)%360;
    const disc=document.querySelector('#albumDetailHd .album-detail-vinyl-disc');
    if(disc)disc.style.transform='rotate('+_vinAngle.toFixed(2)+'deg)';
    if(_vinTarget===0&&Math.abs(_vinVel)<0.4){_vinVel=0;_vinLast=0;_vinRaf=null;return;}  // stopped → halt loop
    _vinRaf=requestAnimationFrame(_vinFrame);
  }
  function mvVinylSetPlaying(playing){
    _vinTarget=playing?VINYL_MAX_DPS:0;
    if(_vinRaf===null){_vinLast=0;_vinRaf=requestAnimationFrame(_vinFrame);}
  }
  window.mvVinylSetPlaying=mvVinylSetPlaying;
  function updatePlayingAnimations(){const _albumPlaying=bottomPlayer.context?.type==='album'&&!bottomPlayer.audio.paused;mvVinylSetPlaying(_albumPlaying);document.body.classList.toggle('is-playing-mixtape',bottomPlayer.context?.type==='mixtape'&&!bottomPlayer.audio.paused);document.body.classList.toggle('is-playing-album',_albumPlaying);document.querySelectorAll('.album-detail-hd').forEach(h=>h.classList.toggle('is-playing-album',_albumPlaying));
    // Persistent glow on the song currently playing (album/mixtape rows + beats-tab rows)
    const playingId=(!bottomPlayer.audio.paused)?bottomPlayer.queue?.[bottomPlayer.index]?.id:null;
    document.querySelectorAll('.now-playing-glow').forEach(el=>{if(!playingId||el.dataset.beatId!==String(playingId))el.classList.remove('now-playing-glow');});
    if(playingId)document.querySelectorAll(`[data-beat-id="${(window.CSS&&CSS.escape)?CSS.escape(String(playingId)):playingId}"]`).forEach(el=>{if(el.classList.contains('album-beat-card')||el.classList.contains('bl-row'))el.classList.add('now-playing-glow');});
    document.querySelectorAll(`#abi-${bottomPlayer.queue?.[bottomPlayer.index]?.id}`).forEach(el=>el.classList.add('flash'));}
  // Expose so db.js's updateBottomUI (loaded AFTER this file) can call it live on play/pause.
  window.updatePlayingAnimations=updatePlayingAnimations;
  const _oldUpdateBottomUI=window.updateBottomUI; if(_oldUpdateBottomUI){window.updateBottomUI=function(){_oldUpdateBottomUI();updatePlayingAnimations();};}

  window.renderAll=function(){ensureUxData();installRoleBadge();if(typeof _oldRenderAll==='function')_oldRenderAll();installRoleBadge();};

  // Backup UX
  document.getElementById('exportBtn')?.addEventListener('click',()=>{state.settings.lastBackup=new Date().toLocaleString('no-NO');setTimeout(()=>showToast('✓ Backup eksportert'),80);});
  document.getElementById('importInput')?.addEventListener('change',e=>{const f=e.target.files?.[0]; if(f)showToast(`Importer: ${f.name}. Sjekk at dette er riktig backup.`);});

  if(typeof state !== 'undefined') { ensureUxData(); installRoleBadge(); }
  setTimeout(()=>{try{ if(typeof state !== 'undefined'){ensureUxData();} renderAll();}catch(e){console.error(e);}},80);
})();

// === fullUpgradeScript ===
(function(){
  if(window.__fullUpgradePackLoaded)return; window.__fullUpgradePackLoaded=true;
  const $=(s,r=document)=>r.querySelector(s); const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const safeEsc=v=>typeof esc==='function'?esc(v):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const getRole=()=>typeof getUserRole==='function'?(getUserRole()||'admin'):(sessionStorage.getItem('mv_role')||'admin');
  const isProducer=()=>typeof isProducerUser==='function'?isProducerUser():getRole()==='producer';
  const parseTime=v=>{if(v==null||v==='')return null; const s=String(v).trim(); if(/^\d+:\d+(\.\d+)?$/.test(s)){const [m,sec]=s.split(':');return Number(m)*60+Number(sec);} const n=Number(s.replace(',','.')); return Number.isFinite(n)?n:null;};
  function ensureFullData(){
    try{
      state.settings=state.settings||{}; state.settings.recentlyPlayed=state.settings.recentlyPlayed||[]; state.settings.archivedIds=state.settings.archivedIds||[]; state.settings.producerName=state.settings.producerName||'';
      state.settings.notifications=state.settings.notifications||[]; state.settings.showArchived=!!state.settings.showArchived;
      (state.beats||[]).forEach(b=>{b.createdAt=b.createdAt||Date.now(); b.uploadedAt=b.uploadedAt||b.createdAt; b.uploadStatus=b.uploadStatus||'sendt inn'; b.priority=b.priority||'medium'; b.stage=b.stage||'Idé'; b.owner=b.owner||b.producerName||b.producer||'Admin'; b.fileType=b.fileType||''; b.fileSize=b.fileSize||0; b.deadline=b.deadline||''; b.assignee=b.assignee||''; b.structure=b.structure||b.structure||''; b.credits=b.credits||'';});
      (state.mixtapes||[]).forEach(m=>{m.archived=!!m.archived; m.description=m.description||''; m.status=m.status||'Åpen for uploads'; m.coverZoom=m.coverZoom||1; m.coverPosX=m.coverPosX||50; m.coverPosY=m.coverPosY||50;});
      (state.albums||[]).forEach(a=>{a.archived=!!a.archived; a.status=a.status||'Idé'; a.deadline=a.deadline||''; a.assignee=a.assignee||'';});
    }catch(e){console.warn('full data repair failed',e)}
  }
  const oldSave=window.saveState; window.saveState=function(){ensureFullData(); if(oldSave)oldSave(); showSavedIndicator();};
  // ⚠️ FINDINGS §0: db.js lastes SIST og dens `function saveState()`-deklarasjon
  // klobber denne wrapperen — den har aldri kjørt. Derfor eksponeres delene på
  // window, og db.js sin saveState kaller dem eksplisitt. Uten dette får du
  // ingen "✓ Lagret"-tilbakemelding i det hele tatt.
  window.mvEnsureFullData = ensureFullData;
  window.mvShowSaved = showSavedIndicator;
  function showSavedIndicator(){let el=$('#autosaveIndicator'); if(!el){el=document.createElement('div');el.id='autosaveIndicator';el.className='upgrade-pill';el.style.cssText='position:fixed;left:18px;bottom:108px;z-index:2300;background:rgb(var(--panel-rgb) / .92);backdrop-filter:blur(14px)';document.body.appendChild(el);}el.textContent='✓ Lagret';el.style.opacity='1';clearTimeout(window.__saveT);window.__saveT=setTimeout(()=>el.style.opacity='.0',1200);}

  function installGlobalSearch(){
    const app=$('.app')||document.body; if($('#globalSearchWrap'))return;
    const nav=$('.tabs'); const wrap=document.createElement('div'); wrap.id='globalSearchWrap'; wrap.className='global-search-wrap';
    wrap.innerHTML=`<input id="globalSearchInput" class="global-search-input" placeholder="Søk globalt i beats, mixtapes, album, lyrics, credits og notater…"><div id="globalSearchResults" class="global-search-results"></div>`;
    if(nav) nav.insertAdjacentElement('beforebegin',wrap); else app.insertAdjacentElement('afterbegin',wrap);
    $('#globalSearchInput').addEventListener('input',renderGlobalSearch);
    document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#globalSearchInput')?.focus();}});
  }
  function renderGlobalSearch(){
    const q=$('#globalSearchInput')?.value.trim().toLowerCase()||''; const out=$('#globalSearchResults'); if(!out)return;
    if(!q){out.classList.remove('open');out.innerHTML='';return;}
    const results=[];
    (state.beats||[]).forEach(b=>{const hay=[b.name,b.source,b.lyrics,b.comments,b.structure,b.credits,b.bpm,b.key,b.priority,b.stage,b.owner,b.uploadStatus].join(' ').toLowerCase(); if(hay.includes(q))results.push({type:'Beat',title:b.name,sub:[b.bpm&&b.bpm+' BPM',b.key,b.owner,b.uploadStatus].filter(Boolean).join(' · '),go:()=>openBeatContext(b.id)});});
    (state.mixtapes||[]).forEach(m=>{const hay=[m.name,m.description,m.status].join(' ').toLowerCase(); if(hay.includes(q))results.push({type:'Mixtape',title:m.name,sub:`${(m.beatIds||[]).length} låter · ${m.status||''}`,go:()=>{document.querySelector('[data-tab="mixtapes"]')?.click();setTimeout(()=>openMixtape(m.id),80)}});});
    (state.albums||[]).forEach(a=>{const hay=[a.name,a.status,a.assignee,a.deadline].join(' ').toLowerCase(); if(hay.includes(q))results.push({type:'Album',title:a.name,sub:`${(a.beatIds||[]).length} demoer · ${a.status||''}`,go:()=>{document.querySelector('[data-tab="albums"]')?.click();setTimeout(()=>openAlbum(a.id),80)}});});
    out.innerHTML=results.slice(0,40).map((r,i)=>`<div class="global-result" data-i="${i}"><div class="global-result-type">${safeEsc(r.type)}</div><div style="min-width:0"><div class="global-result-title">${safeEsc(r.title)}</div><div class="global-result-sub">${safeEsc(r.sub||'')}</div></div></div>`).join('')||`<div class="global-result"><div class="global-result-sub">Ingen treff.</div></div>`;
    out.classList.add('open'); $$('.global-result[data-i]',out).forEach(el=>el.onclick=()=>{results[Number(el.dataset.i)]?.go(); out.classList.remove('open');});
  }
  window.openBeatContext=function(id){const mt=(state.mixtapes||[]).find(m=>(m.beatIds||[]).includes(id)); const al=(state.albums||[]).find(a=>(a.beatIds||[]).includes(id)); if(mt){document.querySelector('[data-tab="mixtapes"]')?.click();setTimeout(()=>{openMixtape(mt.id);setTimeout(()=>document.getElementById('abi-'+id)?.scrollIntoView({behavior:'smooth',block:'center'}),120)},80);} else if(al){document.querySelector('[data-tab="albums"]')?.click();setTimeout(()=>{openAlbum(al.id);setTimeout(()=>document.getElementById('abi-'+id)?.scrollIntoView({behavior:'smooth',block:'center'}),120)},80);} };

  function installQueueDrawer(){
    if($('#queueDrawer'))return; const d=document.createElement('div'); d.id='queueDrawer'; d.className='queue-drawer';
    d.innerHTML=`<div class="queue-hd"><strong>Play queue</strong><button class="ghost-btn" onclick="document.getElementById('queueDrawer').classList.remove('open')">Lukk</button></div><div id="queueList" class="queue-list"></div><div class="queue-hd"><strong>Recently played</strong></div><div id="recentList" class="queue-list"></div>`;document.body.appendChild(d);
    const btn=document.createElement('button');btn.id='queueToggleBtn';btn.className='ghost-btn';btn.textContent='Kø';btn.onclick=()=>{d.classList.toggle('open');renderQueueDrawer();}; $('.bp-right')?.prepend(btn);
  }
  function renderQueueDrawer(){const q=$('#queueList'), r=$('#recentList'); if(q){q.innerHTML=(bottomPlayer.queue||[]).map((b,i)=>`<div class="queue-item ${i===bottomPlayer.index?'active':''}" onclick="playBottomIndex(${i})"><span class="queue-num">${i+1}</span><div style="min-width:0"><div class="queue-title">${safeEsc(b.name)}</div><div class="queue-sub">${safeEsc(bottomPlayer.context?.label||'Queue')}</div></div></div>`).join('')||'<div class="queue-item"><span class="queue-sub">Køen er tom.</span></div>';} if(r){r.innerHTML=(state.settings.recentlyPlayed||[]).slice(0,12).map(id=>state.beats.find(b=>b.id===id)).filter(Boolean).map(b=>`<div class="queue-item" onclick="playSingleBeat('${b.id}')"><span class="queue-num"><span class="ic ic-play" aria-hidden="true"></span></span><div class="queue-title">${safeEsc(b.name)}</div></div>`).join('')||'<div class="queue-item"><span class="queue-sub">Ingen nylig spilte.</span></div>';}}
  const oldPlayIndex=window.playBottomIndex; if(oldPlayIndex){window.playBottomIndex=async function(i){await oldPlayIndex(i); const b=bottomPlayer.queue?.[bottomPlayer.index]; if(b){state.settings.recentlyPlayed=[b.id,...(state.settings.recentlyPlayed||[]).filter(x=>x!==b.id)].slice(0,30); if(oldSave)oldSave();} renderQueueDrawer();};}
  bottomPlayer?.audio?.addEventListener('timeupdate',()=>{const b=bottomPlayer.queue?.[bottomPlayer.index]; if(!b)return; const s=parseTime(b.loopStart), e=parseTime(b.loopEnd); if(s!=null&&e!=null&&e>s&&bottomPlayer.audio.currentTime>=e){bottomPlayer.audio.currentTime=s; showLoopFlash(b.id);}});
  function showLoopFlash(id){const card=$('#abi-'+id); if(card){card.classList.add('loop-active');setTimeout(()=>card.classList.remove('loop-active'),700);}}

  async function drawWaveformForBeat(id,holder){
    if(!holder||holder.dataset.drawn)return; holder.dataset.drawn='1'; holder.classList.add('loading');
    try{let blob=await audioDB.load(id); if(!blob){holder.textContent='Waveform kun for lokale lydfiler'; holder.classList.remove('loading'); return;}
      const buf=await blob.arrayBuffer(); const ctx=new (window.AudioContext||window.webkitAudioContext)(); const audio=await ctx.decodeAudioData(buf.slice(0)); const data=audio.getChannelData(0); const canvas=document.createElement('canvas'); canvas.width=900; canvas.height=110; const c=canvas.getContext('2d'); c.clearRect(0,0,900,110); c.globalAlpha=.95; c.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--accent')||'#d68155'; c.lineWidth=2; const step=Math.ceil(data.length/450); c.beginPath(); for(let i=0;i<450;i++){let min=1,max=-1; for(let j=0;j<step;j++){const v=data[(i*step)+j]||0;if(v<min)min=v;if(v>max)max=v;} const x=i*2; c.moveTo(x,55+min*48); c.lineTo(x,55+max*48);} c.stroke(); holder.innerHTML=''; holder.appendChild(canvas); const b=state.beats.find(x=>x.id===id); if(b){b.duration=Math.round(audio.duration); if(!b.fileSize)b.fileSize=blob.size; if(!b.fileType)b.fileType=blob.type; if(oldSave)oldSave();} ctx.close?.();
    }catch(e){console.warn(e); holder.textContent='Kunne ikke tegne waveform';} finally{holder.classList.remove('loading');}
  }
  function enhanceWaveforms(){ $$('.album-beat-card').forEach(card=>{const id=card.dataset.beatId; const w=$('.waveform',card); if(id&&w&&!w.dataset.hasClick){w.dataset.hasClick='1'; w.textContent='Klikk for waveform'; w.onclick=(e)=>{e.stopPropagation();drawWaveformForBeat(id,w)}; drawWaveformForBeat(id,w);}}); }

  function addExtendedMeta(){ return;
    $$('.album-beat-card').forEach(card=>{const id=card.dataset.beatId; const b=state.beats.find(x=>x.id===id); if(!b)return; const ex=$('.ux-extra-fields',card); if(ex&&!$('.full-meta-extra',ex)){
      ex.insertAdjacentHTML('beforeend',`<div class="full-meta-extra"><div class="meta-mini-grid"><input class="ux-input" type="date" title="Deadline" value="${safeEsc(b.deadline||'')}" onchange="updateBeatMeta('${id}','deadline',this.value)"><input class="ux-input" placeholder="Ansvarlig" value="${safeEsc(b.assignee||'')}" onchange="updateBeatMeta('${id}','assignee',this.value)"><select class="ux-input" onchange="updateBeatMeta('${id}','uploadStatus',this.value)"><option ${b.uploadStatus==='sendt inn'?'selected':''}>sendt inn</option><option ${b.uploadStatus==='hørt'?'selected':''}>hørt</option><option ${b.uploadStatus==='favoritt'?'selected':''}>favoritt</option><option ${b.uploadStatus==='valgt til album'?'selected':''}>valgt til album</option><option ${b.uploadStatus==='trenger ny versjon'?'selected':''}>trenger ny versjon</option></select></div><div class="structure-tags"><span class="structure-tag">Intro</span><span class="structure-tag">Verse</span><span class="structure-tag">Hook</span><span class="structure-tag">Bridge</span><span class="structure-tag">Outro</span></div><div class="hint" style="margin-top:8px">Metadata: ${safeEsc(b.fileType||'ukjent filtype')} · ${b.fileSize?Math.round(b.fileSize/1024/1024*10)/10+' MB':'ukjent størrelse'} · ${b.duration?fmtTime(b.duration):'ukjent varighet'} · ${b.uploadedAt?new Date(b.uploadedAt).toLocaleDateString('no-NO'):''}</div></div>`);
      if(isProducer()&&b.owner&&state.settings.producerName&&b.owner!==state.settings.producerName&&b.owner!=='Produsent'){card.classList.add('producer-locked'); ex.querySelectorAll('input,select,textarea,button').forEach(x=>{if(!/play/i.test(x.textContent||''))x.disabled=true;});}
      if(isProducer()&&(!b.owner||b.owner===state.settings.producerName||b.owner==='Produsent'))card.classList.add('producer-owned');
    }});
  }

  function updateArchiveToolbarButtons(){
    const album=(state.albums||[]).find(x=>x.id===currentAlbumId);
    const mixtape=(state.mixtapes||[]).find(x=>x.id===currentMixtapeId);
    const albumBtn=document.getElementById('archiveAlbumBtn');
    if(albumBtn){
      albumBtn.style.display=album?'inline-flex':'none';
      albumBtn.textContent=album?(typeof archiveLabel==='function'?archiveLabel:window.archiveLabel)('album',album):'Arkiver album';
      albumBtn.onclick=function(e){e?.stopPropagation?.(); archiveCurrentCollection('album');};
    }
    const mixtapeBtn=document.getElementById('archiveMixtapeBtn');
    if(mixtapeBtn){
      mixtapeBtn.style.display=mixtape?'inline-flex':'none';
      mixtapeBtn.textContent=mixtape?(typeof archiveLabel==='function'?archiveLabel:window.archiveLabel)('mixtape',mixtape):'Arkiver mixtape';
      mixtapeBtn.onclick=function(e){e?.stopPropagation?.(); archiveCurrentCollection('mixtape');};
    }
    document.querySelectorAll('.mv-archive-detail-toolbar').forEach(el=>el.remove());
  }
  window.updateArchiveToolbarButtons=updateArchiveToolbarButtons;
  window.archiveCurrentCollection=function(type){
    if(type==='album'){
      const item=(state.albums||[]).find(x=>x.id===currentAlbumId);
      if(item) toggleArchiveItem('album', item.id);
      return;
    }
    const item=(state.mixtapes||[]).find(x=>x.id===currentMixtapeId);
    if(item) toggleArchiveItem('mixtape', item.id);
  };

  function installArchiveControls(){
    updateArchiveToolbarButtons();
    // Global "Vis arkiv" button removed: archive has its own tab.
    $('#archiveToggleGlobal')?.closest('.archive-toolbar')?.remove();
    document.querySelectorAll('.mv-archive-detail-toolbar').forEach(el=>el.remove());
    if(!state.settings.showArchived){(state.albums||[]).forEach((al,i)=>{if(al.archived) $$('.album-card')[i]?.classList.add('archive-hidden')}); (state.mixtapes||[]).forEach((mt,i)=>{if(mt.archived) $$('.cassette-card')[i]?.classList.add('archive-hidden')});}
  }
  window.toggleArchiveItem=function(type,id){const arr=type==='album'?state.albums:state.mixtapes; const item=arr.find(x=>x.id===id); if(!item)return; item.archived=!item.archived; saveState(); renderAll(); updateArchiveToolbarButtons?.(); showToast(item.archived?'✓ Arkivert':'✓ Gjenopprettet','Angre',()=>{item.archived=!item.archived;saveState();renderAll();updateArchiveToolbarButtons?.();});};

  function createModal(id,title,body){let m=$('#'+id); if(!m){m=document.createElement('div');m.id=id;m.className='modal';m.innerHTML=`<div class="modal-card modal-sm"><div class="modal-hd"><div class="modal-hd-left"><h2>${title}</h2></div><div class="modal-hd-right"><button class="close-btn" onclick="closeModal('${id}')">×</button></div></div><div class="modal-body" style="padding:22px 28px 28px;display:grid;gap:14px"></div></div>`;document.body.appendChild(m);} $('.modal-body',m).innerHTML=body; return m;}
  window.openCassetteCropEditor=function(id){const mt=state.mixtapes.find(x=>x.id===id); if(!mt){return} const body=`<div class="crop-editor-stage" style="--cass-color:${safeEsc(cassColor(mt,state.mixtapes.indexOf(mt)))};--zoom:${mt.coverZoom||1};--pos-x:${mt.coverPosX||50}%;--pos-y:${mt.coverPosY||50}%">${mt.cover?`<img id="cropPreviewImg" src="${safeEsc(mt.cover)}">`:'<div style="display:grid;place-items:center;height:100%;color:#fff">Ingen kassettbilde</div>'}</div><label class="ghost-btn" style="cursor:pointer;justify-content:center">Bytt bilde<input type="file" hidden accept="image/*" onchange="cassetteCropUpload('${id}',this.files[0])"></label><label>Zoom<input id="cropZoom" type="range" min="1" max="2.4" step=".05" value="${mt.coverZoom||1}" oninput="cassetteCropChange('${id}','coverZoom',this.value)"></label><label>Horisontal posisjon<input type="range" min="0" max="100" value="${mt.coverPosX||50}" oninput="cassetteCropChange('${id}','coverPosX',this.value)"></label><label>Vertikal posisjon<input type="range" min="0" max="100" value="${mt.coverPosY||50}" oninput="cassetteCropChange('${id}','coverPosY',this.value)"></label><button class="primary-btn" onclick="saveState();renderMixtapeDetail();renderMixtapes();closeModal('cassetteCropModal');showToast('✓ Kassettbilde lagret')">Lagre</button>`; createModal('cassetteCropModal','Rediger kassettbilde',body).classList.add('open');};
  window.cassetteCropChange=function(id,key,val){const mt=state.mixtapes.find(x=>x.id===id); if(!mt)return; mt[key]=Number(val); const st=$('.crop-editor-stage'); if(st){st.style.setProperty('--zoom',mt.coverZoom||1);st.style.setProperty('--pos-x',(mt.coverPosX||50)+'%');st.style.setProperty('--pos-y',(mt.coverPosY||50)+'%');}};
  window.cassetteCropUpload=function(id,file){if(!file)return;const r=new FileReader();r.onload=e=>{const mt=state.mixtapes.find(x=>x.id===id); if(mt){mt.cover=e.target.result;openCassetteCropEditor(id)}};r.readAsDataURL(file);};
  const oldCassCoverStyle=window.cassCoverStyle; if(oldCassCoverStyle){window.cassCoverStyle=function(cover){return oldCassCoverStyle(cover)}}

  function installImportPreview(){const inp=$('#importInput'); if(!inp||inp.dataset.fullPreview)return; inp.dataset.fullPreview='1'; inp.addEventListener('change',e=>{e.stopImmediatePropagation(); const f=e.target.files?.[0]; if(!f)return; const r=new FileReader(); r.onload=()=>{try{const raw=JSON.parse(r.result); const imp=typeof migrate==='function'?migrate(raw):raw; const body=`<p class="hint">Sjekk backupen før import. Import erstatter nåværende lokale data.</p><div class="import-preview-list"><div class="import-preview-row"><span>Beats</span><strong>${(imp.beats||[]).length}</strong></div><div class="import-preview-row"><span>Mixtapes</span><strong>${(imp.mixtapes||[]).length}</strong></div><div class="import-preview-row"><span>Albumer</span><strong>${(imp.albums||[]).length}</strong></div></div><button class="primary-btn" id="confirmImportPreview">Importer backup</button>`; const m=createModal('importPreviewModal','Import-preview',body); m.classList.add('open'); $('#confirmImportPreview').onclick=()=>{Object.keys(state).forEach(k=>delete state[k]);Object.assign(state,imp);ensureFullData();currentAlbumId=null;currentMixtapeId=null;saveState();renderAll();closeModal('importPreviewModal');showToast('✓ Backup importert');};}catch(err){alert('Ugyldig fil.')}}; r.readAsText(f);},true);}

  function installProducerEnhancements(){
    if(isProducer()&&!state.settings.producerName){const n=prompt('Produsentnavn for uploads?', 'Produsent')||'Produsent'; state.settings.producerName=n; saveState();}
    const dash=$('#producerDashboard'); if(dash&&!$('#producerNotifications')){const mine=(state.beats||[]).filter(b=>b.owner===state.settings.producerName||b.producerName===state.settings.producerName); const action=mine.filter(b=>['favoritt','valgt til album','trenger ny versjon'].includes(b.uploadStatus)).length; dash.insertAdjacentHTML('beforeend',`<div id="producerNotifications" class="upgrade-panel" style="margin-top:14px"><h3>Mine uploads <span class="notification-badge">${action}</span></h3><p class="hint">${mine.length} beats lastet opp av ${safeEsc(state.settings.producerName||'produsent')}.</p></div>`);}
    const badge=$('#roleBadge'); if(badge&&isProducer()&&state.settings.producerName) badge.textContent='Produsent · '+state.settings.producerName;
  }
  const oldCreateBeat=window.createBeatFromFile; if(oldCreateBeat){window.createBeatFromFile=async function(file){const b=await oldCreateBeat(file); if(b){b.owner=isProducer()?(state.settings.producerName||'Produsent'):'Admin';b.producerName=b.owner;b.uploadStatus=b.uploadStatus||'sendt inn';b.uploadedAt=Date.now();b.fileType=file.type||b.fileType||'';b.fileSize=file.size||b.fileSize||0;saveState();} return b;};}

  function installResetDemo(){if($('#loadDemoBtn'))return; /* Sletting av lokal data ligger bare i Faresonen; demo-data hører til verktøyene */ const area=$('#dangerZoneCard .mv-danger-actions')||$('#dataToolsCard > div')||document.body; area.insertAdjacentHTML('beforeend',`<button id="loadDemoBtn" class="ghost-btn danger">Last inn demo-data</button>`); $('#loadDemoBtn').onclick=async()=>{if(!(await mvConfirm({title:'Laste inn demo-data?',body:'Eksempel-låter, album og mixtapes legges til i biblioteket ditt.',ok:'Last inn',danger:true})))return;state.mixtapes.unshift({id:uid(),name:'Demo Mixtape',beatIds:[],color:'#6d8fbd',status:'Åpen for uploads',createdAt:Date.now()});state.albums.unshift({id:uid(),name:'Demo Album',beatIds:[],status:'Idé',createdAt:Date.now()});saveState();renderAll();showToast('✓ Demo-data lagt til');};}

  function addPipelineInputs(){ $$('.pipeline-beat-row').forEach(row=>{if($('.pipeline-extra',row))return; const name=$('.pipeline-beat-name',row)?.textContent; const b=state.beats.find(x=>x.name===name); if(!b)return; row.insertAdjacentHTML('beforeend',`<div class="pipeline-extra" style="display:flex;gap:6px;flex-wrap:wrap"><input class="ux-input" style="width:130px;padding:6px 8px" type="date" value="${safeEsc(b.deadline||'')}" onchange="updateBeatMeta('${b.id}','deadline',this.value)"><input class="ux-input" style="width:120px;padding:6px 8px" placeholder="Ansvarlig" value="${safeEsc(b.assignee||'')}" onchange="updateBeatMeta('${b.id}','assignee',this.value)"></div>`);});}

  const oldRenderAll2=window.renderAll; window.renderAll=function(){ensureFullData(); if(oldRenderAll2)oldRenderAll2(); setTimeout(runFullEnhancements,0);};
  const oldRenderAlbumBeats2=window.renderAlbumBeats; if(oldRenderAlbumBeats2){window.renderAlbumBeats=function(beats,mode,customEl){oldRenderAlbumBeats2(beats,mode,customEl); setTimeout(()=>{enhanceWaveforms();addExtendedMeta();},0);};}
  function runFullEnhancements(){installGlobalSearch();installQueueDrawer();installArchiveControls();installImportPreview();installProducerEnhancements();installResetDemo();enhanceWaveforms();addExtendedMeta();addPipelineInputs();renderQueueDrawer();}
  ensureFullData(); setTimeout(()=>{try{runFullEnhancements(); renderQueueDrawer();}catch(e){console.error(e)}},120);
})();

// === main-script-3 ===
(function(){
  // Full arkiv-funksjon: arkiverte elementer skjules fra statistikk og vanlige lister,
  // men vises samlet under egen fane "Arkivert".
  const ACTIVE_FILTER_FLAG='__mvRenderingActiveOnly';

  function activeTab(){return document.querySelector('.tab-btn.active')?.dataset?.tab||'mixtapes';}
  function isArchiveTab(){return activeTab()==='archive';}
  function beatById(id){return (state.beats||[]).find(b=>b.id===id);}
  function isArchivedBeat(id){const b=beatById(id);return !!(b&&b.archived);}
  function activeBeatIds(ids){return (ids||[]).filter(id=>!isArchivedBeat(id));}
  function activeBeatCount(ids){return activeBeatIds(ids).length;}
  function show(msg){if(typeof showToast==='function')showToast(msg);}

  function ensureArchiveData(){
    state.settings=state.settings||{};
    state.settings.showArchived=false;
    (state.beats||[]).forEach(b=>{b.archived=!!b.archived;});
    (state.albums||[]).forEach(a=>{a.archived=!!a.archived; a.beatIds=a.beatIds||[];});
    (state.mixtapes||[]).forEach(m=>{m.archived=!!m.archived; m.beatIds=m.beatIds||[];});
  }

  const oldRenderStats=window.renderStats;
  window.renderStats=function(){
    ensureArchiveData();
    const byId=new Map((state.beats||[]).map(b=>[b.id,b]));
    const mixtapeBeatIds=new Set((state.mixtapes||[]).filter(mt=>!mt.archived).flatMap(mt=>activeBeatIds(mt.beatIds)));
    const albumDemoIds=new Set((state.albums||[]).filter(a=>!a.archived).flatMap(a=>activeBeatIds(a.beatIds)));
    const mixtapeBeats=[...mixtapeBeatIds].map(id=>byId.get(id)).filter(b=>b&&!b.archived);
    const albumDemos=[...albumDemoIds].map(id=>byId.get(id)).filter(b=>b&&!b.archived);
    const set=(id,val)=>{const el=document.getElementById(id);if(el)el.textContent=val;};
    set('beatCount',mixtapeBeats.length);
    set('favCount',mixtapeBeats.filter(b=>b.favorite).length);
    set('demoCount',albumDemos.length);
    const avg=albumDemos.length?Math.round(albumDemos.reduce((s,d)=>s+Number(d.done||0),0)/albumDemos.length):0;
    set('avgDone',window.mvStages?mvStages.fmt(avg):avg+'%');
  };

  function withFilteredCollections(kind,fn){
    ensureArchiveData();
    if(isArchiveTab())return fn();
    const key=kind==='album'?'albums':'mixtapes';
    const original=state[key];
    state[key]=(original||[]).filter(x=>!x.archived);
    window[ACTIVE_FILTER_FLAG]=true;
    try{return fn();}finally{state[key]=original;window[ACTIVE_FILTER_FLAG]=false;}
  }

  const oldRenderAlbums=window.renderAlbums;
  if(oldRenderAlbums){
    window.renderAlbums=function(){
      if(currentAlbumId){return renderAlbumDetail();}
      return withFilteredCollections('album',()=>oldRenderAlbums());
    };
  }
  const oldRenderMixtapes=window.renderMixtapes;
  if(oldRenderMixtapes){
    window.renderMixtapes=function(){
      if(currentMixtapeId){return renderMixtapeDetail();}
      return withFilteredCollections('mixtape',()=>oldRenderMixtapes());
    };
  }

  const oldGetSortedMixtapeBeats=window.getSortedMixtapeBeats;
  if(oldGetSortedMixtapeBeats){
    window.getSortedMixtapeBeats=function(mt){
      const arr=oldGetSortedMixtapeBeats(mt)||[];
      return (mt&&mt.archived)||isArchiveTab()?arr:arr.filter(b=>!b.archived);
    };
  }

  const oldRenderAlbumBeats=window.renderAlbumBeats;
  if(oldRenderAlbumBeats){
    window.renderAlbumBeats=function(beats,mode,customEl){
      ensureArchiveData();
      const listMode=mode||'album';
      const col=listMode==='mixtape'?(state.mixtapes||[]).find(m=>m.id===currentMixtapeId):(state.albums||[]).find(a=>a.id===currentAlbumId);
      const includeArchived=!!(col&&col.archived)||isArchiveTab();
      const filtered=includeArchived?(beats||[]):(beats||[]).filter(b=>!b.archived);
      oldRenderAlbumBeats(filtered,mode,customEl);
      setTimeout(()=>installBeatArchiveButtons(listMode),0);
    };
  }

  const oldRenderBeats=window.renderBeats;
  if(oldRenderBeats){
    window.renderBeats=function(container,beats,albumMode){
      const includeArchived=isArchiveTab();
      if(Array.isArray(beats)&&!includeArchived)beats=beats.filter(b=>!b.archived);
      oldRenderBeats(container,beats,albumMode);
      setTimeout(()=>installBeatArchiveButtons('beat'),0);
    };
  }

  function archiveLabel(type,item){
    if(type==='beat')return item.archived?'Gjenopprett låt':'Arkiver låt';
    if(type==='album')return item.archived?'Gjenopprett album':'Arkiver album';
    return item.archived?'Gjenopprett mixtape':'Arkiver mixtape';
  }
  window.archiveLabel = archiveLabel; // expose so fullUpgradeScript can use it

  window.toggleArchiveItem=function(type,id){
    ensureArchiveData();
    let arr=type==='album'?state.albums:type==='mixtape'?state.mixtapes:state.beats;
    const item=(arr||[]).find(x=>x.id===id);
    if(!item)return;
    item.archived=!item.archived;
    if(item.archived&&type!=='album'&&type!=='mixtape'&&typeof window.mvUnpublishBeat==='function') window.mvUnpublishBeat(item.id);   // arkivert = ikke offentlig
    saveState();
    renderAll();
    if(isArchiveTab())renderArchiveView();
    show(item.archived?'✓ Arkivert':'✓ Gjenopprettet fra arkiv');
  };


  function installArchiveTab(){
    const tabs=document.querySelector('.tabs');
    if(!tabs)return;
    if(!document.querySelector('[data-tab="archive"]')){
      tabs.insertAdjacentHTML('beforeend','<button class="tab-btn" data-tab="archive"><span class="ic ic-archive" aria-hidden="true"></span> Arkivert</button>');
    }
    if(!document.getElementById('archiveTab')){
      const integrations=document.getElementById('integrationsTab');
      const sec=document.createElement('section');
      sec.id='archiveTab';
      sec.className='tab-view hidden';
      sec.innerHTML=`<div class="content-panel glass">
        <div class="section-title"><h2>Arkivert</h2><span class="hint">Elementer her teller ikke med i statistikk.</span></div>
        <p class="hint" style="margin-bottom:18px">Arkiverte låter, albumer og mixtapes skjules fra de vanlige visningene uten å bli slettet.</p>
        <div id="archiveList" class="archive-list"></div>
      </div>`;
      integrations?.insertAdjacentElement('afterend',sec) || document.querySelector('main.app')?.appendChild(sec);
    }
    document.querySelectorAll('[data-tab="archive"]').forEach(btn=>{
      if(btn.dataset.archiveBound)return;
      btn.dataset.archiveBound='1';
      btn.addEventListener('click',function(e){
        e.preventDefault();e.stopImmediatePropagation();
        openArchiveTab();
      },true);
    });
    document.getElementById('archiveToggleGlobal')?.closest('.archive-toolbar')?.remove();
  }

  window.openArchiveTab=function(){
    installArchiveTab();
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab==='archive'));
    document.querySelectorAll('.tab-view').forEach(v=>v.classList.add('hidden'));
    document.getElementById('archiveTab')?.classList.remove('hidden');
    currentAlbumId=null;
    currentMixtapeId=null;
    renderArchiveView();
  };

  window.renderArchiveView=function(){
    ensureArchiveData();
    const el=document.getElementById('archiveList');
    if(!el)return;
    const archivedMixtapes=(state.mixtapes||[]).filter(m=>m.archived);
    const archivedAlbums=(state.albums||[]).filter(a=>a.archived);
    const archivedBeats=(state.beats||[]).filter(b=>b.archived);
    const section=(title,items,empty)=>`<div class="archive-section"><h3>${title} <span>${items.length}</span></h3>${items.length?items.join(''):`<div class="empty">${empty}</div>`}</div>`;
    const beatCard=b=>`<div class="archive-row">
      <div class="archive-main"><strong>${esc(b.name||'Uten navn')}</strong><span>Sang/beat · ${esc(b.source||'lokal')}</span></div>
      <div class="archive-actions"><button class="ghost-btn" onclick="toggleArchiveItem('beat','${b.id}')">Gjenopprett</button></div>
    </div>`;
    const albumCard=a=>`<div class="archive-row">
      <div class="archive-main"><strong>${esc(a.name||'Uten navn')}</strong><span>Album · ${activeBeatCount(a.beatIds)} aktive / ${(a.beatIds||[]).length} totalt</span></div>
      <div class="archive-actions"><button class="ghost-btn" onclick="toggleArchiveItem('album','${a.id}')">Gjenopprett</button><button class="small-btn" onclick="document.querySelector('[data-tab=albums]')?.click();setTimeout(()=>openAlbum('${a.id}'),60)">Åpne</button></div>
    </div>`;
    const mixtapeCard=m=>`<div class="archive-row">
      <div class="archive-main"><strong>${esc(m.name||'Uten navn')}</strong><span>Mixtape · ${activeBeatCount(m.beatIds)} aktive / ${(m.beatIds||[]).length} totalt</span></div>
      <div class="archive-actions"><button class="ghost-btn" onclick="toggleArchiveItem('mixtape','${m.id}')">Gjenopprett</button><button class="small-btn" onclick="document.querySelector('[data-tab=mixtapes]')?.click();setTimeout(()=>openMixtape('${m.id}'),60)">Åpne</button></div>
    </div>`;
    el.innerHTML=section('Mixtapes',archivedMixtapes.map(mixtapeCard),'Ingen arkiverte mixtapes.')+
      section('Albumer',archivedAlbums.map(albumCard),'Ingen arkiverte albumer.')+
      section('Låter',archivedBeats.map(beatCard),'Ingen arkiverte låter.');
  };

  function installBeatArchiveButtons(listMode){
    ensureArchiveData();
    document.querySelectorAll('.album-beat-card[data-beat-id]').forEach(card=>{
      const id=card.dataset.beatId;
      const b=beatById(id);if(!b)return;
      card.classList.toggle('archive-badge',!!b.archived);
      if(card.querySelector('.archive-song-btn')){
        card.querySelector('.archive-song-btn').textContent=archiveLabel('beat',b);
        return;
      }
      const target=card.querySelector('.ab-expand-actions')||card.querySelector('.ab-expand-right')||card.querySelector('.ab-body');
      if(target){
        target.insertAdjacentHTML('beforeend',`<button class="ghost-btn archive-song-btn" onclick="event.stopPropagation();toggleArchiveItem('beat','${id}')">${archiveLabel('beat',b)}</button>`);
      }
    });
    document.querySelectorAll('.beat-item[id^="bi-"]').forEach(item=>{
      const id=item.id.replace(/^bi-/,'');
      const b=beatById(id);if(!b)return;
      item.classList.toggle('archive-badge',!!b.archived);
      if(item.querySelector('.archive-song-btn')){item.querySelector('.archive-song-btn').textContent=archiveLabel('beat',b);return;}
      const target=item.querySelector('.beat-expand-actions')||item.querySelector('.beat-expand');
      if(target)target.insertAdjacentHTML('beforeend',`<button class="ghost-btn archive-song-btn" onclick="event.stopPropagation();toggleArchiveItem('beat','${id}')">${archiveLabel('beat',b)}</button>`);
    });
  }

  function installCollectionArchiveButtons(){
    ensureArchiveData();
    updateArchiveToolbarButtons?.();
    document.querySelectorAll('.mv-archive-detail-toolbar').forEach(el=>el.remove());
  }

  function installArchiveCss(){
    if(document.getElementById('mvArchiveCss'))return;
    document.head.insertAdjacentHTML('beforeend',`
`);
  }

  function patchAddBeatModals(){
    const albumBtn=document.getElementById('addBeatsToAlbumBtn');
    if(albumBtn&&!albumBtn.dataset.archivePatch){
      albumBtn.dataset.archivePatch='1';
      albumBtn.addEventListener('click',function(e){
        e.stopImmediatePropagation();
        const album=(state.albums||[]).find(a=>a.id===currentAlbumId);if(!album)return;
        albumAddBeatCandidates=(state.beats||[]).filter(b=>!b.archived&&!album.beatIds.includes(b.id));
        const search=document.getElementById('beatSearchInput');if(search)search.value='';
        if(typeof renderAlbumAddBeatSearch==='function')renderAlbumAddBeatSearch();
        document.getElementById('addBeatsModal')?.classList.add('open');
        setTimeout(()=>document.getElementById('beatSearchInput')?.focus(),80);
      },true);
    }
    const mixBtn=document.getElementById('addBeatsToMixtapeBtn');
    if(mixBtn&&!mixBtn.dataset.archivePatch){
      mixBtn.dataset.archivePatch='1';
      mixBtn.addEventListener('click',function(e){
        e.stopImmediatePropagation();
        const mt=(state.mixtapes||[]).find(m=>m.id===currentMixtapeId);if(!mt)return;
        mixtapeAddBeatCandidates=(state.beats||[]).filter(b=>!b.archived&&!mt.beatIds.includes(b.id));
        const search=document.getElementById('mixtapeBeatSearchInput');if(search)search.value='';
        if(typeof renderMixtapeAddBeatSearch==='function')renderMixtapeAddBeatSearch();
        document.getElementById('addBeatsToMixtapeModal')?.classList.add('open');
        setTimeout(()=>document.getElementById('mixtapeBeatSearchInput')?.focus(),80);
      },true);
    }
  }

  const prevRenderAll=window.renderAll;
  window.renderAll=function(){
    ensureArchiveData();
    if(prevRenderAll)prevRenderAll();
    renderStats();
    setTimeout(()=>{installArchiveCss();installArchiveTab();installBeatArchiveButtons();installCollectionArchiveButtons();patchAddBeatModals();if(isArchiveTab())renderArchiveView();},0);
  };

  installArchiveCss();
  // NB: Her sto ensureArchiveData() + en setTimeout som installerte arkivknapper.
  // app.js lastes FØR db.js, så `state` fantes ikke ennå → ReferenceError som stoppet
  // resten av fila. Det har aldri kjørt i produksjon; arkivet håndteres av archive.js,
  // og «Legg til eksisterende» filtrerer arkiverte låter i db.js.
})();

// ── Fjernet (2026-11-15) ─────────────────────────────────────────────────────
// Her lå varsler, en gammel «Del med bruker»-modal og en Worker-basert mixtape-
// deling. Ingenting av det kjørte (se kommentaren over ensureArchiveData).
//   Varsler          → js/notifications.js
//   Del med bruker   → window.mvShare i db.js (nå også med «Fjern tilgang»)
//   Mixtape-deling   → js/mixtape-share.js

// «⋯ Album»-menyen ligger i albumhodet, som har overflow:hidden og transform (vinylen glir ut av
// coveret). Panelet blir derfor klippet og feilplassert der. Når menyen åpnes flyttes panelet til
// <body> og plasseres fast under knappen; når den lukkes flyttes det tilbake.
(function(){
  let open = null;   // { d, p, home }
  function close(focus){
    if (!open) return; const { d, p, home } = open; open = null;
    p.removeAttribute('style'); p.classList.remove('mv-album-menu-float'); home.appendChild(p);
    if (d.open) d.open = false; if (focus) d.querySelector('summary')?.focus();
  }
  window.mvCloseAlbumMenu = () => close(false);
  document.addEventListener('toggle', e => {
    const d = e.target; if (!(d instanceof HTMLDetailsElement) || !d.classList.contains('album-more-menu')) return;
    if (!d.open){ if (open && open.d === d) close(false); return; }
    const p = d.querySelector('.mv-proj-menu-panel'), s = d.querySelector('summary'); if (!p || !s) return;
    close(false); open = { d, p, home: d };
    document.body.appendChild(p); p.classList.add('mv-album-menu-float');
    const r = s.getBoundingClientRect(), w = Math.max(p.offsetWidth, 220), h = p.offsetHeight;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    const top = (r.bottom + 6 + h <= window.innerHeight - 8) ? r.bottom + 6 : Math.max(8, r.top - 6 - h);
    Object.assign(p.style, { position: 'fixed', left: left + 'px', top: top + 'px', right: 'auto', zIndex: '10040' });
    p.querySelector('button, label')?.focus?.();
  }, true);
  window.addEventListener('scroll', () => close(false), { passive: true });
  window.addEventListener('resize', () => close(false));
  document.addEventListener('click', e => {
    if (!open) return;
    if (e.target.closest('.mv-album-menu-float')){ if (e.target.closest('button')) setTimeout(() => close(false), 0); return; }
    if (e.target.closest('details.album-more-menu')) return;
    close(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(true); });
})();
