/* HB STUDIO ver11 · BANCADA CRIATIVA STANDALONE */
window.HB = window.HB || { version: 'ver11', modular: true };
const el = id => document.getElementById(id);

window.setMsg = function(m) {
  if (el('stMsg')) el('stMsg').textContent = m;
  const mobTxt = document.querySelector('#pfMobileReservedMsg .pf-mob-msg-txt');
  if (mobTxt && m) mobTxt.textContent = m;
};
function setMsg(m) { window.setMsg(m); }
function pad2(n) { return String(n).padStart(2, '0'); }
function makeFileName(ext) {
  const dt = new Date();
  return `HB_${dt.getFullYear()}${pad2(dt.getMonth()+1)}${pad2(dt.getDate())}_${pad2(dt.getHours())}${pad2(dt.getMinutes())}${pad2(dt.getSeconds())}.${ext}`;
}


  const cv = el('cv'), ctx = cv.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const GD = { '9:16': [360, 640], '1:1': [480, 480], '16:9': [640, 360] };
  const app = {
    fmt: '9:16', img: null, vid: null, logo: null,
    playing: false, recording: false, raf: null, t0: 0,
    hist: [], apiKey: '', outUrl: null,
    isPrivate: true, presets: [],
    sideL: true, sideR: true, aiFxRecipe: null,
    rawAiImgUrl: '', ttsAudioUrl: '', ttsAudioEl: null,
    defaultBrand: {
      skin: 'tactical',
      bannerSrc: './midias/banner_bruto.png',
      bannerPos: '44% 25.8%',
      logoSrc: './midias/logo_hb.png',
      defaultPresetId: ''
    }
  };


  const DB = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise(res => {
        const tm = setTimeout(() => res(null), 400);
        try {
          const q = indexedDB.open('hbstudio_master', 1);
          q.onupgradeneeded = () => q.result.createObjectStore('assets');
          q.onsuccess = () => { clearTimeout(tm); this.db = q.result; res(this.db); };
          q.onerror = () => { clearTimeout(tm); res(null); };
        } catch (e) { clearTimeout(tm); res(null); }
      });
    },
    async get(k) {
      try {
        const ls = localStorage.getItem('hb_ls_' + k);
        if (ls !== null) return ls;
      } catch (e) {}
      const d = await this.open(); if (!d) return null;
      return new Promise(r => {
        try {
          const q = d.transaction('assets').objectStore('assets').get(k);
          q.onsuccess = () => r(q.result || null);
          q.onerror = () => r(null);
        } catch (e) { r(null); }
      });
    },
    async set(k, v) {
      try {
        if (v === null) localStorage.removeItem('hb_ls_' + k);
        else if (typeof v === 'string' && v.length < 350000) localStorage.setItem('hb_ls_' + k, v);
      } catch (e) {}
      const d = await this.open(); if (!d) return;
      try {
        if (v === null) d.transaction('assets', 'readwrite').objectStore('assets').delete(k);
        else d.transaction('assets', 'readwrite').objectStore('assets').put(v, k);
      } catch (e) {}
    }
  };


  
const LocalBlobDB = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise(res => {
        try {
          const req = indexedDB.open('hbstudio_user_blobs', 1);
          req.onupgradeneeded = () => req.result.createObjectStore('blobs');
          req.onsuccess = () => { this.db = req.result; res(this.db); };
          req.onerror = () => res(null);
        } catch (e) { res(null); }
      });
    },
    async putBlob(blobKey, fileObj) {
      const db = await this.open();
      if (!db) return false;
      return new Promise(res => {
        try {
          const tx = db.transaction('blobs', 'readwrite');
          tx.objectStore('blobs').put(fileObj, blobKey);
          tx.oncomplete = () => res(true);
          tx.onerror = () => res(false);
        } catch (e) { res(false); }
      });
    },
    async getBlobUrl(blobKey) {
      if (blobUrlCache[blobKey]) return blobUrlCache[blobKey];
      const db = await this.open();
      if (!db) return '';
      return new Promise(res => {
        try {
          const req = db.transaction('blobs').objectStore('blobs').get(blobKey);
          req.onsuccess = () => {
            if (req.result) {
              const u = URL.createObjectURL(req.result);
              blobUrlCache[blobKey] = u;
              res(u);
            } else res('');
          };
          req.onerror = () => res('');
        } catch (e) { res(''); }
      });
    }
  };
