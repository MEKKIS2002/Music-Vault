// === supabaseAdminLoginScript ===
/*
  Supabase admin-login for Music Vault
  1) Bytt ut SUPABASE_URL og SUPABASE_ANON_KEY med verdiene fra Supabase.
  2) Brukeren må finnes i Authentication -> Users.
  3) Brukeren må ha role = 'admin' i public.profiles.
*/
const SUPABASE_URL = window.MV_CONFIG.SUPABASE_URL;
const SUPABASE_ANON_KEY = window.MV_CONFIG.SUPABASE_ANON_KEY;

const isSupabaseConfigured =
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_URL.includes("DIN_SUPABASE") &&
  !SUPABASE_ANON_KEY.includes("DIN_SUPABASE");

// Innloggingslåsen: supabase-js bruker som standard navigator.locks, som deles
// mellom ALLE faner. Henger én fane (f.eks. en bakgrunnsfane som nettleseren
// har satt på pause midt i en token-fornyelse), venter alle andre faner på den
// — «Logger inn…» står for alltid og ingen data lastes. En lås som bare gjelder
// denne fanen fjerner det problemet.
function mvTabLock(){
  const queues = {};
  return async (name, _acquireTimeout, fn) => {
    const prev = queues[name] || Promise.resolve();
    let release;
    const mine = new Promise(r => { release = r; });
    const chain = queues[name] = prev.then(() => mine);
    // Vent maks 10 s på forrige holder, så en hengende operasjon ikke låser oss
    await Promise.race([prev, new Promise(r => setTimeout(r, 10000))]);
    try { return await fn(); }
    finally { release(); if (queues[name] === chain) delete queues[name]; }
  };
}

const supabaseClient = isSupabaseConfigured && window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { lock: window.supabase.processLock || mvTabLock() }
    })
  : null;

window.supabaseClient = supabaseClient;
window.currentAdminUser = null;
window.isAdminMode = false;

function showAdminMessage(message, type = "info") {
  const el = document.getElementById("adminLoginMessage");
  if (!el) return;
  el.textContent = message;
  el.dataset.type = type;
}

function withTimeout(promise, ms = 15000, message = "Supabase bruker for lang tid på å svare.") {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms))
  ]);
}

async function checkAdminRole(userId) {
  if (!supabaseClient || !userId) return false;

  const { data, error } = await withTimeout(
    supabaseClient
      .from("profiles")
      .select("role, package")
      .eq("id", userId)
      .maybeSingle(),
    15000,
    "Klarte ikke å sjekke admin-rollen. Sjekk RLS-policy på profiles."
  );

  if (error) {
    // ⚠️ HOVEDÅRSAKEN til at endringer stille sluttet å lagre:
    // "klarte ikke å sjekke rollen" er IKKE det samme som "ikke admin".
    // Returnerte vi false her, ble skrivetilgangen slått av ved hver
    // nettverksglipp — og updateAdminUi() kjøres fra onAuthStateChange,
    // altså hver gang tokenet fornyes (~1 t) og når fanen får fokus igjen
    // på mobil. Etter det returnerte pushToSupabase() stille false for
    // alltid, mens synk-prikken fortsatt lyste grønt.
    console.error("Kunne ikke sjekke admin-rolle:", error);
    showAdminMessage(`Kunne ikke sjekke admin-rolle: ${error.message}`, "error");
    return null;                      // ukjent — ikke "nei"
  }

  // Set package from profiles (falls back to 'admin' if not set)
  const pkg = data?.package || (data?.role === 'admin' ? 'admin' : 'viewer');
  if (typeof window.setPackage === 'function') window.setPackage(pkg);
  else sessionStorage.setItem('mv_package', pkg);

  return data?.role === "admin";
}

async function updateAdminUi() {
  const statusEl = document.getElementById("adminLoginStatus");
  const loginBox = document.getElementById("adminLoginBox");
  const logoutBox = document.getElementById("adminLogoutBox");
  const emailEl = document.getElementById("adminLoggedInEmail");

  try {
    if (!supabaseClient) {
      if (statusEl) statusEl.textContent = "Supabase er ikke konfigurert ennå.";
      if (loginBox) loginBox.style.display = "grid";
      if (logoutBox) logoutBox.style.display = "none";
      showAdminMessage("Fyll inn SUPABASE_URL og SUPABASE_ANON_KEY i HTML-filen først.", "warning");
      return;
    }

    if (statusEl) statusEl.textContent = "Sjekker...";

    const { data, error } = await withTimeout(
      supabaseClient.auth.getSession(),
      15000,
      "Klarte ikke å hente Supabase-session. Sjekk URL/key og nettverk."
    );

    if (error) throw error;

    const user = data?.session?.user || null;
    window.currentAdminUser = user;
    // null = kunne ikke sjekke → behold forrige status i stedet for å
    // degradere. Se kommentaren i checkAdminRole.
    const verdict = user ? await checkAdminRole(user.id) : false;
    if (verdict === null) {
      window.isAdminMode = !!window.isAdminMode || sessionStorage.getItem('mv_role') === 'admin';
      console.warn('[Sync] Rollesjekk feilet — beholder forrige skrivetilgang:', window.isAdminMode);
    } else {
      window.isAdminMode = verdict;
    }

    if (window.isAdminMode) {
      if (statusEl) statusEl.textContent = "Admin-modus aktiv";
      if (emailEl) emailEl.textContent = sessionStorage.getItem('mv_username') || user.email || "admin";
      if (loginBox) loginBox.style.display = "none";
      if (logoutBox) logoutBox.style.display = "grid";
      showAdminMessage("Du er logget inn som admin.", "success");
      document.body.classList.add("admin-mode");
      // Cache user id for owner_id stamping
      window._mvCurrentUserId = user.id;
      sessionStorage.setItem('mv_user_id', user.id);
      if (typeof window.applyPackage === 'function') window.applyPackage();
    } else if (user) {
      if (statusEl) statusEl.textContent = "Innlogget, men ikke admin";
      if (emailEl) emailEl.textContent = user.email || "Innlogget bruker";
      if (loginBox) loginBox.style.display = "none";
      if (logoutBox) logoutBox.style.display = "none";
      showAdminMessage("Logget inn som pakke-bruker.", "success");
      document.body.classList.remove("admin-mode");
      window._mvCurrentUserId = user.id;
      sessionStorage.setItem('mv_user_id', user.id);
    } else {
      if (statusEl) statusEl.textContent = "Ikke innlogget";
      if (loginBox) loginBox.style.display = "grid";
      if (logoutBox) logoutBox.style.display = "none";
      showAdminMessage("Logg inn for å legge til, endre, arkivere eller slette innhold.", "info");
      document.body.classList.remove("admin-mode");
    }
  } catch (err) {
    console.error("Admin UI-feil:", err);
    if (statusEl) statusEl.textContent = "Feil ved sjekk";
    if (loginBox) loginBox.style.display = "grid";
    if (logoutBox) logoutBox.style.display = "none";
    showAdminMessage(err.message || "Noe gikk galt ved Supabase-sjekk.", "error");
  }
}

async function loginAdmin(email, password) {
  if (!supabaseClient) {
    showAdminMessage("Supabase er ikke konfigurert. Fyll inn URL og anon public key i HTML-filen.", "warning");
    return null;
  }

  const loginBtn = document.getElementById("adminLoginBtn");
  if (loginBtn) {
    loginBtn.disabled = true;
    loginBtn.textContent = "Logger inn...";
  }

  try {
    const { data, error } = await withTimeout(
      supabaseClient.auth.signInWithPassword({ email, password }),
      15000,
      "Innloggingen tok for lang tid. Sjekk Supabase URL, anon key og at Authentication er aktivert."
    );

    if (error) {
      console.error("Admin-login feilet:", error);
      showAdminMessage(`Login-feil: ${error.message}`, "error");
      return null;
    }

    await updateAdminUi();

    if (!window.isAdminMode) {
      showAdminMessage("Du er logget inn, men brukeren er ikke satt som admin i Supabase.", "warning");
    }

    return data.user;
  } catch (err) {
    console.error("Admin-login stoppet:", err);
    showAdminMessage(err.message || "Login stoppet. Åpne Console for mer info.", "error");
    return null;
  } finally {
    if (loginBtn) {
      loginBtn.disabled = false;
      loginBtn.textContent = "Logg inn som admin";
    }
  }
}

async function logoutAdmin() {
  if (!supabaseClient) return;
  if (typeof window.mvStopAllAudio === 'function') window.mvStopAllAudio();
  await supabaseClient.auth.signOut();
  window.currentAdminUser = null;
  window.isAdminMode = false;
  await updateAdminUi();
}

function installAdminLoginPanel() {
  if (document.getElementById("supabaseAdminPanel")) return;

  const integrationsPanel = document.querySelector("#integrationsTab .content-panel") || document.querySelector("#integrationsTab") || document.body;

  integrationsPanel.insertAdjacentHTML("afterbegin", `
    <div id="supabaseAdminPanel" class="settings-card supabase-admin-card">
      <h2><span class="ic ic-lock" aria-hidden="true"></span> Admin</h2>

      <div class="admin-status-row">
        <span id="adminLoginStatus">Sjekker...</span>
      </div>

      <div id="adminLoginBox" class="admin-login-box" style="display:none">
        <p class="hint">Logg inn fra låseskjermen for å få admin-tilgang.</p>
        <button class="primary-btn" onclick="returnToPasswordScreen()">Gå til innlogging</button>
      </div>

      <div id="adminLogoutBox" class="admin-login-box" style="display:none">
        <div style="display:flex;align-items:center;gap:12px;justify-content:space-between">
          <p class="hint" style="margin:0">Innlogget som <strong id="adminLoggedInEmail"></strong></p>
          <button class="ghost-btn" id="adminLogoutBtn" style="white-space:nowrap">Logg ut</button>
        </div>
      </div>

      <p id="adminLoginMessage" class="hint admin-login-message"></p>
    </div>
  `);

  const style = document.createElement("style");
  style.textContent = `
    .supabase-admin-card{margin-bottom:14px;border:1px solid rgb(var(--ok-rgb) / .18)!important;background:rgb(var(--ok-rgb) / .055)!important}
    .admin-status-row{display:flex;gap:8px;align-items:center;margin:10px 0 14px;font-size:13px;color:var(--muted)}
    .admin-status-row strong{color:var(--text)}
    .admin-login-box{display:grid;gap:10px;margin-top:10px}
    .admin-login-message{margin-top:10px;min-height:18px}
    .admin-login-message[data-type="success"]{color:var(--ok)}
    .admin-login-message[data-type="warning"]{color:var(--accent2)}
    .admin-login-message[data-type="error"]{color:var(--danger)}
    #adminLoginBtn:disabled{opacity:.65;cursor:not-allowed}
  `;
  document.head.appendChild(style);

  document.getElementById("adminLoginBtn")?.addEventListener("click", async () => {
    const email = document.getElementById("adminEmailInput")?.value.trim();
    const password = document.getElementById("adminPasswordInput")?.value;

    if (!email || !password) {
      showAdminMessage("Skriv inn e-post og passord.", "warning");
      return;
    }

    showAdminMessage("Logger inn...", "info");
    await loginAdmin(email, password);
  });

  document.getElementById("adminLogoutBtn")?.addEventListener("click", logoutAdmin);
}

window.loginAdmin = loginAdmin;
window.logoutAdmin = logoutAdmin;
window.updateAdminUi = updateAdminUi;