function extractYoutubeId(u) {
    const s = String(u || '').trim();
    const m = s.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
    return m ? m[1] : '';
  }

  function extractYoutubePlaylistId(u) {
    const m = String(u || '').trim().match(/[?&]list=([a-zA-Z0-9_-]{10,})/i);
    return m ? m[1] : '';
  }

  function extractVimeoId(u) {
    const m = String(u || '').trim().match(/(?:vimeo\.com\/|player\.vimeo\.com\/video\/)(\d{6,12})/i);
    return m ? m[1] : '';
  }

  function extractDailymotionId(u) {
    const m = String(u || '').trim().match(/(?:dailymotion\.com\/(?:video|embed\/video)\/|dai\.ly\/)([a-zA-Z0-9]+)/i);
    return m ? m[1] : '';
  }

  function extractLoomId(u) {
    const m = String(u || '').trim().match(/loom\.com\/(?:share|embed)\/([a-f0-9]{20,40})/i);
    return m ? m[1] : '';
  }

  function extractStreamableId(u) {
    const m = String(u || '').trim().match(/streamable\.com\/(?:e\/)?([a-zA-Z0-9]{4,12})/i);
    return m ? m[1] : '';
  }

  function extractTwitchEmbed(u) {
    const s = String(u || '').trim();
    const host = (window.location && window.location.hostname) || 'localhost';
    let m = s.match(/twitch\.tv\/videos\/(\d+)/i);
    if (m) return `https://player.twitch.tv/?video=${m[1]}&parent=${encodeURIComponent(host)}&autoplay=false`;
    m = s.match(/clips\.twitch\.tv\/([a-zA-Z0-9_-]+)/i) || s.match(/twitch\.tv\/[^/]+\/clip\/([a-zA-Z0-9_-]+)/i);
    if (m) return `https://clips.twitch.tv/embed?clip=${m[1]}&parent=${encodeURIComponent(host)}`;
    m = s.match(/twitch\.tv\/([a-zA-Z0-9_]{3,30})(?:\/?(?:\?.*)?)$/i);
    if (m && !['directory', 'downloads', 'jobs', 'turbo', 'p'].includes(m[1].toLowerCase())) {
      return `https://player.twitch.tv/?channel=${m[1]}&parent=${encodeURIComponent(host)}&muted=true`;
    }
    return '';
  }

  function extractSpotifyEmbed(u) {
    const m = String(u || '').trim().match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/i);
    if (!m) return '';
    return `https://open.spotify.com/embed/${m[1].toLowerCase()}/${m[2]}?utm_source=generator&theme=0`;
  }

  function extractDeezerEmbed(u) {
    const m = String(u || '').trim().match(/deezer\.com\/(?:[a-z]{2}\/)?(track|album|playlist|episode|podcast)\/(\d+)/i);
    if (!m) return '';
    return `https://widget.deezer.com/widget/dark/${m[1].toLowerCase()}/${m[2]}`;
  }

  function extractDriveFolderId(u) {
    const m = String(u || '').trim().match(/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]{12,})/i);
    return m ? m[1] : '';
  }

  function extractUrlDomain(u) {
    try {
      const parsed = new URL(String(u || '').trim());
      return parsed.hostname.replace(/^www\./i, '');
    } catch (e) {
      return '';
    }
  }

  function isDomainInList(domain, list) {
    const d = String(domain || '').toLowerCase();
    if (!d) return false;
    return list.some(b => d === b || d.endsWith('.' + b));
  }

  function isDomainKnownFrameBlocked(domain) {
    const d = String(domain || '').toLowerCase();
    if (!d) return false;
    if (d === 'youtube.com' || d === 'youtu.be' || d === 'drive.google.com' || d === 'docs.google.com') return false;
    return isDomainInList(d, STRICT_XFRAME_DOMAINS) || isDomainInList(d, NEWS_EDITORIAL_DOMAINS);
  }

  function extractDriveId(u) {
    u = String(u || '').trim();
    if (!/drive\.google\.com|docs\.google\.com/i.test(u)) return '';
    if (/\/folders\//i.test(u)) return '';
    let m = u.match(/\/(?:file|videos|images|document|presentation|spreadsheets|forms)\/d\/(?:e\/)?([a-zA-Z0-9_-]{15,})/i);
    if (m) return m[1];
    m = u.match(/[?&]id=([a-zA-Z0-9_-]{15,})/i);
    if (m) return m[1];
    return '';
  }

  function resolveAvatarUrl(rawUrl) {
    const u = String(rawUrl || '').trim();
    if (!u) return '';
    const gid = extractDriveId(u);
    if (gid) return `https://drive.google.com/thumbnail?id=${gid}&sz=w400`;
    return u;
  }

  function isUrlVideoLike(u, explicitKind) {
    if (explicitKind === 'video' || explicitKind === 'hls') return true;
    const s = String(u || '').trim();
    return /\.(mp4|webm|ogg|mov|mkv|avi|m4v|ogv|m3u8)($|\?)/i.test(s)
      || s.includes('_vid_')
      || /\/videos\/d\//i.test(s)
      || !!extractYoutubeId(s)
      || !!extractVimeoId(s)
      || !!extractDailymotionId(s)
      || !!extractLoomId(s)
      || !!extractStreamableId(s)
      || !!extractTwitchEmbed(s);
  }

  function isUrlImageLike(u, explicitKind) {
    if (explicitKind === 'image') return true;
    const s = String(u || '').trim();
    return /^data:image\//i.test(s)
      || /\.(jpg|jpeg|jfif|png|webp|gif|avif|svg|bmp)($|\?)/i.test(s)
      || /\/images\/d\//i.test(s)
      || /(?:googleusercontent\.com|encrypted-tbn\d*\.gstatic\.com|imgur\.com|unsplash\.com|pexels\.com|postimg\.cc|ibb\.co)/i.test(s);
  }

  function isUrlAudioLike(u, explicitKind) {
    if (explicitKind === 'audio' || explicitKind === 'audio_embed') return true;
    const s = String(u || '').trim();
    return /\.(mp3|wav|m4a|aac|opus|flac)($|\?)/i.test(s)
      || s.includes('_aud_')
      || !!extractSpotifyEmbed(s)
      || !!extractDeezerEmbed(s)
      || /soundcloud\.com\//i.test(s);
  }

  function isUrlPdfLike(u, explicitKind) {
    if (explicitKind === 'pdf') return true;
    return /\.pdf($|\?|#)/i.test(String(u || '').trim()) || String(u || '').includes('_pdf_');
  }

  function isUrlOfficeDocLike(u, explicitKind) {
    if (explicitKind === 'office') return true;
    return /\.(docx?|pptx?|xlsx?|odt|ods|odp)($|\?|#)/i.test(String(u || '').trim());
  }

  function isUrlEbookLike(u, explicitKind) {
    if (explicitKind === 'ebook') return true;
    return /\.(epub|mobi|azw3)($|\?|#)/i.test(String(u || '').trim()) || String(u || '').includes('_book_');
  }

  function isUrlTextDocLike(u, explicitKind) {
    if (explicitKind === 'textdoc') return true;
    return /\.(md|markdown|txt|csv|json)($|\?|#)/i.test(String(u || '').trim()) || String(u || '').includes('_doc_');
  }

  
/* =====================================================================
 * HB STUDIO + BruteMan_Tv SOCIAL · MÓDULO 3: BANCADA IA (hb_bancada.js)
 * Responsabilidade: Canvas HD, 20 Presets, FX, Áudio/TTS, NanoBanana
 *   Free + Img2Img + Fallback, Chefe IA, Ponte Flow, Export & Drive Save.
 * ===================================================================== */


  window.toggleSide = function(side) {
    const m = document.querySelector('main');
    if (side === 'L') {
      app.sideL = !app.sideL;
      el('colMidia').classList.toggle('col-collapsed', !app.sideL);
      el('btnDockL').classList.toggle('off', !app.sideL);
      el('btnDockL').textContent = app.sideL ? '⟨ Mídia' : '⟩ Mídia';
      m.classList.toggle('hide-L', !app.sideL);
    } else {
      app.sideR = !app.sideR;
      el('colShare').classList.toggle('col-collapsed', !app.sideR);
      el('btnDockR').classList.toggle('off', !app.sideR);
      el('btnDockR').textContent = app.sideR ? 'Texto ⟩' : 'Texto ⟨';
      m.classList.toggle('hide-R', !app.sideR);
    }
  };

  document.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.key === '[') window.toggleSide('L');
    if (e.key === ']') window.toggleSide('R');
  });

  window.clearAiFxRecipe = function() { app.aiFxRecipe = null; };
  window.clearFxAll = function() {
    el('fxPrompt').value = '';
    app.aiFxRecipe = null;
    window.upd();
    setMsg('✨ Efeitos livres limpos.');
  };


  el('vidDur').addEventListener('input', function() {
    el('vDur').textContent = this.value + 's';
    el('vBtnDur').textContent = this.value;
  });

  window.addFxWord = function(w) {
    const inp = el('fxPrompt');
    inp.value = inp.value.trim() ? (inp.value.trim() + ', ' + w) : w;
    window.upd();
    if (!app.playing) window.togglePlay();
  };


  window.togglePrivateMode = async function() {
    if (!app.isPrivate) {
      const pass = prompt('🔒 Modo Particular Bruto — Digite sua palavra-passe local:');
      if (!pass || pass.trim().length < 3) return setMsg('Acesso particular cancelado.');
      app.isPrivate = true;
      el('btnLockMode').textContent = '🔒';
      el('modeFlag').textContent = 'PARTICULAR (ARQUIVADO NO PC)';
      await loadStoredAssets();
      setMsg('🔒 Modo Particular ativo! Banner, Logo e Chave carregados do seu PC.');
    } else {
      app.isPrivate = false;
      el('btnLockMode').textContent = '🔓';
      el('modeFlag').textContent = 'PÚBLICO (EFÊMERO)';
      el('bannerImg').style.display = 'none';
      el('bannerLogoWrap').style.display = 'none';
      app.logo = null; app.apiKey = ''; el('geminiKey').value = '';
      window.upd();
      setMsg('🔓 Modo Público ativo (dados temporários que morrem ao fechar a aba).');
    }
  };

  const DEFAULT_PRESETS = [
    {
        "id": "smartbox_live",
        "name": "1. 🔥 Smartbox Ao Vivo (Raiz)",
        "skin": "",
        "fmt": "9:16",
        "filter": "contrast(1.22) saturate(1.25)",
        "fxMode": "smartbox",
        "fxPrompt": "brasas laranja subindo",
        "logoPos": "tr",
        "logoSize": "16",
        "logoFx": "banner_hud",
        "logoBright": "140",
        "logoColor": "#ff9d3b",
        "txtFont": "Barlow Condensed",
        "txtColor": "#ffffff",
        "txtSize": "34",
        "txtAnim": "pulse",
        "txtBadge": "● AO VIVO • SMARTBOX"
    },
    {
        "id": "jarvis_laser_rosa",
        "name": "2. ⚡ Visor J.A.R.V.I.S. + Laser Rosa",
        "skin": "tactical",
        "fmt": "16:9",
        "filter": "none",
        "fxMode": "holo",
        "fxPrompt": "raio laser rosa corta a tela",
        "logoPos": "tr",
        "logoSize": "18",
        "logoFx": "orbital",
        "logoBright": "145",
        "logoColor": "#00f0ff",
        "txtFont": "Barlow Condensed",
        "txtColor": "#ffffff",
        "txtSize": "34",
        "txtAnim": "typewriter",
        "txtBadge": "● TRANSMISSÃO TÁTICA"
    },
    {
        "id": "starwars_azul",
        "name": "3. 🛸 Holograma Star Wars Azul",
        "skin": "cyber",
        "fmt": "16:9",
        "filter": "none",
        "fxMode": "starwars",
        "fxPrompt": "pulso radar azul",
        "logoPos": "tr",
        "logoSize": "16",
        "logoFx": "holo_scan",
        "logoBright": "140",
        "logoColor": "#2fa8ff",
        "txtFont": "Bebas Neue",
        "txtColor": "#dff9ff",
        "txtSize": "36",
        "txtAnim": "glitch",
        "txtBadge": "● SINAL INTERCEPTADO"
    },
    {
        "id": "drone_sniper",
        "name": "4. 🎯 Mira Drone / Recon Noturno",
        "skin": "tactical",
        "fmt": "16:9",
        "filter": "grayscale(1) contrast(1.5) sepia(1) hue-rotate(75deg) saturate(3.2)",
        "fxMode": "sniper_drone",
        "fxPrompt": "pulso radar verde, relampago",
        "logoPos": "tl",
        "logoSize": "15",
        "logoFx": "orbital",
        "logoBright": "150",
        "logoColor": "#19e06b",
        "txtFont": "JetBrains Mono",
        "txtColor": "#19e06b",
        "txtSize": "26",
        "txtAnim": "typewriter",
        "txtBadge": "● RECON SATÉLITE • 24/7"
    },
    {
        "id": "cyberpunk_portal",
        "name": "5. 🌆 Portal Cyberpunk 2077",
        "skin": "cyber",
        "fmt": "9:16",
        "filter": "contrast(1.25) hue-rotate(185deg) saturate(1.4)",
        "fxMode": "cyber_portal",
        "fxPrompt": "raio laser rosa corta a tela, chuva",
        "logoPos": "tr",
        "logoSize": "17",
        "logoFx": "plasma_dual",
        "logoBright": "155",
        "logoColor": "#ff2a85",
        "txtFont": "Oswald",
        "txtColor": "#00f0ff",
        "txtSize": "36",
        "txtAnim": "slide",
        "txtBadge": "⚡ NIGHT CITY • BRUTE_MAN"
    },
    {
        "id": "vhs_pirata",
        "name": "6. 📼 Sinal VHS / TV Pirata",
        "skin": "",
        "fmt": "1:1",
        "filter": "contrast(1.3) saturate(1.2)",
        "fxMode": "vhs_pirate",
        "fxPrompt": "glitch rapido, relampago roxo",
        "logoPos": "br",
        "logoSize": "16",
        "logoFx": "holo_scan",
        "logoBright": "135",
        "logoColor": "#ff9d3b",
        "txtFont": "Bebas Neue",
        "txtColor": "#ffffff",
        "txtSize": "38",
        "txtAnim": "glitch",
        "txtBadge": "● SINAL PIRATA • REC"
    },
    {
        "id": "shopee_oferta_ouro",
        "name": "7. 🛍️ Shopee Oferta Relâmpago",
        "skin": "luxury",
        "fmt": "9:16",
        "filter": "contrast(1.28) saturate(1.45) sepia(0.22)",
        "fxMode": "smartbox",
        "fxPrompt": "brasas laranja subindo, holofote ouro",
        "logoPos": "tr",
        "logoSize": "18",
        "logoFx": "plasma_dual",
        "logoBright": "150",
        "logoColor": "#ff9d3b",
        "txtFont": "Montserrat",
        "txtColor": "#ffd88e",
        "txtSize": "34",
        "txtAnim": "pulse",
        "txtBadge": "🔥 OFERTA RELÂMPAGO"
    },
    {
        "id": "noir_espionagem",
        "name": "8. 🕵️ Noir Espionagem (Cinema)",
        "skin": "tactical",
        "fmt": "16:9",
        "filter": "contrast(1.42) saturate(0.45) brightness(0.95) hue-rotate(195deg)",
        "fxMode": "tactical_hud",
        "fxPrompt": "chuva, holofote azul",
        "logoPos": "tl",
        "logoSize": "15",
        "logoFx": "corners",
        "logoBright": "130",
        "logoColor": "#00f0ff",
        "txtFont": "Playfair Display",
        "txtColor": "#e6f3ff",
        "txtSize": "32",
        "txtAnim": "slide",
        "txtBadge": "● ARQUIVO CONFIDENCIAL"
    },
    {
        "id": "matrix_hacker",
        "name": "9. 🟢 Código Matrix / Terminal",
        "skin": "matrix",
        "fmt": "1:1",
        "filter": "contrast(1.32) saturate(1.2)",
        "fxMode": "matrix",
        "fxPrompt": "pulso radar verde, glitch rapido",
        "logoPos": "tr",
        "logoSize": "16",
        "logoFx": "orbital",
        "logoBright": "150",
        "logoColor": "#19e06b",
        "txtFont": "JetBrains Mono",
        "txtColor": "#19e06b",
        "txtSize": "28",
        "txtAnim": "typewriter",
        "txtBadge": "● SYSTEM OVERRIDE"
    },
    {
        "id": "blues_raiz_35mm",
        "name": "10. 🎸 Blues Raiz & Som Pesado",
        "skin": "luxury",
        "fmt": "9:16",
        "filter": "sepia(0.35) contrast(1.18)",
        "fxMode": "shine",
        "fxPrompt": "equalizador som laranja, poeira ouro",
        "logoPos": "br",
        "logoSize": "17",
        "logoFx": "banner_hud",
        "logoBright": "140",
        "logoColor": "#e8c782",
        "txtFont": "Oswald",
        "txtColor": "#f5f2eb",
        "txtSize": "36",
        "txtAnim": "pulse",
        "txtBadge": "🔊 SOM RAIZ • 35MM"
    },
{
    "id": "akira_netrunner",
    "name": "11. 🕶️ Akira Netrunner (Invasão Neural)",
    "skin": "cyber",
    "fmt": "9:16",
    "filter": "contrast(1.26) saturate(1.35)",
    "fxMode": "holo",
    "fxPrompt": "raio laser rosa corta a tela, glitch rapido, varredura",
    "logoPos": "tr",
    "logoSize": "16",
    "logoFx": "orbital",
    "logoBright": "150",
    "logoColor": "#ff2a85",
    "txtFont": "JetBrains Mono",
    "txtColor": "#00f0ff",
    "txtSize": "28",
    "txtAnim": "typewriter",
    "txtBadge": "● NEURAL LINK // AKIRA"
},
{
    "id": "zeroday_exploit",
    "name": "12. ☠️ Zero-Day Exploit (Terminal Vermelho)",
    "skin": "tactical",
    "fmt": "16:9",
    "filter": "contrast(1.35) saturate(1.3)",
    "fxMode": "tactical_hud",
    "fxPrompt": "glitch rapido, relampago vermelho, varredura",
    "logoPos": "tl",
    "logoSize": "15",
    "logoFx": "corners",
    "logoBright": "145",
    "logoColor": "#ff3b30",
    "txtFont": "JetBrains Mono",
    "txtColor": "#ff3b30",
    "txtSize": "28",
    "txtAnim": "glitch",
    "txtBadge": "⚠️ ROOT ACCESS // 0-DAY"
},
{
    "id": "bunker_comando",
    "name": "13. 🧬 Bunker Subterrâneo (Ciano & Âmbar)",
    "skin": "tactical",
    "fmt": "16:9",
    "filter": "contrast(1.22) saturate(1.2)",
    "fxMode": "smartbox",
    "fxPrompt": "pulso radar azul, brasas laranja subindo",
    "logoPos": "tr",
    "logoSize": "17",
    "logoFx": "plasma_dual",
    "logoBright": "145",
    "logoColor": "#00f0ff",
    "txtFont": "Barlow Condensed",
    "txtColor": "#ffd88e",
    "txtSize": "36",
    "txtAnim": "pulse",
    "txtBadge": "🛡️ BUNKER COMANDO • 24/7"
},
{
    "id": "ghost_shell_cromo",
    "name": "14. 👾 Ghost in the Shell (Cromo & Neon)",
    "skin": "cyber",
    "fmt": "9:16",
    "filter": "contrast(1.32) saturate(0.75) hue-rotate(185deg)",
    "fxMode": "starwars",
    "fxPrompt": "chuva, varredura azul, holofote",
    "logoPos": "tr",
    "logoSize": "16",
    "logoFx": "holo_scan",
    "logoBright": "145",
    "logoColor": "#00f0ff",
    "txtFont": "Oswald",
    "txtColor": "#e6f3ff",
    "txtSize": "34",
    "txtAnim": "slide",
    "txtBadge": "● GHOST PROTOCOL • ONLINE"
},
{
    "id": "oracle_quantum",
    "name": "15. 🔮 Oracle Quantum (Violeta & Ouro)",
    "skin": "luxury",
    "fmt": "1:1",
    "filter": "contrast(1.25) saturate(1.35)",
    "fxMode": "cyber_portal",
    "fxPrompt": "pulso radar roxo, poeira ouro, holofote",
    "logoPos": "tr",
    "logoSize": "17",
    "logoFx": "plasma_dual",
    "logoBright": "150",
    "logoColor": "#a855f7",
    "txtFont": "Playfair Display",
    "txtColor": "#ffd88e",
    "txtSize": "32",
    "txtAnim": "pulse",
    "txtBadge": "✦ QUANTUM CORE • VIP"
},
{
    "id": "satelite_orbital",
    "name": "16. 🛰️ Satélite Orbital (Telemetria)",
    "skin": "tactical",
    "fmt": "16:9",
    "filter": "contrast(1.28) hue-rotate(185deg) saturate(1.3)",
    "fxMode": "sniper_drone",
    "fxPrompt": "pulso radar azul, varredura",
    "logoPos": "tl",
    "logoSize": "15",
    "logoFx": "orbital",
    "logoBright": "145",
    "logoColor": "#00f0ff",
    "txtFont": "JetBrains Mono",
    "txtColor": "#dff9ff",
    "txtSize": "26",
    "txtAnim": "typewriter",
    "txtBadge": "📡 ORBITAL UPLINK • LIVE"
},
{
    "id": "overclock_firewall",
    "name": "17. 🔥 Overclock Firewall (Brasa & Glitch)",
    "skin": "",
    "fmt": "9:16",
    "filter": "contrast(1.3) saturate(1.4)",
    "fxMode": "cyber_portal",
    "fxPrompt": "brasas laranja subindo, glitch rapido, raio laser laranja",
    "logoPos": "tr",
    "logoSize": "17",
    "logoFx": "banner_hud",
    "logoBright": "150",
    "logoColor": "#ff9d3b",
    "txtFont": "Bebas Neue",
    "txtColor": "#ff9d3b",
    "txtSize": "38",
    "txtAnim": "glitch",
    "txtBadge": "🔥 FIREWALL BREACH"
},
{
    "id": "venom_biohacker",
    "name": "18. 🐍 Venom Bio-Hacker (Verde Tóxico)",
    "skin": "matrix",
    "fmt": "1:1",
    "filter": "contrast(1.34) saturate(1.3)",
    "fxMode": "matrix",
    "fxPrompt": "chuva verde, pulso radar verde, relampago verde",
    "logoPos": "tr",
    "logoSize": "16",
    "logoFx": "holo_scan",
    "logoBright": "150",
    "logoColor": "#19e06b",
    "txtFont": "JetBrains Mono",
    "txtColor": "#d8ffe6",
    "txtSize": "28",
    "txtAnim": "typewriter",
    "txtBadge": "☣️ BIO-HACK // MATRIX"
},
{
    "id": "valeria_exec_noir",
    "name": "19. 💎 Valéria Executive Noir (Ouro & Ciano)",
    "skin": "luxury",
    "fmt": "9:16",
    "filter": "contrast(1.38) saturate(0.55) sepia(0.22)",
    "fxMode": "holo",
    "fxPrompt": "holofote ouro, poeira ouro, varredura",
    "logoPos": "tl",
    "logoSize": "15",
    "logoFx": "banner_hud",
    "logoBright": "140",
    "logoColor": "#e8c782",
    "txtFont": "Playfair Display",
    "txtColor": "#f5f2eb",
    "txtSize": "32",
    "txtAnim": "slide",
    "txtBadge": "👑 BRUTE_MAN CORP • VIP"
},
{
    "id": "tempestade_emp",
    "name": "20. ⚡ Tempestade EMP (Pulso Eletromagnético)",
    "skin": "cyber",
    "fmt": "16:9",
    "filter": "contrast(1.32) hue-rotate(185deg) saturate(1.45)",
    "fxMode": "tactical_hud",
    "fxPrompt": "tempestade, relampago azul, pulso radar azul, glitch rapido",
    "logoPos": "tr",
    "logoSize": "17",
    "logoFx": "plasma_dual",
    "logoBright": "155",
    "logoColor": "#2fa8ff",
    "txtFont": "Barlow Condensed",
    "txtColor": "#ffffff",
    "txtSize": "36",
    "txtAnim": "glitch",
    "txtBadge": "⚡ EMP OVERLOAD • ALERTA"
}
];

  function renderPresetDropdown() {
    const sel = el('presetSel');
    sel.innerHTML = '<option value="">-- Escolha um visual pronto --</option>' +
      app.presets.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    el('presetCount').textContent = app.presets.length;
  }

  function applyRemoteBanner(src, pos, fallbackStep = 0) {
    if (!src) return;
    const probe = new Image();
    probe.onload = () => {
      el('bannerImg').src = src;
      el('bannerImg').style.display = 'block';
      el('bannerImg').style.objectPosition = pos || '44% 25.8%';
      el('topBanner').classList.add('has-banner');
    };
    probe.onerror = () => {
      if (fallbackStep === 0 && src.startsWith('./midias/')) {
        applyRemoteBanner('../estudio/' + src.slice(2), pos, 1);
      } else if (fallbackStep <= 1) {
        const fname = src.split('/').pop() || 'banner_bruto.png';
        applyRemoteBanner('https://bruto-man.github.io/brute_man_tv/estudio/midias/' + fname, pos, 2);
      }
    };
    probe.src = src;
  }

  function applyRemoteLogo(src, fallbackStep = 0) {
    if (!src) return;
    const probe = new Image();
    probe.crossOrigin = 'anonymous';
    probe.onload = () => {
      el('topLogoImg').src = src;
      el('bannerLogoWrap').style.display = 'block';
      app.logo = probe;
      window.upd();
    };
    probe.onerror = () => {
      if (fallbackStep === 0 && src.startsWith('./midias/')) {
        applyRemoteLogo('../estudio/' + src.slice(2), 1);
      } else if (fallbackStep <= 1) {
        const fname = src.split('/').pop() || 'logo_hb.png';
        applyRemoteLogo('https://bruto-man.github.io/brute_man_tv/estudio/midias/' + fname, 2);
      }
    };
    probe.src = src;
  }

  async function initPresetsFromGithub() {
    let loaded = null;
    const paths = ['../studiodata/estudio_presets.json', './studiodata/estudio_presets.json'];
    for (const p of paths) {
      try {
        const r = await fetch(p + '?v=' + Date.now(), { cache: 'no-store' });
        if (r.ok) {
          const j = await r.json();
          if (j) {
            if (j.defaultBrand) app.defaultBrand = { ...app.defaultBrand, ...j.defaultBrand };
            if (Array.isArray(j) && j.length) { loaded = j; break; }
            if (Array.isArray(j.presets) && j.presets.length) { loaded = j.presets; break; }
          }
        }
      } catch (e) {}
    }
    const localSaved = await DB.get('custom_presets_v1');
    const baseList = (Array.isArray(loaded) && loaded.length) ? loaded : DEFAULT_PRESETS.slice();
    const mergedMap = new Map();
    baseList.forEach(p => { if (p && p.id) mergedMap.set(p.id, p); });
    DEFAULT_PRESETS.forEach(p => { if (p && p.id && !mergedMap.has(p.id)) mergedMap.set(p.id, p); });
    if (Array.isArray(localSaved)) {
      localSaved.forEach(p => { if (p && p.id && !mergedMap.has(p.id)) mergedMap.set(p.id, p); });
    }
    app.presets = Array.from(mergedMap.values());
    renderPresetDropdown();
  }

  function syncDefaultBrandFromCurrent() {
    const curSkin = document.body.getAttribute('data-skin') || '';
    const curPos = el('bannerImg').style.objectPosition || app.defaultBrand.bannerPos || '44% 25.8%';
    const curSel = el('presetSel') ? el('presetSel').value : '';
    app.defaultBrand = {
      ...app.defaultBrand,
      skin: curSkin,
      bannerPos: curPos,
      defaultPresetId: curSel || app.defaultBrand.defaultPresetId || ''
    };
  }

  window.applyPresetById = function(id) {
    const p = app.presets.find(x => x.id === id);
    if (!p) return;
    if (p.skin !== undefined) window.setSkin(p.skin);
    if (p.fmt) {
      const btn = document.querySelector(`#fmtGroup button[data-f="${p.fmt}"]`);
      if (btn) window.setFmt(p.fmt, btn, true);
    }
    if (p.bannerSrc) applyRemoteBanner(p.bannerSrc, p.bannerPos || app.defaultBrand.bannerPos || '44% 25.8%');
    else if (p.bannerPos && el('bannerImg').style.display !== 'none') {
      el('bannerImg').style.objectPosition = p.bannerPos;
    }
    ['filter','fxMode','fxPrompt','logoPos','logoSize','logoFx','logoBright','logoColor','txtFont','txtColor','txtSize','txtAnim','txtBadge']
      .forEach(k => { if (p[k] !== undefined && el(k)) el(k).value = p[k]; });
    window.saveSnap();
    window.upd();
    setMsg(`🎛️ Preset "${p.name}" aplicado!`);
  };

  window.saveNewPreset = function() {
    const name = prompt('Nome do novo Preset (ex: Laser Rosa Cyber):');
    if (!name || !name.trim()) return;
    syncDefaultBrandFromCurrent();
    const item = {
      id: 'hb_' + Date.now().toString(36),
      name: name.trim(),
      skin: document.body.getAttribute('data-skin') || '',
      fmt: app.fmt,
      bannerSrc: '',
      bannerPos: el('bannerImg').style.objectPosition || '',
      filter: el('filter').value,
      fxMode: el('fxMode').value,
      fxPrompt: el('fxPrompt').value,
      logoPos: el('logoPos').value,
      logoSize: el('logoSize').value,
      logoFx: el('logoFx').value,
      logoBright: el('logoBright').value,
      logoColor: el('logoColor').value,
      txtFont: el('txtFont').value,
      txtColor: el('txtColor').value,
      txtSize: el('txtSize').value,
      txtAnim: el('txtAnim').value,
      txtBadge: el('txtBadge').value
    };
    app.presets.unshift(item);
    DB.set('custom_presets_v1', app.presets);
    renderPresetDropdown();
    el('presetSel').value = item.id;
    setMsg(`✅ Preset "${item.name}" salvo! Clique em "⬇ Baixar .json" para atualizar no GitHub.`);
  };

  window.downloadPresetsJson = function() {
    syncDefaultBrandFromCurrent();
    const payload = {
      owner: 'BRUTE_MAN_MASTER',
      version: '2.1',
      updated: new Date().toISOString().slice(0, 10),
      defaultBrand: app.defaultBrand,
      presets: app.presets
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u; a.download = 'estudio_presets.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1500);
    setMsg('⬇ estudio_presets.json baixado com banner, posição e presets! Suba em studiodata/.');
  };

  el('inPresetJson').onchange = async function(e) {
    const f = e.target.files[0]; if (!f) return;
    try {
      const txt = await f.text(); e.target.value = '';
      const j = JSON.parse(txt);
      const list = Array.isArray(j) ? j : (j && Array.isArray(j.presets) ? j.presets : null);
      if (!list || !list.length) return setMsg('⚠️ Arquivo JSON inválido ou vazio.');
      if (j.owner && j.owner !== 'BRUTE_MAN_MASTER') return setMsg('⚠️ Assinatura do JSON não reconhecida.');
      if (j.defaultBrand) {
        app.defaultBrand = { ...app.defaultBrand, ...j.defaultBrand };
        if (app.defaultBrand.bannerSrc) applyRemoteBanner(app.defaultBrand.bannerSrc, app.defaultBrand.bannerPos);
        if (app.defaultBrand.logoSrc) applyRemoteLogo(app.defaultBrand.logoSrc);
        if (app.defaultBrand.skin !== undefined) window.setSkin(app.defaultBrand.skin);
      }
      app.presets = list;
      renderPresetDropdown();
      setMsg(`✅ ${list.length} presets e identidade visual carregados de ${f.name}!`);
    } catch (err) {
      setMsg('⚠️ Erro ao ler o arquivo JSON.');
    }
  };

  window.saveKey = function(val) {
    app.apiKey = (val || '').trim();
    DB.set('gemini_key', app.apiKey);
    setMsg(app.apiKey ? (app.isPrivate ? '🔑 Chave salva no seu PC!' : '🔑 Chave ativa nesta sessão (apaga ao fechar a aba).') : 'Chave removida.');
  };

  window.saveSnap = function() {
    const snap = {
      fmt: app.fmt, zoom: el('zoom').value, panX: el('panX').value, panY: el('panY').value,
      logoPos: el('logoPos').value, logoSize: el('logoSize').value, logoFx: el('logoFx').value,
      logoBright: el('logoBright').value, logoColor: el('logoColor').value, filter: el('filter').value,
      fxMode: el('fxMode').value, fxPrompt: el('fxPrompt').value, txtMain: el('txtMain').value,
      txtFont: el('txtFont').value, txtColor: el('txtColor').value, txtSize: el('txtSize').value,
      txtX: el('txtX').value, txtY: el('txtY').value, txtAnim: el('txtAnim').value, txtBadge: el('txtBadge').value
    };
    app.hist.push(JSON.stringify(snap));
    if (app.hist.length > 20) app.hist.shift();
  };

  window.undoState = function() {
    if (app.hist.length < 2) return setMsg('Nada para desfazer.');
    app.hist.pop();
    const s = JSON.parse(app.hist[app.hist.length - 1]);
    Object.keys(s).forEach(k => { if (k !== 'fmt' && el(k)) el(k).value = s[k]; });
    const btn = document.querySelector(`#fmtGroup button[data-f="${s.fmt}"]`);
    if (btn) window.setFmt(s.fmt, btn, true);
    window.upd();
    setMsg('↩ Alteração desfeita.');
  };

  window.resetStage = function() {
    if (app.vid) { app.vid.pause(); app.vid = null; }
    app.img = null;
    el('zoom').value = 100; el('panX').value = 0; el('panY').value = 0; el('fxPrompt').value = '';
    el('out').innerHTML = '';
    el('recTm').textContent = '00:00';
    window.saveSnap();
    window.upd();
    setMsg('🔄 Palco limpo para nova criação.');
  };

  window.setSkin = function(name) {
    if (name) document.body.setAttribute('data-skin', name);
    else document.body.removeAttribute('data-skin');
    DB.set('skin', name);
    document.querySelectorAll('#skinBar button').forEach(b => b.classList.toggle('active', b.dataset.s === name));
  };

  window.clearAsset = function(type) {
    DB.set(type, null);
    if (type === 'banner') {
      el('bannerImg').style.display = 'none';
      el('topBanner').classList.remove('has-banner');
      DB.set('banner_pos', null);
    }
    if (type === 'logo') { el('bannerLogoWrap').style.display = 'none'; app.logo = null; window.upd(); }
  };

  function readData(file) {
    return new Promise((res, rej) => {
      const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file);
    });
  }

  el('inBanner').onchange = async function(e) {
    const f = e.target.files[0]; if (!f) return;
    const data = await readData(f); e.target.value = '';
    DB.set('banner', data);
    el('bannerImg').src = data; el('bannerImg').style.display = 'block';
    el('bannerImg').style.objectPosition = '50% 25%';
    el('topBanner').classList.add('has-banner');
    DB.set('banner_pos', '50% 25%');
    setMsg('✅ Banner carregado! Arraste a imagem no topo para ajustar a posição.');
  };

  el('inLogo').onchange = async function(e) {
    const f = e.target.files[0]; if (!f) return;
    const data = await readData(f); e.target.value = '';
    DB.set('logo', data);
    el('topLogoImg').src = data; el('bannerLogoWrap').style.display = 'block';
    const im = new Image(); im.onload = () => { app.logo = im; window.upd(); setMsg('✅ Logo sincronizado no Banner e no Vídeo!'); }; im.src = data;
  };

  document.addEventListener('paste', e => {
    const items = (e.clipboardData || window.clipboardData)?.items || [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const f = items[i].getAsFile();
        if (f) { e.preventDefault(); loadMediaFile(f); return; }
      }
    }
  });

  window.pasteClip = async function() {
    if (!navigator.clipboard || !navigator.clipboard.read) return setMsg('👉 Aperte Ctrl + V no teclado para colar o Print!');
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const t = item.types.find(x => x.startsWith('image/'));
        if (t) { loadMediaFile(await item.getType(t)); return; }
      }
      setMsg('Nenhuma imagem copiada. Aperte Print Screen antes!');
    } catch (e) { setMsg('👉 Aperte Ctrl + V no teclado para colar o Print Screen!'); }
  };

  el('inMedia').onchange = e => {
    if (e.target.files && e.target.files[0]) { loadMediaFile(e.target.files[0]); e.target.value = ''; }
  };

  const stageBox = el('stageBox');
  stageBox.ondragover = e => { e.preventDefault(); stageBox.style.outline = '2px dashed var(--g)'; };
  stageBox.ondragleave = () => { stageBox.style.outline = 'none'; };
  stageBox.ondrop = e => { e.preventDefault(); stageBox.style.outline = 'none'; if (e.dataTransfer.files[0]) loadMediaFile(e.dataTransfer.files[0]); };

  app.vidStart = 0;
  app.vidSourceUrl = '';
  app.vidStream = null;
  app.bgAudioUrl = '';
  app.bgAudioEl = null;
  app.bgAudioName = '';

  window.setQuickClipDur = function(sec) {
    const d = Math.min(15, Math.max(1, Number(sec) || 10));
    if (el('vidDur')) el('vidDur').value = String(d);
    if (el('vDur')) el('vDur').textContent = d + 's';
    if (el('vBtnDur')) el('vBtnDur').textContent = String(d);
    setMsg(`⏱ Janela de corte ajustada para ${d}s (Início: ${app.vidStart}s → Fim: ${(app.vidStart + d).toFixed(1)}s).`);
  };

  if (el('inBgAudio')) {
    el('inBgAudio').onchange = function(ev) {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (!f) return;
      if (app.bgAudioEl) { try { app.bgAudioEl.pause(); } catch (e) {} }
      if (app.bgAudioUrl) { try { URL.revokeObjectURL(app.bgAudioUrl); } catch (e) {} }
      app.bgAudioUrl = URL.createObjectURL(f);
      app.bgAudioName = f.name;
      app.bgAudioEl = new Audio(app.bgAudioUrl);
      app.bgAudioEl.addEventListener('timeupdate', () => {
        const aStart = Math.max(0, Number(el('bgAudioStart') ? el('bgAudioStart').value : 0) || 0);
        const maxD = Math.min(15, Math.max(1, Number(el('vidDur') ? el('vidDur').value : 10) || 10));
        if (app.bgAudioEl && app.bgAudioEl.currentTime >= aStart + maxD) {
          app.bgAudioEl.pause();
          app.bgAudioEl.currentTime = aStart;
        }
      });
      if (el('btnBgAudioPlay')) el('btnBgAudioPlay').style.display = 'inline-block';
      if (el('btnBgAudioClear')) el('btnBgAudioClear').style.display = 'inline-block';
      if (el('audioMixMode') && el('audioMixMode').value === 'auto') el('audioMixMode').value = 'mix_all';
      if (el('bgAudioStatus')) {
        el('bgAudioStatus').innerHTML = `<span style="color:var(--g)">✅ Trilha "${f.name}" carregada (recorte até 15s)!</span>`;
      }
      setMsg(`🎵 Áudio "${f.name}" carregado! Será mixado no vídeo ao exportar ou enviar ao Feed.`);
    };
  }

  window.toggleBgAudioPreview = function() {
    if (!app.bgAudioEl) return;
    if (!app.bgAudioEl.paused) {
      app.bgAudioEl.pause();
      return;
    }
    const aStart = Math.max(0, Number(el('bgAudioStart') ? el('bgAudioStart').value : 0) || 0);
    try { app.bgAudioEl.currentTime = aStart; } catch (e) {}
    app.bgAudioEl.play().catch(() => {});
  };

  window.clearBgAudioTrack = function() {
    if (app.bgAudioEl) { try { app.bgAudioEl.pause(); } catch (e) {} }
    if (app.bgAudioUrl) { try { URL.revokeObjectURL(app.bgAudioUrl); } catch (e) {} }
    app.bgAudioUrl = ''; app.bgAudioEl = null; app.bgAudioName = '';
    if (el('btnBgAudioPlay')) el('btnBgAudioPlay').style.display = 'none';
    if (el('btnBgAudioClear')) el('btnBgAudioClear').style.display = 'none';
    if (el('bgAudioStatus')) el('bgAudioStatus').textContent = 'Nenhuma trilha carregada (suporta até 15s sincronizados).';
    setMsg('Trilha de áudio removida.');
  };

  function buildMixedRecordingStream(canvasStream, durSec) {
    const mixMode = el('audioMixMode') ? el('audioMixMode').value : 'auto';
    const cleanupList = [];
    if (mixMode === 'mute') return { stream: canvasStream, startAudio: () => {}, stopAudio: () => {} };

    const audioEls = [];
    const wantOrig = (mixMode === 'auto' || mixMode === 'mix_all');
    const wantTrack = (mixMode === 'track' || mixMode === 'mix_all');
    const wantTts = (mixMode === 'auto' || mixMode === 'mix_all');

    let origClone = null;
    if (wantOrig && app.vid && app.vidSourceUrl && !app.vid.srcObject) {
      try {
        origClone = document.createElement('video');
        origClone.src = app.vid.currentSrc || app.vid.src || app.vidSourceUrl;
        origClone.crossOrigin = 'anonymous';
        origClone.muted = false;
        origClone.volume = wantTrack || (wantTts && app.ttsAudioUrl) ? 0.55 : 1.0;
        origClone.currentTime = Math.max(0, Number(app.vidStart) || 0);
        audioEls.push(origClone);
      } catch (e) {}
    }

    let bgEl = null;
    if (wantTrack && app.bgAudioUrl) {
      try {
        bgEl = new Audio(app.bgAudioUrl);
        bgEl.crossOrigin = 'anonymous';
        bgEl.volume = (wantTts && app.ttsAudioUrl) ? 0.45 : 0.9;
        bgEl.currentTime = Math.max(0, Number(el('bgAudioStart') ? el('bgAudioStart').value : 0) || 0);
        audioEls.push(bgEl);
      } catch (e) {}
    }

    let ttsEl = null;
    if (wantTts && app.ttsAudioUrl) {
      try {
        ttsEl = new Audio(app.ttsAudioUrl);
        ttsEl.crossOrigin = 'anonymous';
        ttsEl.volume = 1.0;
        ttsEl.currentTime = 0;
        audioEls.push(ttsEl);
      } catch (e) {}
    }

    if (!audioEls.length) {
      return { stream: canvasStream, startAudio: () => {}, stopAudio: () => {} };
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const actx = new AudioCtx();
      const dest = actx.createMediaStreamDestination();
      let connected = 0;
      for (const aEl of audioEls) {
        try {
          const srcNode = actx.createMediaElementSource(aEl);
          srcNode.connect(dest);
          connected++;
        } catch (nodeErr) {
          const cap = aEl.captureStream ? aEl.captureStream() : (aEl.mozCaptureStream ? aEl.mozCaptureStream() : null);
          if (cap && cap.getAudioTracks().length) {
            cap.getAudioTracks().forEach(t => canvasStream.addTrack(t));
          }
        }
      }
      if (connected > 0 && dest.stream.getAudioTracks().length) {
        dest.stream.getAudioTracks().forEach(t => canvasStream.addTrack(t));
      }
      cleanupList.push(() => { try { actx.close(); } catch (e) {} });
    } catch (ctxErr) {
      for (const aEl of audioEls) {
        try {
          const cap = aEl.captureStream ? aEl.captureStream() : (aEl.mozCaptureStream ? aEl.mozCaptureStream() : null);
          if (cap && cap.getAudioTracks().length) cap.getAudioTracks().forEach(t => canvasStream.addTrack(t));
        } catch (e) {}
      }
    }

    return {
      stream: canvasStream,
      startAudio: () => {
        audioEls.forEach(a => { try { a.play().catch(() => {}); } catch (e) {} });
      },
      stopAudio: () => {
        audioEls.forEach(a => { try { a.pause(); a.src = ''; } catch (e) {} });
        cleanupList.forEach(fn => fn());
      }
    };
  }

  app.mediaTainted = false;

  function ensureOffscreenVideoDock() {
    let dock = document.getElementById('hbOffscreenVideoDock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'hbOffscreenVideoDock';
      dock.style.cssText = 'position:fixed;bottom:0;left:0;width:2px;height:2px;opacity:0.01;pointer-events:none;overflow:hidden;z-index:-1;';
      document.body.appendChild(dock);
    }
    return dock;
  }

  function probeMediaCorsClean(mediaEl) {
    if (!mediaEl) return true;
    try {
      const pc = document.createElement('canvas');
      pc.width = 2; pc.height = 2;
      const pctx = pc.getContext('2d');
      pctx.drawImage(mediaEl, 0, 0, 2, 2);
      pctx.getImageData(0, 0, 1, 1);
      app.mediaTainted = false;
      return true;
    } catch (e) {
      app.mediaTainted = true;
      return false;
    }
  }

  function stopStageVideo() {
    if (app.vidStream) {
      try { app.vidStream.getTracks().forEach(t => t.stop()); } catch (e) {}
      app.vidStream = null;
    }
    if (app.vid) {
      try {
        app.vid.pause();
        app.vid.srcObject = null;
        app.vid.removeAttribute('src');
        app.vid.load();
        if (app.vid.parentNode) app.vid.parentNode.removeChild(app.vid);
      } catch (e) {}
      app.vid = null;
    }
    app.mediaTainted = false;
  }

  window.setVideoTrimStart = function(sec) {
    app.vidStart = Math.max(0, Number(sec) || 0);
    if (el('vidStart')) el('vidStart').value = String(app.vidStart);
    if (app.vid && !app.vid.srcObject) {
      try {
        const safeT = (app.vid.duration && isFinite(app.vid.duration))
          ? Math.min(Math.max(0, app.vid.duration - 0.15), app.vidStart)
          : app.vidStart;
        app.vid.currentTime = safeT;
      } catch (e) {}
    }
  };

  function attachVideoLifecycle(v, labelMsg, isCorsFallback) {
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    if (!isCorsFallback) v.crossOrigin = 'anonymous';
    const dock = ensureOffscreenVideoDock();
    dock.appendChild(v);

    let lastWrapTs = 0;
    v.addEventListener('timeupdate', () => {
      if (app.vid !== v || v.srcObject) return;
      const start = Math.max(0, Number(app.vidStart) || 0);
      const maxDur = Math.min(15, Math.max(1, Number(el('vidDur') ? el('vidDur').value : 10) || 10));
      const end = start + maxDur;
      if (v.currentTime >= end || (v.duration && isFinite(v.duration) && v.currentTime >= v.duration - 0.08)) {
        const now = performance.now();
        if (now - lastWrapTs > 180) {
          lastWrapTs = now;
          try { v.currentTime = start; } catch (e) {}
        }
        if ((app.playing || app.recording) && v.paused) v.play().catch(() => {});
      }
    });

    v.addEventListener('seeked', () => {
      if (app.vid === v && !app.playing && !app.recording) {
        renderCanvas(ctx, cv.width, cv.height, 0);
      }
    });

    v.onloadeddata = () => {
      stopStageVideo();
      dock.appendChild(v);
      app.vid = v;
      app.img = null;
      const clean = probeMediaCorsClean(v);
      if (!v.srcObject && app.vidStart > 0 && v.duration && isFinite(v.duration) && app.vidStart < v.duration) {
        try { v.currentTime = app.vidStart; } catch (e) {}
      }
      v.play().catch(() => {});
      el('zoom').value = 100; el('panX').value = 0; el('panY').value = 0;
      if (!app.playing) window.togglePlay();
      const maxDur = Math.min(15, Math.max(1, Number(el('vidDur') ? el('vidDur').value : 10) || 10));
      if (!clean) {
        setMsg('⚠️ Vídeo carregado em modo visualização (servidor sem CORS). Para exportar/editar com efeitos, use 🎥 Aba+Som ou suba o arquivo local.');
      } else {
        setMsg(labelMsg || `🎬 Vídeo ativo na bancada (faixa ${maxDur}s)! Ajuste Início(s), HUDs, áudio e clique em 📌 Enviar ao Feed ou 📺 TV.`);
      }
    };
  }

  function bindStageVideoElement(v, labelMsg) {
    attachVideoLifecycle(v, labelMsg, false);
  }

  function loadImageWithCorsFallback(imgUrl, onSuccess, onFail) {
    const im1 = new Image();
    im1.crossOrigin = 'anonymous';
    im1.onload = () => onSuccess(im1, true);
    im1.onerror = () => {
      const im2 = new Image();
      im2.referrerPolicy = 'no-referrer';
      im2.onload = () => onSuccess(im2, false);
      im2.onerror = () => { if (onFail) onFail(); };
      im2.src = imgUrl;
    };
    im1.src = imgUrl;
  }

  function loadVideoWithCorsFallback(vidUrl, opts, onSuccess, onFail) {
    const v1 = document.createElement('video');
    bindStageVideoElement(v1, opts.labelMsg);
    v1.onerror = () => {
      // Retenta sem crossOrigin caso o servidor (ex: Google Drive) não envie cabeçalho CORS
      const v2 = document.createElement('video');
      attachVideoLifecycle(v2, opts.labelMsg, true);
      const origLoaded = v2.onloadeddata;
      v2.onloadeddata = () => {
        if (origLoaded) origLoaded();
        if (onSuccess) onSuccess(v2);
      };
      v2.onerror = () => { if (onFail) onFail(); };
      v2.src = vidUrl;
    };
    v1.src = vidUrl;
  }

  window.loadMediaUrlIntoStage = async function(rawUrl, opts = {}) {
    const u0 = String(rawUrl || '').trim();
    if (!u0) return false;
    setMsg('⏳ Carregando mídia na bancada...');

    if (u0.startsWith('local://')) {
      const bUrl = await LocalBlobDB.getBlobUrl(u0);
      if (!bUrl) {
        setMsg('⚠️ Arquivo local não encontrado neste navegador.');
        return false;
      }
      const isLocVid = opts.kind === 'video' || /\.(mp4|webm|mov|ogg|m4v)(\?|#|$)/i.test(u0) || u0.includes('_vid_');
      if (isLocVid) {
        app.vidSourceUrl = u0;
        if (opts.startSec !== undefined) window.setVideoTrimStart(opts.startSec);
        loadVideoWithCorsFallback(bUrl, opts);
      } else {
        loadImageWithCorsFallback(bUrl, (im) => {
          stopStageVideo();
          app.img = im;
          el('zoom').value = 100; el('panX').value = 0; el('panY').value = 0;
          window.upd();
          setMsg(opts.labelMsg || '✅ Imagem local carregada na bancada!');
        });
      }
      return true;
    }

    const ytIdStage = extractYoutubeId(u0);
    if (ytIdStage) {
      const maxThumb = `https://i.ytimg.com/vi/${ytIdStage}/maxresdefault.jpg`;
      const hqThumb = `https://i.ytimg.com/vi/${ytIdStage}/hqdefault.jpg`;
      loadImageWithCorsFallback(maxThumb, (im) => {
        if (im.naturalWidth <= 120) {
          loadImageWithCorsFallback(hqThumb, (im2) => {
            stopStageVideo(); app.img = im2; window.upd();
            setMsg('🎬 Capa HD do YouTube carregada! Para capturar o vídeo + som em movimento (até 15s), clique em 🎥 Aba+Som e selecione a aba do YouTube.');
          });
        } else {
          stopStageVideo(); app.img = im; window.upd();
          setMsg('🎬 Capa HD do YouTube carregada! Para capturar o vídeo + som em movimento (até 15s), clique em 🎥 Aba+Som e selecione a aba do YouTube.');
        }
      }, () => {
        loadImageWithCorsFallback(hqThumb, (im2) => {
          stopStageVideo(); app.img = im2; window.upd();
          setMsg('🎬 Capa do YouTube carregada! Clique em 🎥 Aba+Som para gravar até 15s com áudio da aba.');
        });
      });
      return true;
    }

    const gid = extractDriveId(u0);
    if (gid) {
      const driveDirectDl = `https://drive.usercontent.google.com/download?id=${gid}&export=download&confirm=t`;
      const driveThumbHd = `https://drive.google.com/thumbnail?id=${gid}&sz=w1000`;
      const isExplicitImg = /\/images\/d\//i.test(u0) || opts.kind === 'image';

      if (isExplicitImg) {
        loadImageWithCorsFallback(driveThumbHd, (im) => {
          stopStageVideo();
          app.img = im;
          el('zoom').value = 100; el('panX').value = 0; el('panY').value = 0;
          window.upd();
          setMsg(opts.labelMsg || '✅ Imagem do Google Drive carregada na bancada!');
        }, () => setMsg('⚠️ Não foi possível carregar a imagem deste link do Drive.'));
        return true;
      }

      // Tenta primeiro como vídeo direto do Drive; se o arquivo do Drive for uma imagem (ou não reproduzir), cai automaticamente na capa HD do Drive!
      app.vidSourceUrl = u0;
      if (opts.startSec !== undefined) window.setVideoTrimStart(opts.startSec);
      loadVideoWithCorsFallback(driveDirectDl, opts, null, () => {
        loadImageWithCorsFallback(driveThumbHd, (im) => {
          stopStageVideo();
          app.img = im;
          el('zoom').value = 100; el('panX').value = 0; el('panY').value = 0;
          window.upd();
          setMsg('✅ Mídia do Google Drive carregada na bancada!');
        }, () => setMsg('⚠️ Verifique se o arquivo no Google Drive está compartilhado como "Qualquer pessoa com o link".'));
      });
      return true;
    }

    const forceVid = opts.kind === 'video'
      || /\.(mp4|webm|mov|ogg|m4v)(\?|#|$)/i.test(u0)
      || u0.startsWith('blob:');

    if (forceVid) {
      app.vidSourceUrl = u0;
      if (opts.startSec !== undefined) window.setVideoTrimStart(opts.startSec);
      loadVideoWithCorsFallback(u0, opts, null, () => {
        setMsg('⚠️ Não foi possível reproduzir este vídeo direto. Tente baixar ou usar 📺 Puxar TV.');
      });
      return true;
    }

    loadImageWithCorsFallback(u0, (im, isCorsClean) => {
      stopStageVideo();
      app.img = im;
      probeMediaCorsClean(im);
      el('zoom').value = 100; el('panX').value = 0; el('panY').value = 0;
      window.upd();
      setMsg(isCorsClean === false
        ? '⚠️ Imagem externa sem CORS (só visualização). Para exportar vídeo/PNG, cole com Ctrl+V ou baixe e suba.'
        : (opts.labelMsg || '✅ Imagem carregada na bancada!'));
    }, () => {
      app.vidSourceUrl = u0;
      loadVideoWithCorsFallback(u0, opts, null, () => {
        setMsg('⚠️ Não foi possível abrir este link direto no palco.');
      });
    });
    return true;
  };

  window.loadStageUrlFromInput = function() {
    const inp = el('stageMediaUrlIn');
    const url = (inp ? inp.value : '').trim();
    if (!url) return setMsg('⚠️ Cole o link do vídeo ou imagem primeiro.');
    window.loadMediaUrlIntoStage(url);
  };

  window.captureTabWithAudio15s = async function(customDurSec) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      return setMsg('⚠️ Seu navegador não suporta captura de guia.');
    }
    const capDur = Math.min(15, Math.max(1, Number(customDurSec || (el('vidDur') ? el('vidDur').value : 15)) || 15));
    try {
      setMsg(`🎥 Selecione a guia (YouTube ou TV) e marque "Compartilhar áudio da guia" — gravando ${capDur}s...`);
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
        preferCurrentTab: true
      });
      const chunks = [];
      const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 4500000 } : { videoBitsPerSecond: 4500000 });
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        try { stream.getTracks().forEach(t => t.stop()); } catch (e) {}
        const blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' });
        const blobUrl = URL.createObjectURL(blob);
        app.vidSourceUrl = blobUrl;
        window.setVideoTrimStart(0);
        const v = document.createElement('video');
        bindStageVideoElement(v, `✅ Clipe de ${capDur}s + Áudio capturado! Use Início(s) e o slider (1-15s) para escolher a faixa e editar.`);
        v.src = blobUrl;
      };
      rec.start(500);
      let left = capDur;
      const tick = setInterval(() => {
        left--;
        if (left > 0) setMsg(`🔴 Capturando vídeo + áudio da aba... ${left}s restantes`);
      }, 1000);
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        clearInterval(tick);
        if (rec.state !== 'inactive') rec.stop();
      });
      setTimeout(() => {
        clearInterval(tick);
        if (rec.state !== 'inactive') rec.stop();
      }, capDur * 1000);
    } catch (err) {
      setMsg('Captura de aba cancelada.');
    }
  };

  window.pullVideoFromMainTv = async function() {
    const dur = Math.min(15, Math.max(1, Number(el('vidDur') ? el('vidDur').value : 10) || 10));
    // 1. Modo Nativo: procura <video> ativo na janela da TV (opener, parent ou mesma página)
    const docs = [document];
    try { if (window.opener && window.opener.document) docs.push(window.opener.document); } catch (e) {}
    try { if (window.parent && window.parent !== window && window.parent.document) docs.push(window.parent.document); } catch (e) {}
    for (const d of docs) {
      const vids = Array.from(d.querySelectorAll('video')).filter(v => v !== app.vid && (v.currentSrc || v.src) && v.videoWidth > 0);
      if (vids.length > 0) {
        const tvVid = vids[0];
        const sec = Math.floor(tvVid.currentTime || 0);
        window.setVideoTrimStart(sec);
        await window.loadMediaUrlIntoStage(tvVid.currentSrc || tvVid.src, {
          kind: 'video',
          startSec: sec,
          labelMsg: `📺 Vídeo clonado da TV Principal a partir de ${sec}s (faixa ${dur}s)!`
        });
        return;
      }
    }
    // 2. Modo Contingência (YouTube / Iframe / Outra aba): captura até 15s com áudio via getDisplayMedia -> Blob editável
    await window.captureTabWithAudio15s(15);
  };

  window.castStageToTv = async function() {
    const dur = Math.min(15, Math.max(1, Number(el('vidDur') ? el('vidDur').value : 10) || 10));
    const title = (el('txtMain').value || 'TRANSMISSÃO HB STUDIO').trim();
    const desc = (el('aiImgPrompt').value || el('fxPrompt').value || el('txtBadge').value || '').trim();
    const btn = el('btnStageCastTv');
    if (btn) btn.disabled = true;

    try {
      let castUrl = '';
      let capaUrl = '';
      try {
        const pngBlob = await canvasToBlobAsync('image/webp', 0.85);
        if (pngBlob) capaUrl = URL.createObjectURL(pngBlob);
      } catch (e) {}

      if (app.vid || app.playing) {
        setMsg(`🎬 Renderizando clipe de ${dur}s para transmitir na TV Principal...`);
        const vidRes = await recordQuickBlob(dur);
        if (vidRes && vidRes.blob) {
          castUrl = URL.createObjectURL(vidRes.blob);
        }
      }

      if (!castUrl && app.vidSourceUrl && !app.vidSourceUrl.startsWith('local://')) {
        castUrl = app.vidSourceUrl;
      }

      if (!castUrl) {
        const imgBlob = await canvasToBlobAsync('image/png');
        if (imgBlob) castUrl = URL.createObjectURL(imgBlob);
      }

      if (!castUrl) {
        setMsg('⚠️ Carregue um vídeo ou imagem no palco antes de transmitir na TV.');
        return;
      }

      const payload = {
        type: 'HB_PORTAL_CAST',
        url: castUrl,
        title,
        desc,
        capa: capaUrl,
        loop: true,
        duracaoMax: dur,
        minimizeStudio: true
      };

      try {
        if (typeof BroadcastChannel !== 'undefined') {
          const bc = new BroadcastChannel('hb_brute_cast');
          bc.postMessage(payload);
          bc.close();
        }
      } catch (e) {}
      try {
        localStorage.setItem('hb_last_portal_cast', JSON.stringify({ ...payload, _ts: Date.now() }));
      } catch (e) {}
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, '*');
      }
      if (window.opener) {
        window.opener.postMessage(payload, '*');
      }
      if (typeof pushTvQueueToFirestore === 'function' && castUrl && !castUrl.startsWith('blob:')) { pushTvQueueToFirestore(payload); }
      setMsg(`📺 Transmitindo "${title}" (${dur}s) direto no Telão da BRUTE_MAN TV!`);
    } finally {
      if (btn) btn.disabled = false;
    }
  };

  async function loadMediaFile(file) {
    setMsg('Carregando mídia...');
    if ((file.type && file.type.startsWith('video/')) || /\.(mp4|webm|mov|mkv|avi|m4v|ogg)$/i.test(file.name || '')) {
      app.vidSourceUrl = URL.createObjectURL(file);
      window.setVideoTrimStart(0);
      const v = document.createElement('video');
      bindStageVideoElement(v, '✅ Vídeo local carregado na bancada (faixa 1s–15s)! Ajuste corte, FX ou clique em 📺 TV.');
      v.src = app.vidSourceUrl;
      return;
    }
    const dataUrl = await readData(file);
    const im = new Image();
    im.onload = () => {
      stopStageVideo();
      app.img = im;
      el('zoom').value = 100; el('panX').value = 0; el('panY').value = 0;
      window.upd();
      setMsg('✅ Print/Imagem carregada! Ajuste o corte ou arraste o texto.');
    };
    im.src = dataUrl;
  }

  window.setFmt = function(fmt, btn, skipSnap) {
    app.fmt = fmt;
    document.querySelectorAll('#fmtGroup button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const [w, h] = GD[fmt]; cv.width = w; cv.height = h;
    ctx.imageSmoothingQuality = 'high';
    if (!skipSnap) window.saveSnap();
    window.upd();
  };

  function syncBannerLogo() {
    const col = el('logoColor').value || '#00f0ff';
    const bright = (el('logoBright').value || 135) + '%';
    const style = el('logoFx').value;
    document.documentElement.style.setProperty('--logo-c', col);
    document.documentElement.style.setProperty('--logo-b', bright);

    const wrap = el('bannerLogoWrap');
    wrap.classList.remove('fx-corners', 'fx-glow', 'fx-none', 'has-laser', 'fx-orbital', 'fx-plasma', 'fx-holoscan');
    if (style === 'banner_hud') wrap.classList.add('has-laser');
    else if (style === 'corners') wrap.classList.add('fx-corners');
    else if (style === 'orbital') wrap.classList.add('fx-orbital');
    else if (style === 'plasma_dual') wrap.classList.add('fx-plasma', 'has-laser');
    else if (style === 'holo_scan') wrap.classList.add('fx-holoscan', 'has-laser');
    else if (style === 'glow') wrap.classList.add('fx-glow');
    else if (style === 'none') wrap.classList.add('fx-none');
  }

  window.upd = function() {
    el('vZ').textContent = el('zoom').value + '%';
    el('vX').textContent = el('panX').value;
    el('vY').textContent = el('panY').value;
    el('vLS').textContent = el('logoSize').value + '%';
    el('vLB').textContent = el('logoBright').value + '%';
    el('vTS').textContent = el('txtSize').value;
    el('vTX').textContent = el('txtX').value + '%';
    el('vTY').textContent = el('txtY').value + '%';
    syncBannerLogo();
    if (!app.playing && !app.recording) renderCanvas(ctx, cv.width, cv.height, 0);
  };

  function getMedia() { return app.vid || app.img; }

  function drawCover(x, media, dx, dy, dw, dh, zoom = 1, ox = 0, oy = 0) {
    const mw = media.videoWidth || media.width, mh = media.videoHeight || media.height;
    if (!mw || !mh) return;
    const arI = mw / mh, arC = dw / dh;
    let w = dw, h = dh;
    if (arI > arC) w = dh * arI; else h = dw / arI;
    x.save(); x.translate(dx + dw / 2 + ox, dy + dh / 2 + oy); x.scale(zoom, zoom);
    x.drawImage(media, -w / 2, -h / 2, w, h); x.restore();
  }

  function parseNaturalColor(p) {
    if (/rosa|pink|magenta/.test(p)) return { hex: '#ff2a85', rgb: '255,42,133' };
    if (/roxo|violeta|lilas|lilás/.test(p)) return { hex: '#a855f7', rgb: '168,85,247' };
    if (/verde|matrix|esmeralda/.test(p)) return { hex: '#19e06b', rgb: '25,224,107' };
    if (/vermelh|rubi/.test(p)) return { hex: '#ff3b30', rgb: '255,59,48' };
    if (/laranja|ouro|dourad|amarel|fogo/.test(p)) return { hex: '#ff9d3b', rgb: '255,157,59' };
    if (/branc/.test(p)) return { hex: '#ffffff', rgb: '255,255,255' };
    return { hex: '#00f0ff', rgb: '0,240,255' };
  }

  function hexToRgbStr(hex) {
    const h = String(hex || '').replace('#', '');
    if (h.length !== 6) return '0,240,255';
    return `${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)}`;
  }

  function drawPromptFx(x, W, H, t) {
    const rec = app.aiFxRecipe;
    const p = (rec && rec.fx ? rec.fx + ' ' + el('fxPrompt').value : el('fxPrompt').value).toLowerCase();
    if (!p.trim() && !rec) return;
    const c = (rec && rec.cor) ? { hex: rec.cor, rgb: hexToRgbStr(rec.cor) } : parseNaturalColor(p);
    const c2 = (rec && rec.cor2) ? { hex: rec.cor2, rgb: hexToRgbStr(rec.cor2) } : { hex: '#ffffff', rgb: '255,255,255' };
    const spd = (rec && rec.velocidade) ? +rec.velocidade : (/rapid|rápid|veloz|frenet/.test(p) ? 1.85 : (/lent|suav/.test(p) ? 0.5 : 1.0));
    const dens = (rec && rec.intensidade) ? +rec.intensidade : 1.0;

    if (/laser|raio|feixe|luz|corta/.test(p)) {
      const horiz = /corta|horizontal|lado/.test(p);
      const vert = /vertical|cima|baixo/.test(p);
      const count = /duplo|cruz|show|muito|varios|vários/.test(p) ? 4 : Math.max(2, Math.round(2 * dens));
      x.save();
      x.globalCompositeOperation = 'screen';
      for (let i = 0; i < count; i++) {
        const prog = ((t * spd * (0.65 + i * 0.16) + i * (1 / count)) % 1.3) - 0.15;
        let x1 = 0, y1 = prog * H, x2 = W, y2 = (1 - prog) * H;
        if (horiz) {
          y1 = ((prog + i * 0.22) % 1) * H;
          y2 = y1 + Math.sin(t * 3 + i) * (H * 0.06);
        } else if (vert) {
          x1 = ((prog + i * 0.25) % 1) * W;
          y1 = 0; x2 = x1; y2 = H;
        }
        const colUse = (i % 2 === 1 && rec && rec.cor2) ? c2.hex : c.hex;
        x.shadowColor = colUse;
        x.shadowBlur = 10;
        x.strokeStyle = colUse;
        x.lineWidth = Math.max(2.5, W * 0.009);
        x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();

        x.shadowBlur = 0;
        x.strokeStyle = '#ffffff';
        x.lineWidth = Math.max(1, W * 0.0028);
        x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
      }
      x.restore();
    }

    if (/brasa|faisca|faísca|fogo|particula|estrela|poeira/.test(p)) {
      const nPart = Math.min(42, Math.round(24 * dens));
      x.save();
      x.globalCompositeOperation = 'screen';
      for (let i = 0; i < nPart; i++) {
        const seed = i * 37.3;
        const px = ((Math.sin(seed) * 0.5 + 0.5) * W + Math.sin(t * 2 + i) * 14 + W) % W;
        const py = H - ((t * spd * (55 + (i % 5) * 18) + i * 41) % H);
        const r = 1.5 + (i % 3);
        x.fillStyle = i % 2 ? c.hex : c2.hex;
        x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
      }
      x.restore();
    }

    if (/radar|sonar|onda|pulso|choque/.test(p)) {
      x.save();
      const maxR = Math.hypot(W, H) * 0.55;
      for (let i = 0; i < 2; i++) {
        const pr = ((t * spd * 0.45 + i * 0.5) % 1);
        x.strokeStyle = `rgba(${c.rgb}, ${(1 - pr) * 0.55})`;
        x.lineWidth = 2.2;
        x.beginPath(); x.arc(W / 2, H / 2, pr * maxR, 0, Math.PI * 2); x.stroke();
      }
      x.restore();
    }

    if (/glitch|sinal|interfer/.test(p)) {
      if (Math.sin(t * 38 * spd) > 0.58) {
        x.save();
        x.globalCompositeOperation = 'screen';
        const gy = ((t * 310) % H);
        x.fillStyle = `rgba(${c.rgb}, 0.3)`;
        x.fillRect(0, gy, W, 6);
        x.fillStyle = `rgba(${c2.rgb}, 0.24)`;
        x.fillRect(0, (gy + 24) % H, W, 3);
        x.restore();
      }
    }

    if (/chuva|tempestade|gota/.test(p)) {
      x.save();
      x.strokeStyle = `rgba(${c.rgb}, 0.42)`;
      x.lineWidth = 1.2;
      const drops = Math.min(45, Math.round(28 * dens));
      for (let i = 0; i < drops; i++) {
        const rx = ((i * 53 + t * 90 * spd) % (W + 40)) - 20;
        const ry = ((i * 97 + t * 420 * spd) % (H + 40)) - 20;
        x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - 5, ry + 16); x.stroke();
      }
      x.restore();
    }

    if (/relampago|relâmpago|trovao|trovão|eletrico|elétrico/.test(p)) {
      const flash = Math.sin(t * 19 * spd) * Math.cos(t * 7.3);
      if (flash > 0.84) {
        x.save();
        x.fillStyle = `rgba(${c.rgb}, 0.16)`;
        x.fillRect(0, 0, W, H);
        x.strokeStyle = '#ffffff';
        x.shadowColor = c.hex;
        x.shadowBlur = 12;
        x.lineWidth = 2;
        let bx = W * (0.25 + (Math.sin(Math.floor(t * 8)) * 0.5 + 0.5) * 0.5), by = 0;
        x.beginPath(); x.moveTo(bx, by);
        for (let s = 0; s < 5; s++) {
          bx += Math.sin(t * 50 + s * 9) * 26;
          by += H * 0.14;
          x.lineTo(bx, by);
        }
        x.stroke();
        x.restore();
      }
    }

    if (/equalizador|som|musica|música|grave|audio|áudio/.test(p)) {
      x.save();
      const bars = 22, bw = (W * 0.72) / bars, startX = W * 0.14;
      for (let i = 0; i < bars; i++) {
        const bh = (0.2 + 0.8 * Math.abs(Math.sin(t * 6 * spd + i * 0.55))) * (H * 0.08);
        x.fillStyle = i % 2 ? c.hex : c2.hex;
        x.globalAlpha = 0.75;
        x.fillRect(startX + i * bw, H - Math.round(W * 0.075) - bh, bw * 0.65, bh);
      }
      x.restore();
    }

    if (/varredura|scanline|scanner|feixe/.test(p)) {
      x.save();
      x.globalCompositeOperation = 'screen';
      const sy = ((t * spd * 0.42) % 1) * H;
      const sg = x.createLinearGradient(0, sy - 22, 0, sy + 22);
      sg.addColorStop(0, `rgba(${c.rgb}, 0)`);
      sg.addColorStop(0.5, `rgba(${c.rgb}, 0.48)`);
      sg.addColorStop(1, `rgba(${c.rgb}, 0)`);
      x.fillStyle = sg;
      x.fillRect(0, sy - 22, W, 44);
      x.strokeStyle = '#ffffff';
      x.globalAlpha = 0.55;
      x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(0, sy); x.lineTo(W, sy); x.stroke();
      x.restore();
    }

    if (/holofote|foco|vinheta/.test(p)) {
      x.save();
      const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.7);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.62)');
      x.fillStyle = vg;
      x.fillRect(0, 0, W, H);
      x.restore();
    }
  }

  function drawStyledLogo(x, W, H, t, fx) {
    const lPos = el('logoPos').value;
    if (!app.logo || lPos === 'off') return;

    const lw = Math.round(W * (+el('logoSize').value / 100));
    const lh = Math.round(lw * (app.logo.height / app.logo.width));
    const pad = Math.round(W * 0.04);
    let lx = W - lw - pad, ly = pad + (fx === 'tactical_hud' || fx === 'sniper_drone' ? Math.round(W * 0.045) : 0);
    if (lPos === 'tl') { lx = pad; ly = pad + Math.round(W * 0.07); }
    if (lPos === 'br') { lx = W - lw - pad; ly = H - lh - pad - Math.round(W * 0.05); }
    if (lPos === 'bl') { lx = pad; ly = H - lh - pad - Math.round(W * 0.05); }

    const style = el('logoFx').value;
    const bright = +el('logoBright').value || 100;
    const col = el('logoColor').value || '#00f0ff';
    const pulse = 0.6 + 0.4 * Math.sin(t * 2.4);

    x.save();

    if (style === 'banner_hud' || style === 'plasma_dual') {
      x.fillStyle = 'rgba(3, 9, 15, 0.82)';
      x.shadowColor = col;
      x.shadowBlur = Math.round(6 + 7 * pulse);
      x.strokeStyle = col;
      x.lineWidth = style === 'plasma_dual' ? 2 : 1.4;
      x.beginPath();
      if (x.roundRect) x.roundRect(lx - 4, ly - 4, lw + 8, lh + 8, 6);
      else x.rect(lx - 4, ly - 4, lw + 8, lh + 8);
      x.fill();
      x.stroke();
      x.shadowBlur = 0;

      if (style === 'plasma_dual') {
        x.strokeStyle = '#ff9d3b';
        x.lineWidth = 1;
        x.setLineDash([8, 6]);
        x.lineDashOffset = -t * 36;
        x.strokeRect(lx - 7, ly - 7, lw + 14, lh + 14);
        x.setLineDash([]);
      } else {
        x.fillStyle = '#ff9d3b';
        x.fillRect(lx - 4, ly - 2, 2.5, lh + 4);
      }
    }

    x.filter = `brightness(${bright}%) contrast(${bright > 105 ? 112 : 100}%)`;
    x.globalAlpha = 0.96;
    x.drawImage(app.logo, lx, ly, lw, lh);
    x.filter = 'none';

    if (style === 'banner_hud' || style === 'plasma_dual' || style === 'holo_scan') {
      if (style === 'holo_scan') {
        x.fillStyle = 'rgba(0, 240, 255, 0.16)';
        for (let sy = ly; sy < ly + lh; sy += 4) x.fillRect(lx, sy, lw, 1.5);
      }
      x.save();
      x.beginPath();
      x.rect(lx, ly, lw, lh);
      x.clip();
      const sweep = ((t * 0.65) % 1.8) - 0.4;
      const sx = lx + sweep * lw;
      const lg = x.createLinearGradient(sx - 12, ly, sx + 12, ly + lh);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.5, 'rgba(255,255,255,0.38)');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      x.globalCompositeOperation = 'screen';
      x.fillStyle = lg;
      x.fillRect(lx, ly, lw, lh);
      x.restore();
    } else if (style === 'corners') {
      const cL = Math.max(6, Math.round(Math.min(lw, lh) * 0.22));
      x.strokeStyle = col;
      x.lineWidth = 1.6;
      x.shadowColor = col;
      x.shadowBlur = 6;
      x.beginPath();
      x.moveTo(lx - 3, ly - 3 + cL); x.lineTo(lx - 3, ly - 3); x.lineTo(lx - 3 + cL, ly - 3);
      x.moveTo(lx + lw + 3 - cL, ly - 3); x.lineTo(lx + lw + 3, ly - 3); x.lineTo(lx + lw + 3, ly - 3 + cL);
      x.moveTo(lx - 3, ly + lh + 3 - cL); x.lineTo(lx - 3, ly + lh + 3); x.lineTo(lx - 3 + cL, ly + lh + 3);
      x.moveTo(lx + lw + 3 - cL, ly + lh + 3); x.lineTo(lx + lw + 3, ly + lh + 3); x.lineTo(lx + lw + 3, ly + lh + 3 - cL);
      x.stroke();
    } else if (style === 'orbital') {
      const cx = lx + lw / 2, cy = ly + lh / 2, r = Math.hypot(lw, lh) * 0.56;
      x.translate(cx, cy);
      x.rotate(t * 1.1);
      x.strokeStyle = col;
      x.lineWidth = 1.6;
      x.setLineDash([6, 5]);
      x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.stroke();
      x.setLineDash([]);
      x.fillStyle = '#ff9d3b';
      x.beginPath(); x.arc(r, 0, 3, 0, Math.PI * 2); x.arc(-r, 0, 3, 0, Math.PI * 2); x.fill();
    } else if (style === 'glow') {
      x.strokeStyle = col;
      x.globalAlpha = 0.45 * pulse;
      x.lineWidth = 1.2;
      x.strokeRect(lx - 2, ly - 2, lw + 4, lh + 4);
    }

    x.restore();
  }

  function renderCanvas(x, W, H, t) {
    const fx = el('fxMode').value;
    const zBase = +el('zoom').value / 100;
    const isAnim = app.playing || app.recording;
    const zAnim = isAnim ? (1 + 0.08 * Math.sin(t * 1.6)) : 1;
    const offX = (+el('panX').value / 100) * (W * 0.5);
    const offY = (+el('panY').value / 100) * (H * 0.5);
    const media = getMedia();

    x.save();
    x.fillStyle = '#03080e'; x.fillRect(0, 0, W, H);

    if (fx === 'tactical_hud') {
      x.strokeStyle = 'rgba(0,240,255,0.12)';
      for (let i = 0; i < W; i += 24) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
      for (let j = 0; j < H; j += 24) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
      drawPromptFx(x, W, H, t);
      drawJarvisVisor(x, W, H, t, zBase * zAnim, offX, offY);
      x.font = `700 ${Math.round(W * 0.024)}px "JetBrains Mono", monospace`;
      x.fillStyle = '#00f0ff'; x.textAlign = 'right';
      x.fillText('[HUD·OK // 24/7]', W - Math.round(W * 0.04), Math.round(W * 0.055));
    } else if (fx === 'holo') {
      drawPromptFx(x, W, H, t);
      drawJarvisVisor(x, W, H, t, zBase * zAnim, offX, offY);
    } else if (fx === 'starwars') {
      drawPromptFx(x, W, H, t);
      drawStarWarsHolo(x, W, H, t, zBase * zAnim, offX, offY);
    } else {
      x.filter = el('filter').value;
      if (media) drawCover(x, media, 0, 0, W, H, zBase * zAnim, offX, offY);
      else {
        x.strokeStyle = 'rgba(0,240,255,0.16)';
        for (let i = 0; i < W; i += 28) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
        for (let j = 0; j < H; j += 28) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
      }
      x.filter = 'none';
      drawPromptFx(x, W, H, t);

      const g = x.createLinearGradient(0, H * 0.45, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(2,5,9,0.85)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);

      if (fx === 'matrix') {
        const F = Math.round(W / 24), cols = Math.ceil(W / F); x.font = F + 'px monospace';
        for (let i = 0; i < cols; i++) {
          const r = Math.sin(i * 91.7) * 0.5 + 0.5, y0 = (t * (0.25 + r * 0.5) * H + r * H * 3) % (H + 8 * F);
          for (let j = 0; j < 8; j++) {
            const y = y0 - j * F; if (y < 0 || y > H) continue;
            x.globalAlpha = (1 - j / 8) * 0.55; x.fillStyle = j ? '#19e06b' : '#ffffff';
            x.fillText('01ｱｲｳｴｵｶ'[(i * 7 + j + Math.floor(t * 6)) % 8], i * F, y);
          }
        }
        x.globalAlpha = 1;
      }

      if (fx === 'shine') {
        const sx = ((t * 0.5) % 1.6 - 0.3) * W;
        const sg = x.createLinearGradient(sx, 0, sx + W * 0.3, H * 0.3);
        sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.24)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = sg; x.fillRect(0, 0, W, H);
      }

      if (fx === 'smartbox' || fx === 'matrix') {
        const m = Math.round(W * 0.032), L = Math.round(W * 0.065), col = fx === 'matrix' ? '#19e06b' : '#00f0ff';
        x.strokeStyle = col; x.lineWidth = Math.max(2, W * 0.005);
        x.beginPath();
        x.moveTo(m, m + L); x.lineTo(m, m); x.lineTo(m + L, m);
        x.moveTo(W - m - L, m); x.lineTo(W - m, m); x.lineTo(W - m, m + L);
        x.moveTo(m, H - m - L); x.lineTo(m, H - m); x.lineTo(m + L, H - m);
        x.moveTo(W - m - L, H - m); x.lineTo(W - m, H - m); x.lineTo(W - m, H - m - L);
        x.stroke();
      } else if (fx === 'sniper_drone') {
        const cx = W / 2, cy = H / 2, r = Math.min(W, H) * 0.22;
        x.strokeStyle = 'rgba(25, 224, 107, 0.65)';
        x.lineWidth = 1.4;
        x.beginPath();
        x.arc(cx, cy, r, 0, Math.PI * 2);
        x.moveTo(cx - r * 1.4, cy); x.lineTo(cx - r * 0.4, cy);
        x.moveTo(cx + r * 0.4, cy); x.lineTo(cx + r * 1.4, cy);
        x.moveTo(cx, cy - r * 1.4); x.lineTo(cx, cy - r * 0.4);
        x.moveTo(cx, cy + r * 0.4); x.lineTo(cx, cy + r * 1.4);
        x.stroke();
        // Réguas laterais de altitude
        for (let k = -4; k <= 4; k++) {
          const yy = cy + k * (H * 0.07);
          x.fillStyle = k === 0 ? '#ff3b30' : 'rgba(25,224,107,0.6)';
          x.fillRect(W * 0.05, yy, k % 2 === 0 ? 14 : 7, 1.5);
          x.fillRect(W * 0.95 - (k % 2 === 0 ? 14 : 7), yy, k % 2 === 0 ? 14 : 7, 1.5);
        }
        x.font = `700 ${Math.round(W * 0.022)}px "JetBrains Mono", monospace`;
        x.fillStyle = '#19e06b'; x.textAlign = 'right';
        x.fillText(`ALT ${(120 + Math.sin(t)*4).toFixed(1)}m · LOCK`, W - Math.round(W * 0.04), Math.round(W * 0.055));
      } else if (fx === 'vhs_pirate') {
        x.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 1.5);
        const barY = (t * 95) % H;
        x.fillStyle = 'rgba(255, 255, 255, 0.12)';
        x.fillRect(0, barY, W, 14);
        x.strokeStyle = 'rgba(255, 59, 48, 0.45)';
        x.lineWidth = 2;
        x.strokeRect(4, 4, W - 8, H - 8);
        x.font = `700 ${Math.round(W * 0.024)}px "JetBrains Mono", monospace`;
        x.fillStyle = '#ff4d3b'; x.textAlign = 'right';
        x.fillText(Math.sin(t * 5) > 0 ? '● REC VHS' : '  REC VHS', W - Math.round(W * 0.045), Math.round(W * 0.058));
      } else if (fx === 'cyber_portal') {
        const m = Math.round(W * 0.03), cut = Math.round(W * 0.06);
        x.strokeStyle = '#ff2a85'; x.shadowColor = '#ff2a85'; x.shadowBlur = 8; x.lineWidth = 2.2;
        x.beginPath();
        x.moveTo(m + cut, m); x.lineTo(W - m - cut, m); x.lineTo(W - m, m + cut);
        x.lineTo(W - m, H - m - cut); x.lineTo(W - m - cut, H - m); x.lineTo(m + cut, H - m);
        x.lineTo(m, H - m - cut); x.lineTo(m, m + cut); x.closePath();
        x.stroke();
        x.shadowBlur = 0;
        x.strokeStyle = '#00f0ff'; x.lineWidth = 1;
        x.strokeRect(m + 6, m + 6, W - (m + 6) * 2, H - (m + 6) * 2);
      }
    }

    const badge = el('txtBadge').value.trim();
    if (badge) {
      const m = Math.round(W * 0.04), fz = Math.round(W * 0.028);
      x.font = `700 ${fz}px "JetBrains Mono", monospace`;
      const bw = x.measureText(badge).width + fz * 1.3;
      x.fillStyle = 'rgba(4, 10, 18, 0.85)'; x.strokeStyle = 'rgba(255, 157, 59, 0.7)'; x.lineWidth = 1.5;
      x.beginPath(); if (x.roundRect) x.roundRect(m, m, bw, fz * 1.75, 6); else x.rect(m, m, bw, fz * 1.75);
      x.fill(); x.stroke(); x.fillStyle = '#ff9d3b'; x.textAlign = 'left'; x.textBaseline = 'middle';
      x.fillText(badge, m + fz * 0.65, m + fz * 0.9);
    }

    drawStyledLogo(x, W, H, t, fx);

    let txt = el('txtMain').value.trim();
    if (txt) {
      const anim = el('txtAnim') ? el('txtAnim').value : 'none';
      const font = el('txtFont').value;
      let size = Math.round(+el('txtSize').value * (W / GD[app.fmt][0]));
      let px = (+el('txtX').value / 100) * W, py = (+el('txtY').value / 100) * H;

      x.save();
      if (isAnim && anim === 'typewriter') {
        const prog = Math.min(1, (t % 4.5) / 1.8);
        const chars = Math.max(1, Math.floor(txt.length * prog));
        txt = txt.slice(0, chars) + (prog < 1 && Math.sin(t * 16) > 0 ? '_' : '');
      } else if (isAnim && anim === 'pulse') {
        const sc = 1 + 0.045 * Math.sin(t * 4.2);
        x.translate(px, py); x.scale(sc, sc); x.translate(-px, -py);
        x.shadowColor = el('txtColor').value;
        x.shadowBlur = 10 + 8 * Math.sin(t * 4.2);
      } else if (isAnim && anim === 'slide') {
        const p = Math.min(1, (t % 4.5) / 0.75);
        const ease = 1 - Math.pow(1 - p, 3);
        py += (1 - ease) * (H * 0.08);
        x.globalAlpha = ease;
      } else if (isAnim && anim === 'glitch') {
        if (Math.sin(t * 14) > 0.78) {
          px += Math.sin(t * 95) * 5;
          x.shadowColor = '#ff2a85';
          x.shadowBlur = 8;
        }
      }

      x.font = `800 ${size}px "${font}", Impact, sans-serif`;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = el('txtColor').value;
      x.lineWidth = Math.max(2, size * 0.09); x.strokeStyle = 'rgba(0,0,0,0.88)';
      const words = txt.split(' '), lines = []; let cur = '';
      for (const w of words) {
        const test = cur ? cur + ' ' + w : w;
        if (x.measureText(test).width > W * 0.86 && cur) { lines.push(cur); cur = w; } else cur = test;
      }
      if (cur) lines.push(cur);
      const lh = size * 1.12, sy = py - ((lines.length - 1) * lh) / 2;
      lines.forEach((ln, i) => { x.strokeText(ln, px, sy + i * lh); x.fillText(ln, px, sy + i * lh); });
      x.restore();
    }

    const url = el('shareUrl').value.trim();
    if (url) {
      const clean = '🔗 ' + url.replace(/^https?:\/\//, '');
      let fz = Math.round(W * 0.025);
      x.font = `700 ${fz}px "JetBrains Mono", monospace`;
      while (x.measureText(clean).width > W * 0.92 && fz > 9) {
        fz--;
        x.font = `700 ${fz}px "JetBrains Mono", monospace`;
      }
      x.textAlign = 'center'; x.fillStyle = '#ff9d3b';
      x.fillText(clean, W / 2, H - Math.round(W * 0.04));
    }
    x.restore();
  }

  function traceVisor(x, px, py, vw, vh, fy) {
    const cx = px + vw / 2, curve = vh * 0.08;
    x.beginPath();
    x.moveTo(px + 14, py + fy); x.quadraticCurveTo(cx, py + fy + curve, px + vw - 14, py + fy);
    x.lineTo(px + vw, py + fy + 14); x.lineTo(px + vw, py + vh + fy - 14); x.lineTo(px + vw - 14, py + vh + fy);
    x.quadraticCurveTo(cx, py + vh + fy - curve, px + 14, py + vh + fy);
    x.lineTo(px, py + vh + fy - 14); x.lineTo(px, py + fy + 14); x.closePath();
  }

  function drawJarvisVisor(x, W, H, t, zoom, ox, oy) {
    const media = getMedia(), fy = Math.sin(t * 2.5) * (H * 0.012);
    const px = W * 0.06, py = H * 0.16, vw = W - px * 2, vh = H * 0.62, cx = W / 2, cy = py + vh / 2 + fy, curve = vh * 0.08;
    traceVisor(x, px, py, vw, vh, fy); x.fillStyle = 'rgba(4, 24, 48, 0.85)'; x.fill();
    x.save(); traceVisor(x, px + 5, py + 5, vw - 10, vh - 10, fy); x.clip();
    if (media) {
      x.filter = el('filter').value; drawCover(x, media, px, py + fy, vw, vh, zoom, ox, oy); x.filter = 'none';
      x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgba(0, 175, 255, 0.24)'; x.fillRect(px, py + fy, vw, vh);
      x.globalCompositeOperation = 'source-over';
    }
    x.fillStyle = 'rgba(0, 240, 255, 0.12)';
    const off = (t * 26) % 6;
    for (let y = py + fy + off; y < py + vh + fy; y += 6) x.fillRect(px, y, vw, 2);
    x.restore();
    const rad = Math.min(vw, vh) * 0.32;
    x.save(); x.translate(cx, cy); x.strokeStyle = 'rgba(0, 235, 255, 0.45)'; x.lineWidth = 2;
    x.beginPath(); x.arc(0, 0, rad, 0, Math.PI * 2); x.stroke();
    x.rotate(t * 0.6); x.setLineDash([4, 8]); x.lineWidth = 4;
    x.beginPath(); x.arc(0, 0, rad * 0.82, 0, Math.PI * 2); x.stroke(); x.restore();
    x.strokeStyle = '#00eaff'; x.lineWidth = 2.5;
    traceVisor(x, px, py, vw, vh, fy); x.stroke();
    const by = py + vh + fy - curve * 0.45;
    x.fillStyle = '#00f0ff'; x.beginPath(); x.arc(cx, by, 9, 0, Math.PI * 2); x.fill();
    x.fillRect(cx - vw * 0.15, by + 5, vw * 0.3, 4);
  }

  function drawStarWarsHolo(x, W, H, t, zoom, ox, oy) {
    const media = getMedia(), fy = Math.sin(t * 2.6) * (H * 0.012), flicker = 0.82 + 0.18 * Math.sin(t * 28) * Math.cos(t * 11);
    const px = W * 0.06, py = H * 0.15, vw = W - px * 2, vh = H * 0.64, cx = W / 2, cy = py + vh / 2 + fy, curve = vh * 0.08;
    const baseY = py + vh + fy - curve * 0.45;
    traceVisor(x, px, py, vw, vh, fy); x.fillStyle = 'rgba(2, 14, 28, 0.92)'; x.fill();
    x.save(); traceVisor(x, px + 5, py + 5, vw - 10, vh - 10, fy); x.clip();
    const cone = x.createLinearGradient(cx, baseY, cx, py + fy);
    cone.addColorStop(0, `rgba(0, 240, 255, ${0.44 * flicker})`);
    cone.addColorStop(0.6, `rgba(0, 150, 255, ${0.16 * flicker})`);
    cone.addColorStop(1, 'rgba(0, 100, 255, 0.02)');
    x.fillStyle = cone; x.beginPath(); x.moveTo(cx - vw * 0.08, baseY); x.lineTo(cx + vw * 0.08, baseY);
    x.lineTo(px + vw, py + fy); x.lineTo(px, py + fy); x.closePath(); x.fill();
    if (media) {
      const glitchX = (Math.sin(t * 47) > 0.92) ? (Math.sin(t * 130) * 6) : 0;
      x.save(); x.globalAlpha = 0.8 * flicker;
      x.filter = 'grayscale(100%) contrast(1.45) brightness(1.15)';
      x.globalCompositeOperation = 'screen';
      drawCover(x, media, px, py + fy, vw, vh, zoom, ox + glitchX, oy);
      x.globalAlpha = 0.32 * flicker;
      drawCover(x, media, px + 3, py + fy, vw, vh, zoom, ox - glitchX, oy);
      x.filter = 'none'; x.globalCompositeOperation = 'multiply'; x.fillStyle = '#38d6ff'; x.fillRect(px, py + fy, vw, vh);
      x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgba(0, 195, 255, 0.35)'; x.fillRect(px, py + fy, vw, vh);
      x.restore();
    }
    x.fillStyle = 'rgba(0, 10, 22, 0.38)';
    const scanOff = (t * 22) % 4;
    for (let y = py + fy + scanOff; y < py + vh + fy; y += 4) x.fillRect(px, y, vw, 1.5);
    const waveY = (py + vh + fy) - ((t * 0.45) % 1) * vh;
    const wg = x.createLinearGradient(0, waveY - 18, 0, waveY + 18);
    wg.addColorStop(0, 'rgba(0, 240, 255, 0)'); wg.addColorStop(0.5, 'rgba(160, 250, 255, 0.38)'); wg.addColorStop(1, 'rgba(0, 240, 255, 0)');
    x.fillStyle = wg; x.fillRect(px, waveY - 18, vw, 36); x.restore();
    const rad = Math.min(vw, vh) * 0.34;
    x.save(); x.translate(cx, cy); x.strokeStyle = 'rgba(0, 235, 255, 0.32)'; x.lineWidth = 1.5;
    x.beginPath(); x.arc(0, 0, rad, 0, Math.PI * 2); x.stroke();
    x.rotate(t * 0.55); x.setLineDash([3, 9]); x.lineWidth = 3.5;
    x.beginPath(); x.arc(0, 0, rad * 0.85, 0, Math.PI * 2); x.stroke(); x.restore();
    x.strokeStyle = '#00eaff'; x.lineWidth = 2.5;
    traceVisor(x, px, py, vw, vh, fy); x.stroke();
    x.fillStyle = '#b8fbff'; x.beginPath(); x.arc(cx, baseY, 8, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#00eaff'; x.fillRect(cx - vw * 0.16, baseY + 5, vw * 0.32, 4);
  }

  window.setMobTab = function(tab, btn) {
    document.querySelectorAll('#mobTabs button').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const c1 = el('colMidia'), c3 = el('colShare');
    if (!c1 || !c3) return;
    if (tab === 'all') { c1.classList.remove('mob-hide'); c3.classList.remove('mob-hide'); }
    else if (tab === 'midia') { c1.classList.remove('mob-hide'); c3.classList.add('mob-hide'); }
    else if (tab === 'share') { c1.classList.add('mob-hide'); c3.classList.remove('mob-hide'); }
  };

  function moveTextToPoint(clientX, clientY) {
    const r = cv.getBoundingClientRect();
    el('txtX').value = Math.min(90, Math.max(10, Math.round(((clientX - r.left) / r.width) * 100)));
    el('txtY').value = Math.min(92, Math.max(10, Math.round(((clientY - r.top) / r.height) * 100)));
    window.upd();
  }

  let drag = false;
  cv.onmousedown = () => drag = true;
  window.onmouseup = () => { if (drag) { drag = false; window.saveSnap(); } };
  cv.onmousemove = e => { if (drag) moveTextToPoint(e.clientX, e.clientY); };

  cv.addEventListener('touchstart', e => {
    if (e.touches && e.touches[0]) { drag = true; moveTextToPoint(e.touches[0].clientX, e.touches[0].clientY); }
  }, { passive: true });
  cv.addEventListener('touchmove', e => {
    if (!drag || !e.touches || !e.touches[0]) return;
    e.preventDefault();
    moveTextToPoint(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });
  cv.addEventListener('touchend', () => { if (drag) { drag = false; window.saveSnap(); } });

  window.togglePlay = function() {
    if (app.recording) return;
    app.playing = !app.playing;
    el('btnPlay').textContent = app.playing ? '⏸ Pausar' : '▶ Animar';
    if (app.playing) {
      app.t0 = performance.now();
      (function loop() {
        if (!app.playing) return;
        renderCanvas(ctx, cv.width, cv.height, (performance.now() - app.t0) / 1000);
        app.raf = requestAnimationFrame(loop);
      })();
    } else { cancelAnimationFrame(app.raf); window.upd(); }
  };

  const IA_LIST = [
    { b: '● AO VIVO • SMARTBOX', t: 'SINTONIZE AGORA NA BRUTE_MAN TV', c: '🔥 Tá rolando agora na Smartbox! Dá o play direto no canal:', fx: 'raio laser rosa corta a tela' },
    { b: '⚡ DESTAQUE DO DIA', t: 'VOCÊ PRECISA VER ISSO HOJE', c: '🚀 Separei esse conteúdo direto da grade 24h. Clica e confere:', fx: 'pulso radar azul' },
    { b: '🔊 ENTRETENIMENTO RAIZ', t: 'SOM PESADO & TRANSMISSÃO 24/7', c: '🎧 Abre o som e entra na sala com a gente agora:', fx: 'brasas laranja subindo' }
  ];
  let iaIdx = 0;

  window.aiChefRun = async function() {
    const topic = el('aiTopic').value.trim();
    const url = el('shareUrl').value.trim() || 'https://bruto-man.github.io/brute_man_tv/';

    if (!app.apiKey) {
      const p = IA_LIST[iaIdx++ % IA_LIST.length];
      el('txtBadge').value = p.b;
      el('txtMain').value = topic ? topic.toUpperCase() : p.t;
      if (!el('fxPrompt').value.trim()) el('fxPrompt').value = p.fx;
      window.buildCopy(p.c);
      window.saveSnap(); window.upd();
      setMsg('✨ Gerado no modo offline grátis! (Clique em 🔑 API Gemini para conectar sua chave)');
      return;
    }

    const btn = el('btnAi');
    btn.disabled = true; btn.textContent = '⏳...';
    setMsg('🧠 Chefe de Projetos Gemini elaborando chamada e efeitos...');
    try {
      const seedVar = Math.floor(Math.random() * 9999);
      const sysVar = `Você é o Chefe de Projetos criativo da BRUTE_MAN TV (estilo cyber, tático, raiz, direto ao ponto, formato ${app.fmt}).
Crie uma variação criativa inédita (semente #${seedVar}) e responda APENAS um JSON válido sem markdown com as chaves:
{"badge":"SELO CURTO MAIÚSCULO","titulo":"TÍTULO CURTO IMPACTO","legenda":"texto envolvente de 2 linhas com emojis para redes sociais","fx":"comando visual curto","narracao":"frase curta de impacto falada em portugues de ate 12 palavras para locucao","flow_prompt":"detailed cinematic Veo video generation prompt in English, 8 seconds, ${app.fmt} aspect ratio, dark cyberpunk high-contrast lighting, with Portuguese dialogue line","anim":"typewriter|pulse|slide|glitch","cor":"#hex"}
Pedido do usuário: ${topic || el('txtMain').value}`;
      const raw = await callGeminiText(sysVar);
      const cleanJson = raw.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      if (parsed.badge) el('txtBadge').value = parsed.badge;
      if (parsed.titulo) el('txtMain').value = parsed.titulo.toUpperCase();
      if (parsed.fx) el('fxPrompt').value = parsed.fx;
      if (parsed.anim && el('txtAnim')) el('txtAnim').value = parsed.anim;
      if (parsed.cor) {
        app.aiFxRecipe = { fx: parsed.fx || '', cor: parsed.cor, cor2: '#ff9d3b', velocidade: 1.35, intensidade: 1.1 };
      }
      if (parsed.narracao && el('ttsText')) el('ttsText').value = parsed.narracao;
      if (parsed.flow_prompt && el('flowPromptBox')) el('flowPromptBox').value = parsed.flow_prompt;
      el('postCopy').value = `${parsed.legenda}\n\n👉 *${el('txtMain').value}*\n🔗 Acesse direto: ${url}`;
      window.saveSnap(); window.upd();
      if (!app.playing) window.togglePlay();
      recordPromptInCatalog(topic || el('txtMain').value, 'Chefe IA Gemini', app.fmt);
      setMsg('✅ Chefe de Projetos Gemini gerou variação única de título, FX e legenda!');
    } catch (err) {
      const detail = err && err.message ? ` (${err.message.slice(0, 75)})` : '';
      setMsg(`⚠️ Falha na chave Gemini${detail}. Usando modo local.`);
    } finally {
      btn.disabled = false; btn.textContent = '🧠 Chefe IA';
    }
  };


  async function callGeminiText(promptText) {
    const key = (app.apiKey || '').trim();
    if (!key) throw new Error('NO_KEY');
    const models = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
    const isNewFmt = key.startsWith('AQ.');
    let lastErr = '';
    for (const mdl of models) {
      const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`;
      const attempts = isNewFmt
        ? [
            { url: baseUrl, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key } },
            { url: `${baseUrl}?key=${encodeURIComponent(key)}`, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key } }
          ]
        : [
            { url: `${baseUrl}?key=${encodeURIComponent(key)}`, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key } }
          ];
      for (const att of attempts) {
        try {
          const res = await fetch(att.url, {
            method: 'POST',
            headers: att.headers,
            body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
          });
          const data = await res.json();
          if (res.ok) {
            const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            if (raw) return raw;
          } else {
            lastErr = (data && data.error && data.error.message) ? `${res.status}: ${data.error.message}` : `HTTP ${res.status}`;
          }
        } catch (netErr) {
          lastErr = netErr && netErr.message ? netErr.message : 'Rede/CORS';
        }
      }
    }
    throw new Error(lastErr || 'Falha na API Gemini');
  }

  window.aiPromptFxRun = async function() {
    const promptTxt = el('fxPrompt').value.trim();
    if (!promptTxt) return setMsg('Digite uma ideia no campo acima (ex: tempestade neon com raios).');
    if (!app.apiKey) {
      window.upd();
      if (!app.playing) window.togglePlay();
      return setMsg('⚡ Efeito local aplicado! (Conecte sua 🔑 API Gemini para interpretações avançadas)');
    }
    const btn = el('btnAiFx');
    btn.disabled = true; btn.textContent = '⏳';
    setMsg('✨ Traduzindo seu prompt para receita visual leve...');
    try {
      const q = `Converta o pedido visual abaixo em uma receita JSON leve para Canvas 2D (sem markdown):
{"fx":"palavras-chave entre: laser, brasas, radar, glitch, chuva, relampago, equalizador, holofote","cor":"#hex","cor2":"#hex","velocidade":1.3,"intensidade":1.1,"anim":"none|typewriter|pulse|slide|glitch"}
Pedido: ${promptTxt}`;
      const raw = await callGeminiText(q);
      const rec = JSON.parse(raw.replace(/```json|```/g, '').trim());
      app.aiFxRecipe = rec;
      if (rec.anim && el('txtAnim')) el('txtAnim').value = rec.anim;
      window.upd();
      if (!app.playing) window.togglePlay();
      recordPromptInCatalog(promptTxt, 'Prompt FX Canvas', app.fmt);
      setMsg('✨ Receita IA aplicada em tempo real! (Super leve)');
    } catch (e) {
      window.upd();
      const detail = e && e.message ? ` (${e.message.slice(0, 65)})` : '';
      setMsg(`⚠️ Erro na API${detail}; aplicado interpretador local.`);
    } finally {
      btn.disabled = false; btn.textContent = '✨ IA FX';
    }
  };

  window.buildCopy = function(intro) {
    const t = el('txtMain').value.trim();
    const u = el('shareUrl').value.trim() || 'https://bruto-man.github.io/brute_man_tv/';
    el('postCopy').value = `${intro || '📺 Sintonize na BRUTE_MAN TV — Entretenimento Raiz:'}\n\n👉 *${t}*\n🔗 Acesse direto: ${u}`;
  };

  window.copyText = function() { navigator.clipboard.writeText(el('postCopy').value); setMsg('✅ Legenda + Link copiados!'); };

  window.copyImageClip = function() {
    renderCanvas(ctx, cv.width, cv.height, 0);
    cv.toBlob(async b => {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]);
        setMsg('✅ Arte HD copiada! Vá no post e aperte Ctrl + V para colar a imagem.');
      } catch (e) {
        window.exportPNG();
        setMsg('⚠️ Navegador bloqueou cópia direta; PNG gerado abaixo para baixar.');
      }
    }, 'image/png');
  };

  function createSafeMediaRecorder(stream, bps) {
    const want = el('recFmt') ? el('recFmt').value : 'mp4';
    const mp4Candidates = [
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4;codecs=avc1.42E01E',
      'video/mp4'
    ];
    const webmCandidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ];
    const ordered = want === 'mp4' ? mp4Candidates.concat(webmCandidates) : webmCandidates;
    const supported = ordered.filter(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
    for (const mime of supported) {
      try {
        const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bps });
        return { rec, mime };
      } catch (e) {}
    }
    try {
      const rec = new MediaRecorder(stream, { videoBitsPerSecond: bps });
      return { rec, mime: rec.mimeType || 'video/webm' };
    } catch (e) {
      const rec = new MediaRecorder(stream);
      return { rec, mime: rec.mimeType || 'video/webm' };
    }
  }

  function recordQuickBlob(durSec) {
    return new Promise(resolve => {
      if (!window.MediaRecorder) return resolve(null);
      if (app.mediaTainted) {
        setMsg('⚠️ Mídia externa bloqueia gravação no navegador (CORS). Use 🎥 Aba+Som (15s) ou suba o arquivo local.');
        return resolve(null);
      }
      if (app.playing) window.togglePlay();
      let baseStream;
      try {
        renderCanvas(ctx, cv.width, cv.height, 0);
        baseStream = cv.captureStream(30);
      } catch (taintErr) {
        app.mediaTainted = true;
        setMsg('⚠️ A imagem/vídeo atual veio sem CORS. Cole com Ctrl+V ou suba do PC para renderizar vídeo.');
        return resolve(null);
      }
      const audioMixer = buildMixedRecordingStream(baseStream, durSec);
      let created;
      try {
        created = createSafeMediaRecorder(audioMixer.stream, 4500000);
      } catch (recErr) {
        audioMixer.stopAudio();
        return resolve(null);
      }
      const { rec, mime } = created;
      const chunks = [];
      app.recording = true;
      if (app.vid && !app.vid.srcObject) {
        try { app.vid.currentTime = Math.max(0, Number(app.vidStart) || 0); app.vid.play().catch(() => {}); } catch (e) {}
      }
      rec.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      rec.onerror = () => {
        audioMixer.stopAudio();
        app.recording = false;
        window.upd();
        resolve(null);
      };
      rec.onstop = () => {
        audioMixer.stopAudio();
        app.recording = false;
        window.upd();
        const realMime = rec.mimeType || mime || 'video/webm';
        const blob = new Blob(chunks, { type: realMime });
        if (!blob.size) return resolve(null);
        const ext = realMime.includes('mp4') ? 'mp4' : 'webm';
        resolve({ blob, ext, mime: realMime });
      };
      try {
        rec.start(250);
      } catch (startErr) {
        audioMixer.stopAudio();
        app.recording = false;
        return resolve(null);
      }
      audioMixer.startAudio();
      const t0 = performance.now();
      (function step() {
        const elp = (performance.now() - t0) / 1000;
        renderCanvas(ctx, cv.width, cv.height, elp);
        if (elp < durSec) {
          requestAnimationFrame(step);
        } else {
          try { if (rec.state === 'recording') rec.requestData(); } catch (e) {}
          setTimeout(() => {
            try { if (rec.state !== 'inactive') rec.stop(); } catch (e) {}
          }, 90);
        }
      })();
    });
  }

  function canvasToBlobAsync(mime, quality) {
    return new Promise(resolve => {
      try {
        renderCanvas(ctx, cv.width, cv.height, 0);
        cv.toBlob(b => resolve(b), mime, quality);
      } catch (e) {
        resolve(null);
      }
    });
  }

  window.fireShareBundle = async function() {
    const btn = el('btnFireShare');
    const mode = el('shareMediaType').value;
    const text = el('postCopy').value;
    const url = el('shareUrl').value.trim() || 'https://bruto-man.github.io/brute_man_tv/';
    const title = el('txtMain').value.trim() || 'BRUTE_MAN TV';

    btn.disabled = true;
    navigator.clipboard.writeText(text).catch(() => {});

    try {
      let file = null;
      let blobUrl = null;

      if (mode === 'vid3') {
        setMsg('🎬 Gerando clipe rápido de 3s para embutir no compartilhamento...');
        const vid = await recordQuickBlob(3);
        if (vid && vid.blob) {
          file = new File([vid.blob], makeFileName(vid.ext), { type: vid.mime });
          blobUrl = URL.createObjectURL(vid.blob);
        }
      }

      if (!file) {
        const isJpg = (mode === 'jpg');
        const mime = isJpg ? 'image/jpeg' : 'image/png';
        const ext = isJpg ? 'jpg' : 'png';
        const b = await canvasToBlobAsync(mime, isJpg ? 0.90 : undefined);
        if (b) {
          file = new File([b], makeFileName(ext), { type: mime });
          blobUrl = URL.createObjectURL(b);
        }
      }

      // 1. Tenta disparar mídia + texto + link juntos via API nativa do sistema
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title, text, url });
          setMsg('✅ Disparo concluído com mídia e link embutidos!');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') { setMsg('Compartilhamento cancelado.'); return; }
        }
      }

      // 2. Fallback inteligente para Desktop: copia arte PNG no Ctrl+V + libera download imediato + copia legenda
      const pngBlob = await canvasToBlobAsync('image/png');
      if (pngBlob && navigator.clipboard && window.ClipboardItem) {
        try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]); } catch (e) {}
      }
      if (blobUrl && file) {
        if (app.outUrl) URL.revokeObjectURL(app.outUrl);
        app.outUrl = blobUrl;
        const isVid = file.type.startsWith('video/');
        el('out').innerHTML = isVid
          ? `<video src="${app.outUrl}" controls autoplay loop muted playsinline></video><a class="row" href="${app.outUrl}" download="${file.name}"><button type="button" class="p">⬇ Baixar ${file.name}</button></a>`
          : `<img src="${app.outUrl}"><a class="row" href="${app.outUrl}" download="${file.name}"><button type="button" class="g-btn">⬇ Baixar ${file.name}</button></a>`;
      }
      setMsg('🚀 Pacote pronto! Legenda+Link copiados, Arte no Ctrl+V e arquivo pronto abaixo.');
    } finally {
      btn.disabled = false;
    }
  };

  window.socialOpen = async function(net) {
    const txt = el('postCopy').value;
    const url = el('shareUrl').value.trim() || 'https://bruto-man.github.io/brute_man_tv/';
    const title = el('txtMain').value.trim() || 'BRUTE_MAN TV';

    // Copia texto+link e prepara a imagem na área de transferência para colar rápido no post
    navigator.clipboard.writeText(txt).catch(() => {});
    const pngBlob = await canvasToBlobAsync('image/png');
    if (pngBlob && navigator.clipboard && window.ClipboardItem) {
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]); } catch (e) {}
    }

    const encT = encodeURIComponent(txt);
    const encU = encodeURIComponent(url);
    const encTitle = encodeURIComponent(title);

    const map = {
      wa: `https://api.whatsapp.com/send?text=${encT}`,
      fb: `https://www.facebook.com/sharer/sharer.php?u=${encU}&quote=${encT}`,
      ig: `https://www.instagram.com/`,
      tt: `https://www.tiktok.com/creator-center/upload?from=upload`,
      sp: `https://affiliate.shopee.com.br/`,
      tg: `https://t.me/share/url?url=${encU}&text=${encTitle}`,
      x:  `https://twitter.com/intent/tweet?text=${encT}`,
      li: `https://www.linkedin.com/sharing/share-offsite/?url=${encU}`,
      pi: `https://pinterest.com/pin/create/button/?url=${encU}&description=${encT}`
    };

    if (['ig', 'tt', 'sp'].includes(net)) {
      window.exportPNG();
      setMsg('✅ Legenda+Link copiados e PNG baixado! Cole ou suba na janela aberta.');
    } else {
      setMsg('✅ Legenda+Link copiados (e arte no Ctrl+V) + rede aberta!');
    }
    window.open(map[net], '_blank', 'noopener');
  };

  window.exportPNG = function() {
    renderCanvas(ctx, cv.width, cv.height, 0);
    cv.toBlob(b => {
      if (app.outUrl) URL.revokeObjectURL(app.outUrl);
      app.outUrl = URL.createObjectURL(b);
      el('out').innerHTML = `<img src="${app.outUrl}"><a class="row" href="${app.outUrl}" download="${makeFileName('png')}"><button type="button" class="g-btn">⬇ Baixar PNG HD</button></a>`;
      setMsg('✅ PNG HD gerado na nitidez nativa!');
    }, 'image/png');
  };

  function pickVidMime() {
    const want = el('recFmt').value;
    const mp4 = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4'];
    const webm = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const list = want === 'mp4' ? mp4.concat(webm) : webm;
    return list.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  }

  window.exportVID = function() {
    if (!window.MediaRecorder) return setMsg('Navegador sem suporte a vídeo.');
    if (app.mediaTainted) {
      return setMsg('⚠️ Este vídeo/imagem externo bloqueia exportação direta (CORS). Clique em 🎥 Aba+Som ou suba arquivo local!');
    }
    if (app.recording) return;
    if (app.playing) window.togglePlay();

    const dur = Math.min(15, Math.max(1, +el('vidDur').value || 10));
    let baseStream;
    try {
      renderCanvas(ctx, cv.width, cv.height, 0);
      baseStream = cv.captureStream(30);
    } catch (taintErr) {
      app.mediaTainted = true;
      return setMsg('⚠️ Mídia externa sem CORS bloqueou captura do palco. Cole com Ctrl+V ou use 🎥 Aba+Som!');
    }

    const audioMixer = buildMixedRecordingStream(baseStream, dur);
    let created;
    try {
      created = createSafeMediaRecorder(audioMixer.stream, 6000000);
    } catch (recErr) {
      audioMixer.stopAudio();
      return setMsg('⚠️ Não foi possível iniciar gravador de vídeo neste navegador.');
    }
    const { rec, mime } = created;
    const chunks = [];

    app.recording = true;
    el('btnVid').disabled = true;
    el('recTm').classList.add('live');
    if (app.vid && !app.vid.srcObject) {
      try { app.vid.currentTime = Math.max(0, Number(app.vidStart) || 0); app.vid.play().catch(() => {}); } catch (e) {}
    }

    rec.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    rec.onerror = (ev) => {
      audioMixer.stopAudio();
      app.recording = false;
      el('btnVid').disabled = false;
      el('recTm').classList.remove('live');
      setMsg('⚠️ Erro durante a gravação do vídeo. Tente alternar MP4/WebM ou usar 🎥 Aba+Som.');
    };
    rec.onstop = () => {
      audioMixer.stopAudio();
      app.recording = false;
      el('btnVid').disabled = false;
      el('recTm').classList.remove('live');
      el('recTm').textContent = `00:${pad2(dur)}`;

      const realMime = rec.mimeType || mime || 'video/webm';
      const blob = new Blob(chunks, { type: realMime });
      if (!blob.size) {
        setMsg('⚠️ O navegador gerou 0 bytes. Tente trocar o seletor MP4 HD para WebM HD ao lado.');
        window.upd();
        return;
      }
      const ext = realMime.includes('mp4') ? 'mp4' : 'webm';
      if (app.outUrl) URL.revokeObjectURL(app.outUrl);
      app.outUrl = URL.createObjectURL(blob);
      const fname = makeFileName(ext);

      el('out').innerHTML = `<video src="${app.outUrl}" controls autoplay loop playsinline></video><a class="row" href="${app.outUrl}" download="${fname}"><button type="button" class="p">⬇ Baixar Vídeo HD ${dur}s (.${ext})</button></a>`;
      setMsg(`✅ Vídeo HD de ${dur}s (${(blob.size / 1048576).toFixed(2)} MB) pronto! Arquivo: ${fname}`);
      window.upd();
    };

    try {
      rec.start(250);
    } catch (startErr) {
      audioMixer.stopAudio();
      app.recording = false;
      el('btnVid').disabled = false;
      el('recTm').classList.remove('live');
      return setMsg('⚠️ Falha ao iniciar gravação. Tente WebM HD no seletor ao lado.');
    }

    audioMixer.startAudio();
    const t0 = performance.now();
    (function step() {
      const elp = (performance.now() - t0) / 1000;
      renderCanvas(ctx, cv.width, cv.height, elp);
      const sec = Math.min(dur, Math.floor(elp));
      el('recTm').textContent = `00:${pad2(sec)}`;
      setMsg(`🔴 Renderizando Vídeo HD... ${Math.min(dur, Math.ceil(elp))}/${dur}s`);
      if (elp < dur) {
        requestAnimationFrame(step);
      } else {
        try { if (rec.state === 'recording') rec.requestData(); } catch (e) {}
        setTimeout(() => {
          try { if (rec.state !== 'inactive') rec.stop(); } catch (e) {}
        }, 90);
      }
    })();
  };

  window.exportGIF = async function() {
    const dur = Math.min(15, Math.max(1, +el('vidDur').value || 10));
    const [W, H] = GD[app.fmt], fps = 10, N = Math.min(80, dur * fps);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true }), fr = [];
    for (let i = 0; i < N; i++) {
      renderCanvas(x, W, H, i / fps); fr.push(x.getImageData(0, 0, W, H).data);
      if (i % 5 === 0) { setMsg(`Gerando quadros GIF ${i}/${N}...`); await new Promise(r => setTimeout(r)); }
    }
    setMsg('Compactando GIF...'); await new Promise(r => setTimeout(r));
    if (app.outUrl) URL.revokeObjectURL(app.outUrl);
    app.outUrl = URL.createObjectURL(new Blob([encodeGIF(fr, W, H, fps)], { type: 'image/gif' }));
    el('out').innerHTML = `<img src="${app.outUrl}"><a class="row" href="${app.outUrl}" download="${makeFileName('gif')}"><button type="button" class="p">⬇ Baixar GIF (${dur}s)</button></a>`;
    setMsg(`✅ GIF de ${dur}s pronto!`);
  };

  function encodeGIF(fr, W, H, fps) {
    const sm = []; fr.forEach((d, k) => { if (k % 4 === 0) for (let i = 0; i < d.length; i += 160) sm.push([d[i], d[i+1], d[i+2]]); });
    let bx = [sm];
    while (bx.length < 256) {
      let bi = -1, br = -1;
      bx.forEach((b, i) => {
        if (b.length < 2) return;
        const mn = [255,255,255], mx = [0,0,0];
        for (const p of b) for (let c = 0; c < 3; c++) { if (p[c] < mn[c]) mn[c] = p[c]; if (p[c] > mx[c]) mx[c] = p[c]; }
        const rg = [mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]], s = Math.max(...rg) * b.length;
        if (s > br) { br = s; bi = i; b.ax = rg.indexOf(Math.max(...rg)); }
      });
      if (bi < 0) break;
      const b = bx[bi], ax = b.ax; b.sort((p, q) => p[ax] - q[ax]);
      const m = b.length >> 1; bx.splice(bi, 1, b.slice(0, m), b.slice(m));
    }
    const pal = bx.map(b => { const s = [0,0,0]; for (const p of b) { s[0]+=p[0]; s[1]+=p[1]; s[2]+=p[2]; } return s.map(v => Math.round(v / b.length)); });
    const ca = new Int16Array(32768).fill(-1);
    const near = (r, g, b) => {
      const k = (r >> 3) << 10 | (g >> 3) << 5 | (b >> 3); let v = ca[k];
      if (v < 0) { let bd = 1e9; for (let i = 0; i < pal.length; i++) { const q = pal[i], e = (q[0]-r)**2 + (q[1]-g)**2 + (q[2]-b)**2; if (e < bd) { bd = e; v = i; } } ca[k] = v; }
      return v;
    };
    const o = [], w = v => o.push(v & 255, v >> 8 & 255), asc = s => [...s].map(c => c.charCodeAt(0));
    o.push(...asc('GIF89a')); w(W); w(H); o.push(0xF7, 0, 0);
    for (let i = 0; i < 256; i++) { const q = pal[i] || [0,0,0]; o.push(q[0], q[1], q[2]); }
    o.push(0x21, 0xFF, 0x0B, ...asc('NETSCAPE2.0'), 3, 1, 0, 0, 0);
    const dl = Math.round(100 / fps);
    for (const d of fr) {
      o.push(0x21, 0xF9, 4, 0, dl & 255, dl >> 8, 0, 0, 0x2C, 0, 0, 0, 0); w(W); w(H); o.push(0, 8);
      const ix = new Uint8Array(W * H);
      for (let i = 0, j = 0; j < ix.length; i += 4, j++) ix[j] = near(d[i], d[i+1], d[i+2]);
      let sz = 9, nx = 258, mp = new Map(), z = [], cur = 0, bt = 0;
      const put = c => { cur |= c << bt; bt += sz; while (bt >= 8) { z.push(cur & 255); cur >>>= 8; bt -= 8; } };
      put(256); let pre = ix[0];
      for (let i = 1; i < ix.length; i++) {
        const k = ix[i], key = pre * 256 + k, v = mp.get(key);
        if (v !== undefined) { pre = v; continue; }
        put(pre);
        if (nx === 4096) { put(256); mp.clear(); nx = 258; sz = 9; } else { if (nx >= (1 << sz)) sz++; mp.set(key, nx++); }
        pre = k;
      }
      put(pre); if (nx < 4096 && nx >= (1 << sz)) sz++; put(257); if (bt > 0) z.push(cur & 255);
      for (let p = 0; p < z.length; p += 255) { const ch = z.slice(p, p + 255); o.push(ch.length, ...ch); }
      o.push(0);
    }
    o.push(0x3B); return new Uint8Array(o);
  }


  (function initBannerDrag() {
    const tb = el('topBanner'), bi = el('bannerImg');
    let dragB = false, sx = 0, sy = 0, px = 50, py = 25;

    function parsePos() {
      const cur = (bi.style.objectPosition || '50% 25%').trim().split(/\s+/);
      px = parseFloat(cur[0]); if (isNaN(px)) px = 50;
      py = parseFloat(cur[1]); if (isNaN(py)) py = 25;
    }

    tb.addEventListener('pointerdown', e => {
      if (bi.style.display === 'none') return;
      if (e.target && e.target.closest && (e.target.closest('.top-ctrl') || e.target.closest('.brand-plate'))) return;
      e.preventDefault();
      parsePos();
      dragB = true;
      sx = e.clientX;
      sy = e.clientY;
      tb.classList.add('dragging');
      try { tb.setPointerCapture(e.pointerId); } catch (err) {}
    });

    tb.addEventListener('pointermove', e => {
      if (!dragB) return;
      const r = tb.getBoundingClientRect();
      const dx = ((e.clientX - sx) / Math.max(1, r.width)) * 100;
      const dy = ((e.clientY - sy) / Math.max(1, r.height)) * 100;
      const nx = Math.min(100, Math.max(0, +(px - dx).toFixed(1)));
      const ny = Math.min(100, Math.max(0, +(py - dy).toFixed(1)));
      bi.style.objectPosition = `${nx}% ${ny}%`;
    });

    function endBannerDrag() {
      if (!dragB) return;
      dragB = false;
      tb.classList.remove('dragging');
      const finalPos = bi.style.objectPosition || '50% 25%';
      DB.set('banner_pos', finalPos);
      setMsg(`✅ Posição do banner salva (${finalPos})`);
    }

    tb.addEventListener('pointerup', endBannerDrag);
    tb.addEventListener('pointercancel', endBannerDrag);
  })();

  async function loadStoredAssets() {
    const br = app.defaultBrand || {};
    const savedSkin = await DB.get('skin');
    if (savedSkin !== null && savedSkin !== undefined) window.setSkin(savedSkin);
    else if (br.skin !== undefined) window.setSkin(br.skin);

    const savedKey = await DB.get('gemini_key'); if (savedKey) { app.apiKey = savedKey; el('geminiKey').value = savedKey; }

    const bData = await DB.get('banner');
    const bPos = await DB.get('banner_pos');
    if (bData) {
      el('bannerImg').src = bData;
      el('bannerImg').style.display = 'block';
      el('bannerImg').style.objectPosition = bPos || br.bannerPos || '44% 25.8%';
      el('topBanner').classList.add('has-banner');
    } else if (br.bannerSrc) {
      applyRemoteBanner(br.bannerSrc, bPos || br.bannerPos || '44% 25.8%');
    }

    const lData = await DB.get('logo');
    if (lData) {
      el('topLogoImg').src = lData; el('bannerLogoWrap').style.display = 'block';
      const im = new Image(); im.onload = () => { app.logo = im; window.upd(); }; im.src = lData;
    } else if (br.logoSrc) {
      applyRemoteLogo(br.logoSrc);
    }

    if (br.defaultPresetId && el('presetSel')) {
      const exists = app.presets.some(x => x.id === br.defaultPresetId);
      if (exists) {
        el('presetSel').value = br.defaultPresetId;
        window.applyPresetById(br.defaultPresetId);
      }
    }
  }


  // ===== CONTADOR DIÁRIO DE IMAGENS IA (PARA CONTROLE DA COTA GRATUITA) =====
  function getTodayKey() {
    return 'hb_img_quota_' + new Date().toISOString().slice(0, 10);
  }
  function updateImgQuotaBadge(inc) {
    const k = getTodayKey();
    let count = parseInt(localStorage.getItem(k) || '0', 10) || 0;
    if (inc) {
      count += 1;
      try { localStorage.setItem(k, String(count)); } catch (e) {}
    }
    const b = el('imgQuotaBadge');
    if (b) {
      b.textContent = `🎨 ${count}/50 hoje`;
      b.style.color = count >= 50 ? '#ff9d3b' : 'var(--g)';
    }
    return count;
  }
  updateImgQuotaBadge(0);

  // ===== GERADOR DE IMAGEM IA DIRETO NO PALCO (CHAVE GRATUITA GEMINI / IMAGEN) =====
  window.aiGenImageRun = async function() {
    const promptTxt = (el('aiImgPrompt').value || '').trim();
    if (!promptTxt) return setMsg('Digite a cena que deseja criar ou editar (ex: sala comando neon com chuva).');
    const key = (app.apiKey || '').trim();
    const useImg2Img = !!(el('chkAiImg2Img') && el('chkAiImg2Img').checked && (app.img || app.vid));
    const btn = el('btnAiImg');
    btn.disabled = true; btn.textContent = '⏳ Gerando...';

    const fullPrompt = `${promptTxt}, dark moody cyberpunk tactical aesthetic, dramatic rim lighting, ultra detailed, cinematic composition, aspect ratio ${app.fmt}`;

    // Fallback gratuito automático quando o usuário ainda não colou chave Gemini
    if (!key) {
      setMsg('🍌 Modo NanoBanana Free (sem chave API): gerando cena gratuita no palco...');
      const dims = app.fmt === '9:16' ? '768&height=1344' : (app.fmt === '1:1' ? '1024&height=1024' : '1280&height=720');
      const seed = Math.floor(Math.random() * 999999);
      const freeUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=${dims}&seed=${seed}&nologo=true`;
      loadImageWithCorsFallback(freeUrl, (im) => {
        stopStageVideo();
        app.img = im;
        probeMediaCorsClean(im);
        app.rawAiImgUrl = freeUrl;
        if (el('btnDlRawImg')) el('btnDlRawImg').style.display = 'inline-block';
        window.saveSnap();
        window.upd();
        if (!app.playing) window.togglePlay();
        recordPromptInCatalog(promptTxt, 'NanoBanana Free (Fallback)', app.fmt);
        setMsg('✅ Cena gerada no modo gratuito (Fallback) e catalogada na Revista Digital Viva!');
        btn.disabled = false; btn.textContent = '🍌 Gerar IA';
      }, () => {
        el('apiBox').classList.add('open');
        setMsg('🔑 Fallback gratuito indisponível agora. Cole sua chave API Gemini para usar o motor NanoBanana.');
        btn.disabled = false; btn.textContent = '🍌 Gerar IA';
      });
      return;
    }

    setMsg(useImg2Img ? '🍌 Editando imagem do palco com NanoBanana (Img2Img)...' : '🍌 Gerando imagem NanoBanana no palco...');
    const hdrs = { 'Content-Type': 'application/json', 'x-goog-api-key': key };
    const isNewFmt = key.startsWith('AQ.');
    const mkUrl = (path) => isNewFmt
      ? `https://generativelanguage.googleapis.com/v1beta/${path}`
      : `https://generativelanguage.googleapis.com/v1beta/${path}?key=${encodeURIComponent(key)}`;

    try {
      let b64Data = null, mimeType = 'image/png', lastErr = '';
      const reqParts = [{ text: useImg2Img ? `Edit the provided image keeping its core subject and framing, applying: ${fullPrompt}` : fullPrompt }];

      if (useImg2Img && !app.mediaTainted) {
        try {
          renderCanvas(ctx, cv.width, cv.height, 0);
          const stageDataUrl = cv.toDataURL('image/png');
          const pureStageB64 = stageDataUrl.split(',')[1];
          if (pureStageB64) {
            reqParts.push({ inlineData: { mimeType: 'image/png', data: pureStageB64 } });
          }
        } catch (stageErr) {}
      }

      for (const imgMdl of ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation']) {
        if (b64Data) break;
        try {
          const res = await fetch(mkUrl(`models/${imgMdl}:generateContent`), {
            method: 'POST',
            headers: hdrs,
            body: JSON.stringify({
              contents: [{ parts: reqParts }],
              generationConfig: { responseModalities: ['IMAGE', 'TEXT'] }
            })
          });
          const data = await res.json();
          if (res.ok) {
            const parts = data?.candidates?.[0]?.content?.parts || [];
            const imgPart = parts.find(p => p.inlineData && p.inlineData.data);
            if (imgPart) {
              b64Data = imgPart.inlineData.data;
              mimeType = imgPart.inlineData.mimeType || 'image/png';
            }
          } else {
            lastErr = data?.error?.message || `HTTP ${res.status}`;
          }
        } catch (e1) { lastErr = e1.message || 'Erro rede'; }
      }

      if (!b64Data && !useImg2Img) {
        try {
          const res2 = await fetch(mkUrl('models/imagen-3.0-generate-002:predict'), {
            method: 'POST',
            headers: hdrs,
            body: JSON.stringify({
              instances: [{ prompt: fullPrompt }],
              parameters: { sampleCount: 1, aspectRatio: app.fmt }
            })
          });
          const data2 = await res2.json();
          if (res2.ok && data2?.predictions?.[0]?.bytesBase64Encoded) {
            b64Data = data2.predictions[0].bytesBase64Encoded;
            mimeType = data2.predictions[0].mimeType || 'image/png';
          } else if (!res2.ok) {
            lastErr = data2?.error?.message || lastErr;
          }
        } catch (e2) {}
      }

      if (!b64Data) throw new Error(lastErr || 'Cota de imagem indisponível nesta chave');

      const dataUrl = `data:${mimeType};base64,${b64Data}`;
      app.rawAiImgUrl = dataUrl;
      if (el('btnDlRawImg')) el('btnDlRawImg').style.display = 'inline-block';

      const im = new Image();
      im.onload = () => {
        stopStageVideo();
        app.img = im;
        probeMediaCorsClean(im);
        window.saveSnap();
        window.upd();
        if (!app.playing) window.togglePlay();
        const used = updateImgQuotaBadge(1);
        recordPromptInCatalog(promptTxt, useImg2Img ? 'NanoBanana Img2Img' : 'NanoBanana / Gemini IA', app.fmt);
        setMsg(`✅ ${useImg2Img ? 'Imagem editada (Img2Img)' : 'Imagem IA'} aplicada no palco! (${used}/50 hoje). Prompt catalogado.`);
      };
      im.src = dataUrl;
    } catch (err) {
      setMsg(`⚠️ Imagem IA: ${err.message.slice(0, 85)}. Dica: desmarque a chave para usar Fallback Free ou abra o Google Flow!`);
    } finally {
      btn.disabled = false; btn.textContent = '🍌 Gerar IA';
    }
  };

  window.downloadRawAiImg = function() {
    if (!app.rawAiImgUrl) return;
    const a = document.createElement('a');
    a.href = app.rawAiImgUrl;
    a.download = makeFileName('png');
    a.click();
    setMsg('📥 Imagem limpa gerada pela IA baixada!');
  };

  // ===== GERADOR DE NARRAÇÃO / VOZ IA (TTS GEMINI GRATUITO) =====
  function pcm16ToWavBlob(b64Pcm, sampleRate) {
    const bin = atob(b64Pcm);
    const len = bin.length;
    const buf = new ArrayBuffer(44 + len);
    const view = new DataView(buf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + len, true);
    view.setUint32(8, 'WAVE');
    view.setUint32(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, len, true);
    const bytes = new Uint8Array(buf, 44);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: 'audio/wav' });
  }

  window.aiGenVoiceRun = async function() {
    const txt = (el('ttsText').value || '').trim();
    if (!txt) return setMsg('Digite a frase de narração no campo de Voz IA.');
    const key = (app.apiKey || '').trim();
    if (!key) {
      el('apiBox').classList.add('open');
      return setMsg('🔑 Cole sua Chave API Gemini primeiro para gerar narração.');
    }
    const voiceName = el('ttsVoice') ? el('ttsVoice').value : 'Charon';
    const btn = el('btnTts');
    btn.disabled = true; btn.textContent = '⏳...';
    setMsg('🎙️ Sintetizando narração IA...');

    const hdrs = { 'Content-Type': 'application/json', 'x-goog-api-key': key };
    const isNewFmt = key.startsWith('AQ.');
    const url = isNewFmt
      ? 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent'
      : `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(key)}`;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Narre em português do Brasil com tom firme, grave e cinematográfico: ${txt}` }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } }
          }
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      const part = (data?.candidates?.[0]?.content?.parts || []).find(p => p.inlineData && p.inlineData.data);
      if (!part) throw new Error('Áudio não retornado');

      const mime = part.inlineData.mimeType || '';
      let audioBlob;
      if (mime.includes('wav') || mime.includes('mp3') || mime.includes('ogg')) {
        const bin = atob(part.inlineData.data);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        audioBlob = new Blob([arr], { type: mime });
      } else {
        audioBlob = pcm16ToWavBlob(part.inlineData.data, 24000);
      }

      if (app.ttsAudioUrl) URL.revokeObjectURL(app.ttsAudioUrl);
      app.ttsAudioUrl = URL.createObjectURL(audioBlob);
      app.ttsAudioEl = new Audio(app.ttsAudioUrl);
      el('btnTtsPlay').style.display = 'inline-block';
      el('btnTtsClear').style.display = 'inline-block';
      el('ttsStatus').innerHTML = `<span style="color:var(--g)">✅ Narração pronta (${voiceName})! Será gravada junto ao clicar em 🎬 Vídeo.</span>`;
      window.playTtsPreview();
      setMsg('✅ Narração IA gerada! Clique em 🎬 Vídeo para exportar com voz.');
    } catch (err) {
      setMsg(`⚠️ Voz API: ${err.message.slice(0, 75)}.`);
    } finally {
      btn.disabled = false; btn.textContent = '🔊 Voz';
    }
  };

  window.playTtsPreview = function() {
    if (!app.ttsAudioEl) return;
    app.ttsAudioEl.currentTime = 0;
    app.ttsAudioEl.play().catch(() => {});
  };

  window.clearTtsAudio = function() {
    if (app.ttsAudioEl) { try { app.ttsAudioEl.pause(); } catch (e) {} }
    if (app.ttsAudioUrl) URL.revokeObjectURL(app.ttsAudioUrl);
    app.ttsAudioUrl = ''; app.ttsAudioEl = null;
    el('btnTtsPlay').style.display = 'none';
    el('btnTtsClear').style.display = 'none';
    el('ttsStatus').textContent = 'Sem narração acoplada (vídeo mudo ou som original).';
    setMsg('Narração removida.');
  };

  // ===== PONTE GOOGLE FLOW (PARA VÍDEO CINEMA PESADO COM SEUS 1.050 CRÉDITOS PRO) =====
  window.buildFlowPromptRun = async function() {
    const topic = (el('aiTopic').value || el('aiImgPrompt').value || el('txtMain').value || '').trim();
    const speech = (el('ttsText').value || '').trim();
    const btn = el('btnFlowGen');
    btn.disabled = true; btn.textContent = '⏳...';

    const ratioTxt = app.fmt === '9:16' ? 'vertical 9:16 portrait' : (app.fmt === '1:1' ? '1:1 square' : 'cinematic 16:9 widescreen');
    const localTemplate = `Cinematic ${ratioTxt} shot, dark cyberpunk tactical atmosphere with subtle neon cyan and warm amber rim lighting, high contrast 35mm film grain, smooth slow dolly camera movement: ${topic}.${speech ? ` Character speaks firmly in Brazilian Portuguese: "${speech}"` : ''}`;

    if (!app.apiKey) {
      el('flowPromptBox').value = localTemplate;
      btn.disabled = false; btn.textContent = '✨ Gerar Prompt';
      return setMsg('🎬 Prompt técnico para Google Flow montado! Clique em "🚀 Abrir Flow".');
    }

    try {
      const q = `Atue como Diretor de Fotografia para Google Flow (Veo 3). Transforme esta ideia em UM prompt técnico perfeito em inglês para gerar vídeo cinematográfico (${ratioTxt}, 8 segundos, iluminação dramática, movimento de câmera fluido), mantendo qualquer fala/diálogo em português do Brasil entre aspas. Responda APENAS o texto final do prompt, sem explicações.
Ideia: ${topic}
Fala desejada: ${speech || 'nenhuma'}`;
      const raw = await callGeminiText(q);
      el('flowPromptBox').value = raw.replace(/```/g, '').trim();
      recordPromptInCatalog(el('flowPromptBox').value, 'Google Flow (Veo)', app.fmt);
      setMsg('🎬 Prompt Cinema Veo gerado e catalogado! Clique em "🚀 Abrir Flow".');
    } catch (e) {
      el('flowPromptBox').value = localTemplate;
      setMsg('🎬 Prompt base gerado para o Google Flow!');
    } finally {
      btn.disabled = false; btn.textContent = '✨ Gerar Prompt';
    }
  };

  window.copyAndOpenFlow = async function() {
    let txt = (el('flowPromptBox').value || '').trim();
    if (!txt) {
      await window.buildFlowPromptRun();
      txt = (el('flowPromptBox').value || '').trim();
    }
    try { await navigator.clipboard.writeText(txt); } catch (e) {}
    window.open('https://labs.google/fx/tools/flow', '_blank', 'noopener');
    setMsg('🚀 Prompt copiado! Cole no Google Flow (1.050 créditos), baixe o .mp4 e arraste aqui para o palco.');
  };

    

  function captureCurrentStudioState() {
    const val = id => (el(id) ? el(id).value : '');
    return {
      schema: 'hb_studio_state_v1',
      skin: document.body.getAttribute('data-skin') || '',
      fmt: app.fmt || '9:16',
      zoom: val('zoom'),
      panX: val('panX'),
      panY: val('panY'),
      logoPos: val('logoPos'),
      logoSize: val('logoSize'),
      logoFx: val('logoFx'),
      logoBright: val('logoBright'),
      logoColor: val('logoColor'),
      filter: val('filter'),
      fxMode: val('fxMode'),
      fxPrompt: val('fxPrompt'),
      txtMain: val('txtMain'),
      txtFont: val('txtFont'),
      txtColor: val('txtColor'),
      txtSize: val('txtSize'),
      txtX: val('txtX'),
      txtY: val('txtY'),
      txtAnim: val('txtAnim'),
      txtBadge: val('txtBadge'),
      aiImgPrompt: val('aiImgPrompt'),
      flowPromptBox: val('flowPromptBox'),
      shareUrl: val('shareUrl'),
      vidStart: val('vidStart') || '0',
      vidDur: val('vidDur') || '10',
      audioMixMode: val('audioMixMode') || 'auto',
      bgAudioStart: val('bgAudioStart') || '0',
      aiFxRecipe: app.aiFxRecipe ? JSON.parse(JSON.stringify(app.aiFxRecipe)) : null,
      capturedAt: new Date().toISOString()
    };
  }

  function applyStudioStateToBench(st) {
    if (!st || typeof st !== 'object') return false;
    if (st.skin !== undefined && window.setSkin) {
      window.setSkin(st.skin);
    }
    if (st.fmt && window.setFmt) {
      const btn = document.querySelector(`#fmtGroup button[data-f="${st.fmt}"]`);
      if (btn) window.setFmt(st.fmt, btn, true);
    }
    const keys = [
      'zoom','panX','panY','logoPos','logoSize','logoFx','logoBright','logoColor',
      'filter','fxMode','fxPrompt','txtMain','txtFont','txtColor','txtSize',
      'txtX','txtY','txtAnim','txtBadge','aiImgPrompt','flowPromptBox','shareUrl',
      'vidStart','vidDur','audioMixMode','bgAudioStart'
    ];
    if (st.vidStart !== undefined) app.vidStart = Math.max(0, Number(st.vidStart) || 0);
    if (st.vidDur !== undefined) {
      if (el('vDur')) el('vDur').textContent = st.vidDur + 's';
      if (el('vBtnDur')) el('vBtnDur').textContent = String(st.vidDur);
    }
    keys.forEach(k => {
      if (st[k] !== undefined && st[k] !== '' && el(k)) {
        el(k).value = st[k];
      }
    });
    if (st.aiFxRecipe !== undefined) {
      app.aiFxRecipe = st.aiFxRecipe ? JSON.parse(JSON.stringify(st.aiFxRecipe)) : null;
    }
    return true;
  }

  function updateModalStudioBadgeUI(st) {
    const b = el('pfModalStudioBadge');
    if (b) b.style.display = (st && typeof st === 'object') ? 'block' : 'none';
    const rBtn = el('pfBtnModalRemix');
    if (rBtn) rBtn.textContent = (st && typeof st === 'object') ? '✏️ Reabrir Projeto na Bancada' : '⚡ Remixar na Bancada';
  }

  window.sendStageToPortal = async function() {
    try { window.upd(); } catch (e) {}
    const capturedState = captureCurrentStudioState();
    const sceneTitle = (el('txtMain').value || 'CENA_HB_STUDIO').trim();
    const scenePrompt = (el('aiImgPrompt').value || el('fxPrompt').value || '').trim();

    draftMedias = [];
    pendingStudioState = capturedState;

    // Se houver vídeo na bancada (ou animação ativa), renderiza o clipe de até 10s; senão captura o frame em WebP/PNG
    try {
      let blob = null;
      let ext = 'webp';
      let mediaKindTag = 'primary';

      if (app.vid || app.playing) {
        const dur = Math.min(15, Math.max(1, Number(el('vidDur') ? el('vidDur').value : 10) || 10));
        setMsg(`🎬 Renderizando clipe animado de ${dur}s da Bancada para enviar ao Feed...`);
        const vidRes = await recordQuickBlob(dur);
        if (vidRes && vidRes.blob && vidRes.blob.size > 0) {
          blob = vidRes.blob;
          ext = vidRes.ext || 'webm';
          mediaKindTag = 'video';
        }
      }

      if (!blob) {
        blob = await canvasToBlobAsync('image/webp', 0.88);
        ext = 'webp';
        if (!blob) {
          blob = await canvasToBlobAsync('image/png', 0.92);
          ext = 'png';
        }
      }

      if (blob && blob.size > 0) {
        const tagType = mediaKindTag === 'video' ? 'vid' : 'stage';
        const blobKey = `local://${tagType}_${Date.now()}_${Math.random().toString(36).slice(2,6)}.${ext}`;
        const ok = await LocalBlobDB.putBlob(blobKey, blob);
        if (ok) {
          const objUrl = URL.createObjectURL(blob);
          blobUrlCache[blobKey] = objUrl;
          draftMedias.push({
            id: 'm_' + Date.now(),
            url: blobKey,
            kind: mediaKindTag,
            label: sceneTitle + (mediaKindTag === 'video' ? ' (Vídeo Bancada 15s)' : ' (Captura Bancada)'),
            isLocal: true
          });
          registerMediaReference(sceneTitle, blobKey, 'indexeddb_local', ['bancada_capture', capturedState.fmt]);
        }
      }
    } catch (e) {}

    window.setStudioVer('v2');
    window.openNewPortalModal(true);
    el('pfEdTitle').value = sceneTitle;
    el('pfEdPrompt').value = scenePrompt;
    if (draftMedias[0] && draftMedias[0].kind === 'video' && el('pfEdCat')) {
      el('pfEdCat').value = 'Vídeos';
    }
    el('pfEdModel').value = 'HB Studio Bancada (' + capturedState.fmt + ')';
    if (draftMedias.length > 0) {
      el('pfEdMedia').value = draftMedias[0].url;
      if (el('pfEdVisibility')) el('pfEdVisibility').value = (portalScope === 'PRIVATE_STUDIO' ? 'private' : 'public');
      renderDraftGallery();
      renderModalPreviewForUrl(draftMedias[0].url);
      setMsg('🎛️ Frame da Bancada + receita editável capturados! Salve no seu Feed Particular ou anexe um link online para publicar.');
    } else {
      setMsg('📌 Receita da Bancada capturada! Cole um link do Drive ou anexe mídia para salvar.');
    }
  };


  window.appendAiStyleChip = function(styleTxt) {
    const inp = el('aiImgPrompt');
    if (!inp) return;
    const cur = inp.value.trim();
    inp.value = cur ? `${cur}, ${styleTxt}` : styleTxt;
    inp.focus();
  };

  function getPromptCatalogList() {
    try {
      const arr = JSON.parse(localStorage.getItem(PROMPT_CATALOG_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function recordPromptInCatalog(promptText, engine = 'NanoBanana / Gemini', fmt = '9:16') {
    const p = String(promptText || '').trim();
    if (!p) return;
    const list = getPromptCatalogList();
    if (list.some(x => x.prompt === p)) return;
    list.unshift({
      id: 'prm_' + Date.now().toString(36),
      prompt: p,
      engine,
      fmt,
      author: '@Brute_Man',
      createdAt: new Date().toISOString()
    });
    try { localStorage.setItem(PROMPT_CATALOG_KEY, JSON.stringify(list.slice(0, 120))); } catch (e) {}
  }


  window.saveStageAssetToDrive = async function() {
    const btn = el('btnStageSaveDrive');
    if (btn) btn.disabled = true;
    try {
      const b = await canvasToBlobAsync('image/png');
      if (!b) return setMsg('⚠️ Não foi possível capturar o palco (verifique se a mídia externa bloqueia CORS).');
      const fname = makeFileName('png');
      const uploaded = await window.uploadBlobToGoogleDrive(b, fname, 'image/png');
      if (uploaded && uploaded.url) {
        if (el('shareUrl')) el('shareUrl').value = uploaded.url;
        window.buildCopy();
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  };


  const blobUrlCache = {};
  const PROMPT_CATALOG_KEY = 'hb_prompt_catalog_v1';
  const PENDING_STAGE_SOCIAL_KEY = 'hb_pending_stage_to_social_v1';
  const PUBLIC_FEED_STORAGE_KEY = 'hb_public_social_posts_v1';
  const MEDIA_REFS_KEY = 'hb_media_refs_db_v1';

  window.registerMediaReference = function(label, url, provider = null, tags = []) {
    if (!url) return;
    const cleanUrl = String(url).trim();
    if (!cleanUrl || cleanUrl.startsWith('data:') || cleanUrl.startsWith('blob:')) return;
    try {
      const list = JSON.parse(localStorage.getItem(MEDIA_REFS_KEY) || '[]');
      const arr = Array.isArray(list) ? list : [];
      if (!arr.some(x => x && x.url === cleanUrl)) {
        arr.unshift({
          id: 'ref_' + Date.now().toString(36),
          label: String(label || 'Mídia Estúdio').trim(),
          url: cleanUrl,
          provider: provider || 'hb_estudio',
          tags: Array.isArray(tags) ? tags : [],
          updatedAt: new Date().toISOString()
        });
        localStorage.setItem(MEDIA_REFS_KEY, JSON.stringify(arr.slice(0, 500)));
      }
    } catch (e) {}
  };

  window.toggleTopHudDrawer = function(forceOpen) {
    const drw = el('hudDrawer');
    if (!drw) return;
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : drw.classList.contains('closed');
    drw.classList.toggle('closed', !willOpen);
  };

  window.sendStageToPortal = async function() {
    try { window.upd(); } catch (e) {}
    const capturedState = captureCurrentStudioState();
    const sceneTitle = (el('txtMain').value || 'CENA_HB_STUDIO').trim();
    const scenePrompt = (el('aiImgPrompt').value || el('fxPrompt').value || '').trim();
    const mediasOut = [];
    try {
      const blob = await canvasToBlobAsync('image/webp', 0.88) || await canvasToBlobAsync('image/png', 0.92);
      if (blob && blob.size > 0) {
        const blobKey = `local://stage_${Date.now()}_${Math.random().toString(36).slice(2,6)}.webp`;
        if (await LocalBlobDB.putBlob(blobKey, blob)) {
          mediasOut.push({ id: 'm_' + Date.now(), url: blobKey, kind: 'primary', label: sceneTitle, isLocal: true });
        }
      }
    } catch (e) {}
    try {
      localStorage.setItem(PENDING_STAGE_SOCIAL_KEY, JSON.stringify({
        title: sceneTitle,
        prompt: scenePrompt,
        category: 'Cenas',
        model: 'HB Studio ver11 (' + capturedState.fmt + ')',
        medias: mediasOut,
        studioState: capturedState,
        createdAt: Date.now()
      }));
    } catch (e) {}
    window.location.href = '../social/index.html?fromBench=1';
  };

  window.uploadBlobToGoogleDrive = async function(blob, fileName, mimeType = 'image/png') {
    const token = (localStorage.getItem('hb_gdrive_access_token_v1') || '').trim();
    if (!token) {
      setMsg('🔑 Conecte o Google Drive na Rede Social para enviar direto ao Drive.');
      return null;
    }
    const meta = { name: fileName, mimeType };
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }));
    form.append('file', blob);
    const r = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form
    });
    if (!r.ok) return null;
    const info = await r.json();
    const shareUrl = `https://drive.google.com/file/d/${info.id}/view?usp=sharing`;
    setMsg(`✅ "${fileName}" enviado ao Google Drive!`);
    return { id: info.id, url: shareUrl, name: info.name };
  };

  async function bootEstudioV11() {
    window.buildCopy();
    window.saveSnap();
    window.upd();
    await initPresetsFromGithub();
    await loadStoredAssets();
    try {
      const p = new URLSearchParams(window.location.search);
      const t = p.get('titulo'), c = p.get('canal'), l = p.get('link');
      if (t && el('txtMain')) el('txtMain').value = t.toUpperCase();
      if (c && el('txtBadge')) el('txtBadge').value = '● ' + c.toUpperCase();
      if (l && el('shareUrl')) el('shareUrl').value = l;
    } catch (e) {}
  }

  bootEstudioV11();