installAdminLoginPanel();

if (supabaseClient) {
  // Viktig: ikke kall Supabase-metoder direkte inne i onAuthStateChange-callbacken.
  // setTimeout hindrer at auth-callbacken låser seg.
  supabaseClient.auth.onAuthStateChange(() => {
    setTimeout(updateAdminUi, 0);
  });
}

setTimeout(updateAdminUi, 50);

// === supabaseDataSyncScript ===
/*
  Supabase datasynk for Music Vault
  - Leser metadata fra Supabase på tvers av alle enheter.
  - Skriver bare til Supabase når window.isAdminMode === true.
  - Lydfiler lagres i Cloudflare R2 (ikke Google Drive lenger).
    audio_url inneholder R2 Worker-URL: https://beat-vault.marcus-aas-mekiassen.workers.dev/file/...
  - saveState() kaller automatisk schedulePush() → push skjer 900ms etter siste endring.
  - pushToSupabase og pullFromSupabase er eksponert på window.

  Tabeller i Supabase: beats, albums, mixtapes, album_beats, mixtape_beats, profiles
  RLS: alle kan lese, kun auth.role()='authenticated' kan skrive.
*/
(function(){
  if (window.__musicVaultSupabaseSyncInstalled) return;
  window.__musicVaultSupabaseSyncInstalled = true;

  const SYNC_STATUS_ID = 'supabaseSyncStatus';
  let isPullingFromSupabase = false;
  let _pullRetries = 0;
  let _pullAgain = false;   // en henting ble bedt om mens en annen pågikk
  let pushTimer = null;
  let lastPushAt = 0;
  let _pendingPush = false;  // dirty flag — set when changes exist but push hasn't run yet
  let _pushFailCount = 0;    // consecutive fail counter for backoff
  let _intervalId = null;
  let _hasPulledOk = false;      // har vi sett skyens innhold denne økta?
  let lastPullAt = 0;

  // ── Grunnlinje for synk ────────────────────────────────────────────────────
  // Fingeravtrykk (hash) av hver beat/album/mixtape slik den var ved forrige
  // vellykkede pull/push. Push sender BARE det som er endret siden da, og
  // sletter BARE det som var med da og nå er borte. Før ble hele den lokale
  // tilstanden sendt, så en gammel fane overskrev nyere endringer fra andre
  // faner/enheter (og kunne slette ting laget andre steder).
  const _baseKey = () => `musicVault.syncBase.${window._mvCurrentUserId || 'anon'}`;
  let _base = null, _baseFor = null;      // Map<"b:<id>"|"a:<id>"|"m:<id>", hash>, for hvilken bruker
  function _hash(str){                    // cyrb53 — rask, god spredning
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++){ const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  function _loadBase(){
    if (_base && _baseFor === _baseKey()) return _base;
    _baseFor = _baseKey();
    try { const o = JSON.parse(localStorage.getItem(_baseKey()) || 'null'); _base = o ? new Map(Object.entries(o)) : null; }
    catch(e){ _base = null; }
    return _base;
  }
  function _saveBase(){ try { localStorage.setItem(_baseKey(), JSON.stringify(Object.fromEntries(_base || []))); } catch(e){} }
  // Alle lokale elementer med fingeravtrykk. Delte (andres) elementer pushes aldri.
  function _localItems(st){
    const out = [];
    (st.beats || []).forEach(b => { if (!b._shared) { const row = packBeat(b); out.push({ k: 'b:' + b.id, table: 'beats', row, sig: _hash(JSON.stringify(row)) }); } });
    (st.albums || []).forEach(a => { if (!a._shared) { const row = packAlbum(a); out.push({ k: 'a:' + a.id, table: 'albums', row, col: a, sig: _hash(JSON.stringify(row) + '|' + JSON.stringify(a.beatIds || [])) }); } });
    (st.mixtapes || []).forEach(m => { if (!m._shared) { const row = packMixtape(m); out.push({ k: 'm:' + m.id, table: 'mixtapes', row, col: m, sig: _hash(JSON.stringify(row) + '|' + JSON.stringify(m.beatIds || [])) }); } });
    return out;
  }
  function _resetBaseFrom(st){
    _base = new Map(_localItems(st).map(x => [x.k, x.sig])); _baseFor = _baseKey();
    _saveBase();
  }
  let _pushingBeforePull = false;// vakt mot rekursjon push↔pull
  let _pendingSince = 0;         // når noe først ble ulagret (for varsling)

  // Dirty-flagget lagres i localStorage så en ulagret endring overlever at
  // mobilnettleseren dreper fanen — da pushes den ved neste oppstart i
  // stedet for å bli overskrevet av neste pull.
  const PENDING_KEY = 'mv_sync_pending';
  function _setPending(on){
    _pendingPush = on;
    if(on && !_pendingSince) _pendingSince = Date.now();
    if(!on) _pendingSince = 0;
    try{ on ? localStorage.setItem(PENDING_KEY,'1') : localStorage.removeItem(PENDING_KEY); }catch(e){}
  }
  function _hasPendingFlag(){ try{ return localStorage.getItem(PENDING_KEY)==='1'; }catch(e){ return false; } }

  function client(){ return window.supabaseClient || null; }
  function appState(){ try { return state; } catch { return null; } }
  function canWrite(){
    // isAdminMode may not be set on auto-login path — check sessionStorage too
    const isAdmin = window.isAdminMode || sessionStorage.getItem('mv_role')==='admin';
    return !!(client() && isAdmin);
  }
  function say(msg, type='info'){
    const el = document.getElementById(SYNC_STATUS_ID);
    if(el){ el.textContent = msg; el.dataset.type = type; }
    if(type === 'error') console.error(msg);
  }
  function toast(msg){ try { if(typeof showToast === 'function') showToast(msg); } catch{} }
  function safeDate(ms){
    const n = Number(ms || Date.now());
    const d = new Date(Number.isFinite(n) ? n : Date.now());
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }
  function fromIso(v){
    const t = v ? new Date(v).getTime() : Date.now();
    return Number.isFinite(t) ? t : Date.now();
  }
  function driveIdFromUrl(url){
    const str = String(url || '');
    return (str.match(/[?&]id=([^&#]+)/) || str.match(/\/d\/([^/?#]+)/) || [])[1] || '';
  }
  function uniq(arr){ return [...new Set((arr || []).filter(Boolean))]; }

  function packBeat(b){
    const meta = {...b};
    delete meta.id;
    const title = b.name || b.title || 'Untitled beat';
    return {
      id: b.id,
      title,
      bpm: Number.isFinite(Number(b.bpm)) ? Number(b.bpm) : null,
      tags: Array.isArray(b.tags) ? b.tags : [],
      audio_url: normalizeAudioUrl(b.audio_url) || normalizeAudioUrl(b.url) || '',
      drive_file_id: b.drive_file_id || driveIdFromUrl(b.audio_url || b.url),
      archived: !!b.archived,
      created_at: safeDate(b.createdAt),
      owner_id: window._mvCurrentUserId || null,
      metadata: meta
    };
  }
  function unpackBeat(row){
    const meta = row.metadata || {};
    return {
      ...meta,
      id: row.id,
      name: meta.name || row.title || 'Untitled beat',
      title: row.title || meta.name || 'Untitled beat',
      url: normalizeAudioUrl(row.audio_url) || normalizeAudioUrl(meta.url) || '',
      audio_url: normalizeAudioUrl(row.audio_url) || normalizeAudioUrl(meta.url) || '',
      drive_file_id: row.drive_file_id || meta.drive_file_id || '',
      source: meta.source || (row.drive_file_id ? 'Google Drive' : (row.audio_url ? 'URL' : '')),
      tags: Array.isArray(row.tags) ? row.tags : (meta.tags || []),
      bpm: row.bpm ?? meta.bpm ?? null,
      archived: !!row.archived,
      favorite: !!meta.favorite,
      lyrics: meta.lyrics || '',
      rating: Number(meta.rating || 0),
      cover: meta.cover || '',
      done: Number(meta.done || 0),
      createdAt: meta.createdAt || fromIso(row.created_at),
      owner_id: row.owner_id || meta.owner_id || null,
      _shared: row._shared || false,
      _sharedRole: row._sharedRole || null
    };
  }
  function packAlbum(a){
    const meta = {...a};
    delete meta.id;
    delete meta.beatIds;
    return {
      id: a.id,
      title: a.name || a.title || 'Untitled album',
      description: a.description || '',
      cover_url: a.cover || a.cover_url || '',
      archived: !!a.archived,
      created_at: safeDate(a.createdAt),
      owner_id: window._mvCurrentUserId || null,
      metadata: meta
    };
  }
  function unpackAlbum(row, beatIds){
    const meta = row.metadata || {};
    return {
      ...meta,
      id: row.id,
      name: meta.name || row.title || 'Untitled album',
      title: row.title || meta.name || 'Untitled album',
      description: row.description || meta.description || '',
      cover: meta.cover || row.cover_url || null,
      cover_url: row.cover_url || meta.cover || '',
      archived: !!row.archived,
      beatIds: beatIds || meta.beatIds || [],
      createdAt: meta.createdAt || fromIso(row.created_at),
      owner_id: row.owner_id || meta.owner_id || null,
      _shared: row._shared || false,
      _sharedRole: row._sharedRole || null
    };
  }
  function packMixtape(m){
    const meta = {...m};
    delete meta.id;
    delete meta.beatIds;
    return {
      id: m.id,
      title: m.name || m.title || 'Untitled mixtape',
      description: m.description || '',
      cover_url: m.cover || m.cover_url || '',
      archived: !!m.archived,
      created_at: safeDate(m.createdAt),
      owner_id: window._mvCurrentUserId || null,
      metadata: meta
    };
  }
  function unpackMixtape(row, beatIds){
    const meta = row.metadata || {};
    return {
      ...meta,
      id: row.id,
      name: meta.name || row.title || 'Untitled mixtape',
      title: row.title || meta.name || 'Untitled mixtape',
      description: row.description || meta.description || '',
      cover: meta.cover || row.cover_url || null,
      cover_url: row.cover_url || meta.cover || '',
      archived: !!row.archived,
      beatIds: beatIds || meta.beatIds || [],
      createdAt: meta.createdAt || fromIso(row.created_at),
      owner_id: row.owner_id || meta.owner_id || null,
      _shared: row._shared || false,
      _sharedRole: row._sharedRole || null
    };
  }

  async function selectAll(table){
    const { data, error } = await client().from(table).select('*');
    if(error) throw error;
    return data || [];
  }
  function idsFromRelations(rows, parentKey){
    const map = new Map();
    (rows || []).forEach(r => {
      const parent = r[parentKey];
      if(!parent) return;
      if(!map.has(parent)) map.set(parent, []);
      map.get(parent).push({ beatId: r.beat_id, position: Number(r.position || 0) });
    });
    for(const [k, list] of map.entries()){
      map.set(k, list.sort((a,b)=>a.position-b.position).map(x=>x.beatId));
    }
    return map;
  }

  async function pullFromSupabase({force=false}={}){
    const st = appState();
    if(!st || !client()) { say('Supabase er ikke konfigurert.', 'warning'); return false; }
    // Pågår en henting allerede? Kjør en ny runde når den er ferdig i stedet
    // for å forkaste forespørselen (ellers kan innlogging ende med tom app).
    if(isPullingFromSupabase){ _pullAgain = true; return false; }

    // ⚠️ Pull er en HARD overskriving av lokal state (st.beats = ...). Har vi
    // ulagrede endringer — også fra en tidligere økt der fanen ble drept —
    // må de opp FØRST, ellers sletter skyens eldre versjon dem. Dette er den
    // andre halvdelen av "endringene mine forsvant".
    if((_pendingPush || _hasPendingFlag()) && !_pushingBeforePull){
      _pendingPush = true;
      if(canWrite()){
        _pushingBeforePull = true;
        console.warn('[Sync] Ulagrede endringer funnet — pusher før pull.');
        try{ await pushToSupabase(); }
        catch(e){ console.error('[Sync] Push før pull feilet:', e); }
        finally{ _pushingBeforePull = false; }
      }
      // Kom de fortsatt ikke opp (offline/blokkert)? Da nekter vi å hente —
      // bedre å stå på lokale data enn å få dem overskrevet.
      if(_pendingPush){
        console.warn('[Sync] Avbryter pull: ulagrede endringer ville blitt overskrevet.');
        say('Ulagrede endringer — henter ikke fra skyen før de er lagret.', 'warning');
        _updateSyncIndicator('error');
        return false;
      }
    }

    if(!window._mvCurrentUserId) window._mvCurrentUserId = sessionStorage.getItem('mv_user_id') || null;
    const uid = window._mvCurrentUserId;

    isPullingFromSupabase = true;
    say('Henter data fra Supabase...', 'info');
    try{
      // ── 1. Hent eget innhold ────────────────────────────────────
      const ownFilter = uid ? (q) => q.eq('owner_id', uid) : (q) => q;

      // Tidsfrist: henger ett kall, skal ikke hele synken stå fast for alltid
      const [ownBeats, ownAlbums, ownMixtapes, albumBeatRows, mixtapeBeatRows] = await withTimeout(Promise.all([
        ownFilter(client().from('beats').select('*')).then(r=>{ if(r.error) throw r.error; return r.data||[]; }),
        ownFilter(client().from('albums').select('*')).then(r=>{ if(r.error) throw r.error; return r.data||[]; }),
        ownFilter(client().from('mixtapes').select('*')).then(r=>{ if(r.error) throw r.error; return r.data||[]; }),
        selectAll('album_beats'),
        selectAll('mixtape_beats')
      ]), 25000, 'Supabase svarte ikke innen 25 sekunder');

      // ── 2. Hent delt innhold via content_access ─────────────────
      let sharedBeats = [], sharedAlbums = [], sharedMixtapes = [];
      if(uid){
        const { data: accessRows } = await client()
          .from('content_access')
          .select('content_type, content_id, role, owner_id')
          .eq('grantee_id', uid);

        if(accessRows?.length){
          const byType = { beat: [], album: [], mixtape: [] };
          accessRows.forEach(r => byType[r.content_type]?.push(r.content_id));

          const [sb, sa, sm] = await Promise.all([
            byType.beat.length
              ? client().from('beats').select('*').in('id', byType.beat).then(r=>r.data||[])
              : Promise.resolve([]),
            byType.album.length
              ? client().from('albums').select('*').in('id', byType.album).then(r=>r.data||[])
              : Promise.resolve([]),
            byType.mixtape.length
              ? client().from('mixtapes').select('*').in('id', byType.mixtape).then(r=>r.data||[])
              : Promise.resolve([])
          ]);

          // Tag shared items with access role
          const roleMap = {};
          accessRows.forEach(r => { roleMap[r.content_id] = r.role; });
          sharedBeats    = sb.map(r => ({...r, _shared: true, _sharedRole: roleMap[r.id]}));
          sharedAlbums   = sa.map(r => ({...r, _shared: true, _sharedRole: roleMap[r.id]}));
          sharedMixtapes = sm.map(r => ({...r, _shared: true, _sharedRole: roleMap[r.id]}));
        }
      }

      // ── 3. Merge eget + delt ─────────────────────────────────────
      const allBeats    = [...ownBeats,    ...sharedBeats];
      const allAlbums   = [...ownAlbums,   ...sharedAlbums];
      const allMixtapes = [...ownMixtapes, ...sharedMixtapes];

      const remoteIsEmpty = !allBeats.length && !allAlbums.length && !allMixtapes.length;
      const localHasData  = st.beats?.length || st.albums?.length || st.mixtapes?.length;

      if(remoteIsEmpty && localHasData && !force && !uid){
        say('Supabase er tom. Trykk «Migrer lokale data til Supabase».', 'warning');
        return false;
      }

      if(remoteIsEmpty && uid && localHasData){
        // Skyen er tom mens vi HAR lokale data. Det er nesten alltid en
        // mislykket første push — ikke en reelt tom profil. Slett aldri
        // lokalt i det tilfellet; last opp i stedet.
        console.warn('[Sync] Skyen er tom men lokalt har data — laster opp i stedet for å slette.');
        say('Skyen er tom, men du har lokale data — laster opp i stedet.', 'warning');
        isPullingFromSupabase = false;
        if(canWrite()) await pushToSupabase();
        return false;
      }

      if(remoteIsEmpty && uid){
        st.beats = []; st.albums = []; st.mixtapes = [];
        st.settings = st.settings || {}; st.demos = []; st.versions = [];
        const sk = `musicVault.v4.${uid}`;
        try { localStorage.setItem(sk, JSON.stringify(st)); } catch{}
        try { localStorage.setItem('musicVault.v4', JSON.stringify(st)); } catch{}
        if(typeof renderAll === 'function') renderAll();
        say('Tom profil — ingen innhold ennå.', 'info');
        return true;
      }

      const albumMap   = idsFromRelations(albumBeatRows,   'album_id');
      const mixtapeMap = idsFromRelations(mixtapeBeatRows, 'mixtape_id');

      st.beats    = allBeats.map(unpackBeat);
      st.albums   = allAlbums.map(r   => unpackAlbum(r,   albumMap.get(r.id)   || []));
      st.mixtapes = allMixtapes.map(r => unpackMixtape(r, mixtapeMap.get(r.id) || []));
      st.settings = st.settings || {};
      st.demos    = st.demos    || [];
      st.versions = st.versions || [];

      const sk = uid ? `musicVault.v4.${uid}` : 'musicVault.v4';
      try { localStorage.setItem(sk,              JSON.stringify(st)); } catch{}
      try { localStorage.setItem('musicVault.v4', JSON.stringify(st)); } catch{}

      if(typeof renderAll === 'function') renderAll();

      _hasPulledOk = true;   // nå vet vi hva skyen inneholder → sletting er trygt
      lastPullAt = Date.now();
      _resetBaseFrom(st);
      const sharedCount = sharedBeats.length + sharedAlbums.length + sharedMixtapes.length;
      say(`Synket: ${st.beats.length} låter, ${st.albums.length} ${st.albums.length === 1 ? 'album' : 'albumer'}, ${st.mixtapes.length} mixtapes${sharedCount ? ` (${sharedCount} delt med deg)` : ''}.`, 'success');
      return true;
    }catch(err){
      console.error('Supabase pull-feil:', err);
      say('Kunne ikke hente endringer fra skyen. Sjekk at du er på nett – vi prøver igjen av oss selv.', 'error');
      // Prøv én gang til litt senere hvis ingenting er hentet ennå
      if(!_hasPulledOk && _pullRetries++ < 3) _pullAgain = true;
      return false;
    }finally{
      isPullingFromSupabase = false;
      if(_pullAgain){ _pullAgain = false; setTimeout(()=>pullFromSupabase(), 1500); }
    }
  }

  async function syncRelations(table, parentKey, collections){
    const ids = (collections || []).map(c=>c.id).filter(Boolean);
    for(const id of ids){
      const del = await client().from(table).delete().eq(parentKey, id);
      if(del.error) throw del.error;
    }
    const rows = [];
    (collections || []).forEach(col => {
      uniq(col.beatIds || []).forEach((beatId, index) => rows.push({ [parentKey]: col.id, beat_id: beatId, position: index }));
    });
    if(rows.length){
      const ins = await client().from(table).insert(rows);
      if(ins.error) throw ins.error;
    }
  }

  // «Siste endring vinner» (mønster fra Koel, lastWriteWins.ts, MIT):
  // pusher kjører ALDRI samtidig. Kommer det nye kall mens én pågår, kjøres
  // nøyaktig én ny runde etterpå med den nyeste tilstanden. Før kunne en eldre
  // push (med eldre snapshot) kjøre deleteMissingRows ETTER en nyere push og
  // slette en låt som nettopp var lagt til.
  let _pushRunning = null, _pushAgain = false, _pushManual = false;
  function pushToSupabase({manual=false}={}){
    if(manual) _pushManual = true;
    _pushAgain = true;
    if(!_pushRunning){
      _pushRunning = (async()=>{
        let ok = false;
        try{
          while(_pushAgain){
            _pushAgain = false;
            const m = _pushManual; _pushManual = false;
            ok = await _pushOnce({manual:m});
          }
        } finally { _pushRunning = null; }
        return ok;
      })();
    }
    return _pushRunning;
  }

  async function _pushOnce({manual=false}={}){
    const st = appState();
    if(!st || !client()) { say('Supabase er ikke konfigurert.', 'warning'); return false; }
    // Samme predikat som schedulePush()/heartbeat bruker. Før sjekket denne
    // window.isAdminMode direkte mens de andre brukte canWrite() — de
    // planla altså pusher som denne stille nektet å utføre.
    if(!canWrite()){
      _updateSyncIndicator('blocked');
      console.warn('[Sync] Push blokkert — mangler skrivetilgang.');
      if(manual) say('Du må være innlogget som admin for å skrive til Supabase.', 'warning');
      return false;
    }
    if(isPullingFromSupabase) return false;

    _updateSyncIndicator('saving');
    say('Lagrer til Supabase...', 'info');
    try{
      const items = _localItems(st);
      const base = _loadBase();

      if (!base){
        // Første push etter oppdateringen (ingen grunnlinje ennå): én full
        // opplasting som før, deretter gjelder endringsbasert synk.
        const beats = items.filter(x => x.table === 'beats').map(x => x.row);
        const albums = items.filter(x => x.table === 'albums').map(x => x.row);
        const mixtapes = items.filter(x => x.table === 'mixtapes').map(x => x.row);
        if(beats.length){ const r = await client().from('beats').upsert(beats, { onConflict:'id' }); if(r.error) throw r.error; }
        if(albums.length){ const r = await client().from('albums').upsert(albums, { onConflict:'id' }); if(r.error) throw r.error; }
        if(mixtapes.length){ const r = await client().from('mixtapes').upsert(mixtapes, { onConflict:'id' }); if(r.error) throw r.error; }
        await syncRelations('album_beats', 'album_id', items.filter(x => x.table === 'albums').map(x => x.col));
        await syncRelations('mixtape_beats', 'mixtape_id', items.filter(x => x.table === 'mixtapes').map(x => x.col));
        _resetBaseFrom(st);
      } else {
        const changed = items.filter(x => base.get(x.k) !== x.sig);
        const localKeys = new Set(items.map(x => x.k));
        // Slettet lokalt = var med ved forrige synk, finnes ikke nå.
        const removed = [...base.keys()].filter(k => !localKeys.has(k));
        const tableOf = { b: 'beats', a: 'albums', m: 'mixtapes' };
        for (const k of removed){
          const [t, id] = [k.slice(0, 1), k.slice(2)];
          const del = await client().from(tableOf[t]).delete().eq('id', id);
          if (del.error) throw del.error;
          base.delete(k);
        }
        for (const table of ['beats', 'albums', 'mixtapes']){
          const rows = changed.filter(x => x.table === table).map(x => x.row);
          if (rows.length){ const r = await client().from(table).upsert(rows, { onConflict:'id' }); if (r.error) throw r.error; }
        }
        // Sporlister: bare for album/mixtapes som faktisk er endret.
        const chAlbums = changed.filter(x => x.table === 'albums').map(x => x.col);
        const chMixtapes = changed.filter(x => x.table === 'mixtapes').map(x => x.col);
        if (chAlbums.length) await syncRelations('album_beats', 'album_id', chAlbums);
        if (chMixtapes.length) await syncRelations('mixtape_beats', 'mixtape_id', chMixtapes);
        changed.forEach(x => base.set(x.k, x.sig));
        _saveBase();
        if (changed.length || removed.length) console.info('[Sync] Lastet opp', changed.length, 'endret,', removed.length, 'slettet.');
      }

      lastPushAt = Date.now();
      _setPending(false);
      _pushFailCount = 0;
      say(`Lagret ${new Date(lastPushAt).toLocaleTimeString(window.mvI18n&&mvI18n.lang==='en'?'en-GB':'nb-NO',{hour:'2-digit',minute:'2-digit'})}.`, 'success');
      _updateSyncIndicator('saved');
      if(manual) toast('\u2713 Lokale data migrert til Supabase');
      return true;
    }catch(err){
      console.error('Supabase push-feil:', err);
      _pushFailCount++;
      _setPending(true); // still dirty — needs retry
      const hint = /metadata/i.test(err.message || '')
        ? ' Mangler metadata-kolonne.'
        : '';
      say(`Kunne ikke lagre i skyen (forsøk ${_pushFailCount}). Endringene er trygge på denne enheten og lagres når du er på nett igjen.${hint}`, 'error');
      _updateSyncIndicator('error');
      return false;
    }
  }

  function schedulePush(){
    _setPending(true);
    _updateSyncIndicator('pending');
    if(isPullingFromSupabase || !canWrite()) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(()=>pushToSupabase(), 900);
  }

  function installSyncPanel(){
    if(document.getElementById('supabaseDataSyncPanel')) return;
    const parent = document.getElementById('supabaseAdminPanel') || document.querySelector('#integrationsTab .content-panel') || document.body;
    parent.insertAdjacentHTML('afterend', `
      <div id="supabaseDataSyncPanel" class="settings-card supabase-sync-card">
        <h2><span class="ic ic-cloud" aria-hidden="true"></span> Synk med skyen</h2>
        <div class="sync-actions">
          <button class="ghost-btn" id="pullSupabaseBtn">↓ Hent fra skyen</button>
          <button class="ghost-btn" id="pushSupabaseBtn">↑ Send endringer til skyen</button>
        </div>
        <p id="supabaseSyncStatus" class="hint sync-status">Ikke synket ennå.</p>
      </div>
    `);
    if(!document.getElementById('supabaseDataSyncStyle')){
      const style = document.createElement('style');
      style.id = 'supabaseDataSyncStyle';
      style.textContent = `
        .supabase-sync-card{margin-bottom:14px;border:1px solid rgb(var(--muted-rgb) / .18)!important;background:rgb(var(--muted-rgb) / .055)!important}
        .sync-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
        .sync-status{min-height:18px;margin-top:10px}
        .sync-status[data-type="success"]{color:var(--ok)}.sync-status[data-type="warning"]{color:var(--accent2)}.sync-status[data-type="error"]{color:var(--danger)}
      `;
      document.head.appendChild(style);
    }
    document.getElementById('pullSupabaseBtn')?.addEventListener('click',()=>pullFromSupabase({force:false}));
    document.getElementById('pushSupabaseBtn')?.addEventListener('click',()=>pushToSupabase({manual:true}));
  }

  // ── Sync indicator ────────────────────────────────────────────────────────
  // Prikken skal fortelle SANNHETEN. Før lyste den grønt også når pushen
  // stille ble nektet, fordi den bare ble oppdatert inne i push-funksjonen.
  const SYNC_STATES = {
    saved:   { color:'#a6be8b', text:()=>'Lagret i skyen ' + new Date(lastPushAt||Date.now()).toLocaleTimeString(window.mvI18n&&mvI18n.lang==='en'?'en-GB':'nb-NO',{hour:'2-digit',minute:'2-digit'}) },
    saving:  { color:'#bfb2a6', text:()=>'Lagrer…' },
    pending: { color:'#f0a579', text:()=>'Ulagrede endringer — lagrer straks' },
    blocked: { color:'#ffaaa3', text:()=>'IKKE lagret i skyen — mangler skrivetilgang. Klikk for å prøve igjen.' },
    error:   { color:'#ffaaa3', text:()=>'Lagring feilet — klikk for å prøve igjen' },
  };
  let _syncState = 'saved';
  function _updateSyncIndicator(stateOrOk) {
    // Bakoverkompatibelt: gamle kall sendte true/false.
    const state = stateOrOk === true ? 'saved' : stateOrOk === false ? 'error' : stateOrOk;
    _syncState = state;
    const el = document.getElementById('mvSyncDot');
    if (!el) return;
    const s = SYNC_STATES[state] || SYNC_STATES.saved;
    el.style.background = s.color;
    el.title = s.text();
    el.style.cursor = (state === 'error' || state === 'blocked') ? 'pointer' : 'help';
  }

  // ── Periodic heartbeat: push every 20s if dirty ──────────────────────────
  let _staleWarned = false;
  function _startHeartbeat() {
    if (_intervalId) return;
    _intervalId = setInterval(async () => {
      if (!_pendingPush) { if(_syncState === 'pending') _updateSyncIndicator('saved'); return; }

      // Har noe stått ulagret i over ett minutt, skal brukeren FÅ VITE DET.
      if (_pendingSince && Date.now() - _pendingSince > 60000) {
        _updateSyncIndicator(canWrite() ? 'error' : 'blocked');
        if (!_staleWarned) {
          _staleWarned = true;
          console.error('[Sync] Endringer har stått ulagret i over 60 s.');
          toast('Endringer er ikke lagret i skyen — sjekk nett/innlogging');
        }
      }
      if (isPullingFromSupabase || !canWrite()) return;
      // Exponential backoff on repeated failure (max 5 min)
      if (_pushFailCount > 0) {
        const backoffMs = Math.min(_pushFailCount * 30000, 300000);
        if (Date.now() - lastPushAt < backoffMs) return;
      }
      const ok = await pushToSupabase();
      if (ok) _staleWarned = false;
    }, 20000);
  }

  // ── Push when tab becomes hidden (user switches away) ────────────────────
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && _pendingPush && canWrite()) {
      clearTimeout(pushTimer);
      pushToSupabase();
      return;
    }
    // Tilbake til fanen: hent ferske data, så fanen ikke blir stående gammel
    // mens det er jobbet andre steder. Ikke hvis noe er ulagret eller brukeren
    // står i et tekstfelt (pull tegner alt på nytt).
    if (!document.hidden && !_pendingPush && _hasPulledOk && Date.now() - lastPullAt > 30000) {
      const a = document.activeElement;
      const editing = a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
      if (!editing && !isPullingFromSupabase) pullFromSupabase();
    }
  });

  // ── Push når siden legges bort ────────────────────────────────────────────
  // iOS Safari fyrer IKKE beforeunload pålitelig — 'pagehide' er det som
  // faktisk kommer når du bytter app eller lukker fanen på telefon. Pushen er
  // async og rekker ofte ikke å fullføre; derfor er det varige dirty-flagget
  // (PENDING_KEY) den egentlige garantien — det overlever at fanen drepes og
  // pushes ved neste oppstart, før pull får overskrive noe.
  window.addEventListener('pagehide', () => {
    if (_pendingPush && canWrite()) { clearTimeout(pushTimer); pushToSupabase(); }
  });
  window.addEventListener('beforeunload', () => {
    if (_pendingPush && canWrite()) pushToSupabase();
  });

  // ── Push when network comes back online ───────────────────────────────────
  window.addEventListener('online', () => {
    if (_pendingPush && canWrite()) {
      setTimeout(() => pushToSupabase(), 1000);
    }
  });

  // ── Inject sync dot into topbar ───────────────────────────────────────────
  function _injectSyncDot() {
    if (document.getElementById('mvSyncDot')) return;
    // Find topbar gear button or notification bell as anchor
    const anchor = document.getElementById('mvGearBtn') || document.getElementById('mvNotifBell') || document.querySelector('.topbar-right, .top-bar, header');
    if (!anchor) return;
    const dot = document.createElement('span');
    dot.id = 'mvSyncDot';
    dot.title = 'Supabase sync';
    dot.style.cssText = 'width:8px;height:8px;border-radius:50%;background:var(--ok);display:inline-block;margin-left:6px;flex-shrink:0;transition:background .3s;cursor:help';
    dot.addEventListener('click', () => {
      if (_syncState === 'error' || _syncState === 'blocked') { _staleWarned = false; pushToSupabase({manual:true}); }
    });
    anchor.after(dot);
    _updateSyncIndicator(_pendingPush ? 'pending' : 'saved');
  }
  setTimeout(_injectSyncDot, 1500);
  setTimeout(_startHeartbeat, 2000);

  // ── Overstyr saveState ────────────────────────────────────────────────────
  const originalSaveState = saveState;
  saveState = function(){
    originalSaveState();
    schedulePush();
  };

  // Etter admin-sjekk: oppdater sync-panelet og aktiver push når admin er innlogget.
  if(typeof updateAdminUi === 'function'){
    const originalUpdateAdminUi = updateAdminUi;
    updateAdminUi = async function(){
      await originalUpdateAdminUi();
      installSyncPanel();
      const btn = document.getElementById('pushSupabaseBtn');
      if(btn) btn.disabled = !window.isAdminMode;
    };
    window.updateAdminUi = updateAdminUi;
  }

  window.mvSupabaseSync = {
    pull: pullFromSupabase,
    push: pushToSupabase,
    // Diagnose (endrer ingenting): hva neste push ville lastet opp / slettet.
    diff: () => { const st = appState(); const base = _loadBase(); if (!st) return null;
      const items = _localItems(st);
      if (!base) return { baseline: false, changed: items.length, removed: 0 };
      const keys = new Set(items.map(x => x.k));
      return { baseline: true, changed: items.filter(x => base.get(x.k) !== x.sig).map(x => x.k),
               removed: [...base.keys()].filter(k => !keys.has(k)) }; },
    schedulePush,
    isReady: () => !!client()
  };

  // Expose directly so db.js and r2-storage.js can call it
  window.pushToSupabase = pushToSupabase;
  window.pullFromSupabase = pullFromSupabase;

  installSyncPanel();
  // Lå det ulagrede endringer igjen fra forrige økt (fanen ble drept før
  // pushen rakk å kjøre)? pullFromSupabase() oppdager flagget selv og pusher
  // dem opp før den henter — se vakten øverst i den funksjonen.
  if(_hasPendingFlag()){
    _pendingPush = true;
    _pendingSince = Date.now();
    console.warn('[Sync] Ulagrede endringer fra forrige økt funnet.');
  }
  setTimeout(()=>pullFromSupabase(), 800);
})();
