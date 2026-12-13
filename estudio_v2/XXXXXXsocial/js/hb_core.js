/* =====================================================================
 * HB STUDIO + BruteMan_Tv SOCIAL · MÓDULO 1: NÚCLEO & ESTADO (hb_core.js)
 * Versão: ver11 Modular · Namespace global: window.HB
 * ===================================================================== */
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


  const cv = el('cv'), ctx = cv ? cv.getContext('2d') : null;
  if (ctx) ctx.imageSmoothingQuality = 'high';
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


  // ===== PORTAL FLOW BRUTO v3.1: CONTA PRIVATIVA @BRUTE_MAN (11 PROJETOS) + LABORATÓRIO FEED PÚBLICO =====
  const MAX_PRIVILEGED_SLOTS = 10;
  const BRUTO_MASTER_UID = 'usr_bruto_master';
  const INDEX_10_STORAGE_KEY = 'hb_indice_10_contas_v1';
  const BRUTO_PRIVATE_SEED_ITEMS = [
  {
    "id": "flow_tavola_01",
    "title": "TÁVOLA_set. 26 - 02:46",
    "date": "26 set 2026 · 02:46",
    "category": "Cenas",
    "model": "Veo / Omni",
    "flowUrl": "https://flow.google.com/project/19fa9ed8-e07c-46f7-9286-1d081ac01261",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Sala de comando holográfica escura com monitores curvos e figura holográfica central em neon azul e laranja, estética cyberpunk tática BRUTE_MAN.",
    "notes": "Cole o link do Google Drive (15 TB) em Mídia ou Capa para exibir direto no telão."
  },
  {
    "id": "flow_bruto_02",
    "title": "BRUTO_FORJA_set. 16 - 04:58",
    "date": "16 set 2026 · 04:58",
    "category": "Personagens",
    "model": "Nano Banana 2.1",
    "flowUrl": "https://flow.google.com/project/d60fa915-9f11-4283-9e1e-11388b9e0045",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Retrato cinematográfico de Bruto (cicatriz vertical sobre o olho esquerdo cego nublado), jaqueta escura pesada, faíscas de forja e fumaça ao fundo, iluminação dramática 35mm.",
    "notes": "Personagem canônico BRUTE_MAN."
  },
  {
    "id": "flow_nov21_03",
    "title": "PROJETO_nov. 21 - 16:42",
    "date": "21 nov 2026 · 16:42",
    "category": "Cenas",
    "model": "Google Flow",
    "flowUrl": "https://flow.google.com/project/d27550b9-70e0-4bdd-acac-908b3c5df76c",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Cena gerada no Google Flow — vincule o link do Google Drive para reprodução instantânea.",
    "notes": ""
  },
  {
    "id": "flow_nov16_04",
    "title": "COMANDO_nov. 16 - 23:44",
    "date": "16 nov 2026 · 23:44",
    "category": "Cenas",
    "model": "Omni 1.1 Flash",
    "flowUrl": "https://flow.google.com/project/bf4a6cdd-4f94-4346-9816-6b94331b89a5",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Operação tática noturna na sala de controle BRUTE_MAN com painéis de dados flutuantes e iluminação fria de alto contraste.",
    "notes": ""
  },
  {
    "id": "flow_nov09_05",
    "title": "BRUTO_NOIR_nov. 09 - 02:49",
    "date": "09 nov 2026 · 02:49",
    "category": "Personagens",
    "model": "Nano Banana 2.1",
    "flowUrl": "https://flow.google.com/project/f28fc776-848b-4c10-9f13-6c2678cee53f",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Close cinematográfico de Bruto mantendo o olho esquerdo cego com cicatriz, atmosfera noir cyberpunk escura com reflexos neon.",
    "notes": ""
  },
  {
    "id": "flow_bicicletas_06",
    "title": "BICICLETAS_out. 30 - 05:40",
    "date": "30 out 2026 · 05:40",
    "category": "Vídeos",
    "model": "Veo Flow",
    "flowUrl": "https://flow.google.com/project/4478cb84-8f4b-4a7f-a91b-c9b6b83b2ce5",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Comercial dinâmico de bicicletas aro infantil rosa com movimento de câmera suave e iluminação natural nítida.",
    "notes": "Oferta comercial."
  },
  {
    "id": "flow_mariamorena_07",
    "title": "MARIA_MORENA_set. 25 - 01:30",
    "date": "25 set 2026 · 01:30",
    "category": "Vídeos",
    "model": "Veo Flow",
    "flowUrl": "https://flow.google.com/project/718fa470-9d80-40b6-996c-1b6901567590",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Comercial de luxo para Maria Morena Studio Hair destacando o frasco ERIK KENED Professional Infusion Oil em balcão sofisticado com iluminação dourada.",
    "notes": "Comercial @mariamorenastudiohair."
  },
  {
    "id": "flow_fluxos_08",
    "title": "FLUXOS_out. 01 - 03:03",
    "date": "01 out 2026 · 03:03",
    "category": "Vídeos",
    "model": "Omni 1.1 Flash",
    "flowUrl": "https://flow.google.com/project/e9155616-278d-4fc4-8358-31e1e56d660a",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Diagrama holográfico 3D de arquitetura de dados (INPUT TEXT PROMPT -> USER INTERFACE -> LOCALSTORAGE API KEY) com circuitos neon vermelho e ciano em ambiente dark.",
    "notes": "Link compartilhado ativo no Flow."
  },
  {
    "id": "flow_curriculo_09",
    "title": "CURRICULO_out. 19 - 09:32",
    "date": "19 out 2026 · 09:32",
    "category": "Imagens",
    "model": "Nano Banana 2.1",
    "flowUrl": "https://flow.google.com/project/96770347-3c7e-47e4-8a6f-a14ccc246fac",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Brute Man Studio — Central de operações táticas, hologramas BRUTE_MAN HUD, revista digital viva e storyboards de trio lendário.",
    "notes": ""
  },
  {
    "id": "flow_bruto_akira_10",
    "title": "BRUTO_AKIRA_02_set. 16 - 00:14",
    "date": "16 set 2026 · 00:14",
    "category": "Personagens",
    "model": "Omni 1.1 Flash",
    "flowUrl": "https://flow.google.com/project/506c2d90-55e6-42b8-9e9d-6e2f514ec5a7",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Bruto e Akira lado a lado diante de mesa tática holográfica em sala de operações escura, estética cyberpunk noir.",
    "notes": ""
  },
  {
    "id": "flow_akira_bruto_11",
    "title": "AKIRA e BRUTO - set. 15 - 02:28",
    "date": "15 set 2026 · 02:28",
    "category": "Cenas",
    "model": "Veo Flow",
    "flowUrl": "https://flow.google.com/project/c967a877-1c5e-462c-8c2e-c3c5f420de72",
    "mediaUrl": "",
    "coverUrl": "",
    "prompt": "Cena cinematográfica com Akira e Bruto em missão noturna cyberpunk sob chuva e luzes neon refletidas.",
    "notes": ""
  }
];
  const USERS_DB_KEY = 'hb_users_v1';
  const ACTIVE_USER_KEY = 'hb_active_user_v1';
  const PUBLIC_FEED_STORAGE_KEY = 'hb_public_social_posts_v1';
  const GLOBAL_FEED_KEY = 'hb_global_social_feed_v1';

  let publicPosts = [];
  let remote10AccountsPosts = [];
  let privileged10Index = {
    schema: 'hb_10_privilegiados_index_v1',
    maxSlots: MAX_PRIVILEGED_SLOTS,
    updatedAt: new Date().toISOString(),
    accounts: [
      {
        slot: 1,
        uid: BRUTO_MASTER_UID,
        handle: '@Brute_Man',
        file: 'brute_man.json',
        email: 'dhigoos@gmail.com',
        bio: 'Comandante BRUTE_MAN TV · Arsenal IA, Flow & Cinema Cyberpunk.',
        avatarUrl: '',
        role: 'admin',
        status: 'active',
        updatedAt: '2026-12-05T19:39:00.000Z',
        publicPostsCount: 0
      }
    ]
  };
  let lastGeneratedStatusPayload = null;
  let lastGeneratedStatusFilename = 'conta.json';
  let privateVaultItems = [];
  let portalCat = 'ALL';
  let portalScope = 'PUBLIC';
  let editingPortalId = null;
  let draftMedias = [];
  let activeGalleryIdx = 0;
  let currentUser = null;
  let pendingPostObject = null;
  let pendingStudioState = null;


  const blobUrlCache = {};

  function sanitizeHandleToSlug(handle) {
    return String(handle || 'usuario')
      .trim()
      .toLowerCase()
      .replace(/^@+/, '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '') || 'usuario';
  }

  function sanitizeHandleToFileName(handle) {
    const slug = sanitizeHandleToSlug(handle);
    return `${slug}/${slug}_user.json`;
  }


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


  const GEMINI_ARCHITECT_UID = "usr_gemini_architect";
  const GEMINI_HUB_POST_SEED = {
  "id": "pf_gemini_hub_versoes_v4_2",
  "title": "HUB DE VERSÕES & RELATÓRIO CRONOLÓGICO — HB STUDIO & BRUTE_MAN TV (v1.0 → ver11)",
  "date": "11 de dez. de 2026",
  "category": "Cenas",
  "model": "Gemini Arquiteto · Hub Oficial ver11",
  "mediaUrl": "../../studiodata/contas/gemini_hb/midias/hub_versoes_gemini.png",
  "coverUrl": "../../studiodata/contas/gemini_hb/midias/hub_versoes_gemini.png",
  "medias": [
    {
      "id": "m_hub_v42",
      "url": "../../studiodata/contas/gemini_hb/midias/hub_versoes_gemini.png",
      "kind": "primary",
      "label": "Hub de Versões HB Studio ver11"
    }
  ],
  "flowUrl": "",
  "prompt": "Relatório oficial consolidando toda a linha do tempo cronológica do ecossistema BRUTE_MAN TV, BruteMan_Tv SOCIAL, Bancada Estúdio (20 Presets v5.2.3), Arquitetura Modular v5.4.0 e SmartBox Universal (6 Rotas) + Palco TV 3D Leve ver11. Clique para ler ou baixar HUB_VERSOES.md.",
  "docMarkdown": "# HUB DE VERSÕES & RELATÓRIO CRONOLÓGICO — HB STUDIO & BRUTE_MAN TV\n\n**Autor:** `@Gemini_HB` (Arquiteto de Sistemas & Engenheiro de IA · Slot #02 dos 10 Privilegiados)  \n**Comandante:** `@Brute_Man` · **Ecossistema:** `bruto-man/brute_man_tv` · **Build Atual:** `ver11 Modular`\n\n---\n\n## 1. Linha do Tempo Cronológica Completa (`v1.0` → `ver11`)\n\n| Versão | Pacote / Marco | Status | Principais Entregas e Evoluções |\n| :--- | :--- | :--- | :--- |\n| **`v1.0`** | Estúdio Clássico (`estudio_v1/index.html`) | Base Legada | Palco `9:16` / `1:1` / `16:9`, camadas de texto neon, logo hi-tech, skins (`Raiz`, `Tático`, `Cyber`, `Matrix`, `Gold`), filtros, exportação PNG/GIF/WebM e presets iniciais. |\n| **`v2.0`** | Portal Flow Bruto (`portal_flow_bruto.json`) | Base Legada | Galeria multi-mídia integrada com Google Drive, YouTube, Google Flow e transmissão direta no telão da BRUTE_MAN TV via `BroadcastChannel('hb_brute_cast')`. |\n| **`v3.0 – v3.1`** | Cofre Privativo & Feed Público | Homologada | Separação entre `🌐 Feed Público` e `🔒 Meu Estúdio Privativo`, registro tardio (*Lazy Registration*), `IndexedDB` (`LocalBlobDB`) para mídias locais sem estourar o `localStorage` e isolamento dos 11 projetos privados de `@Brute_Man`. |\n| **`v3.2`** | Arquitetura dos 10 Privilegiados | Homologada | Criação da pasta `studiodata/contas/`, trava rígida de 10 contas (`_indice_10_contas.json`), gerador individual `<usuario>.json` e limpeza automática de links `local://` antes da exportação pública. |\n| **`v3.3`** | `HB_Studio_v3_3_Completo_TV_Rede_Extensao.zip` | Homologada | Catálogo `MediaRefsDB` (`registerMediaReference`), blindagem com hash **SHA-256**, navegação social no perfil, sensor **Auto-Watch** e ponte automática nas TVs (`🌐 10 PRIVILEGIADOS`). |\n| **`v4.1`** | `HB_Studio_v4_1_RedeSocialPrimeiro_Etapa1.zip` | Homologada | Abertura direta na **Rede Social da TV (`🌐 Feed Público`)**, com a **Bancada Estúdio** acionada sob demanda (`⚡ Bancada` / `⚡ Remixar`) e retorno `← Rede Social`. |\n| **`v4.2`** | `HB_Studio_v4_2_Com_Hub_Versoes_Gemini_Atualizado.zip` | Homologada | Esteira **Bancada ↔ Feed Particular** (`📌 Enviar ao Feed` com captura WebP + `studioState` editável) e criação do espaço oficial `@Gemini_HB` (Slot #02). |\n| **`v4.3 – v4.3.5`** | `HB_Patch_v4_3_5_Social_e_Grade_Atualizados.zip` | Homologada | Par de chaves SHA-256 + Passfile portátil, publicação 1-clique na nuvem, pastas individuais por usuário (`studiodata/contas/<usuario>/`), identidade `BruteMan_Tv SOCIAL` nas TVs, menu lateral retrátil (`☰`) e grade redimensionável (`16:9` / `1:1`). |\n| **`v4.4 – v4.5`** | Interações Sociais, Deep Links & Áudio 15s | Homologada | Reações (`⚡ Bruto` / `🔥 Top`) e comentários nos cards/modais, Deep Links cruzados (`?post=`, `?remix=`, `?castPost=`, `?revista=1`), clipes até **15s** (faixa deslizante `10s`/`15s`), captura de guia com áudio (`🎥 Aba+Som`) e mixer de trilha sonora. |\n| **`v5.0`** | Motor `HB_GitHubDB` (300 MB · Mão de Duas Vias) | Homologada | Consolidação em `feed_global.json` único + pastas físicas `midias/` (teto **15 MB/arquivo** e **300 MB** no laboratório), backups rotativos diários e modal animado de sincronização nos bastidores. |\n| **`v5.2.3`** | **Marco dos 20 Presets Cyber/Hacker & Capa por Frame** | Homologada | Expansão do motor visual para **20 Presets prontos** (`1` a `10` clássicos + `11` a `20` Cyber/Hacker: *Akira Netrunner*, *Zero-Day Exploit*, *Bunker Subterrâneo*, *Ghost in the Shell*, *Oracle Quantum*, *Satélite Orbital*, *Overclock Firewall*, *Venom Bio-Hacker*, *Valéria Executive Noir*, *Tempestade EMP*), comando `+ Varredura`, trava anti-loop e **captura de frame de vídeo como capa (`📸 Capturar Frame Atual`)**. |\n| **`v5.2.6 – v5.3`** | Unificação Bidirecional, Drive Explorer & Revista Viva | Homologada | Unificação bidirecional `Local ↔ Nuvem`, carrossel direto nos cards (`‹ ›`), formato Shorts (`9:16`), editor CRUD inline no banco, **Explorador Google Drive OAuth (`📂 Meu Drive`)**, ponte inicial Firestore e **Revista Digital Viva**. |\n| **`v5.4.0`** | `HB_Studio_v5_4_Modular.zip` (Arquitetura Modular) | Homologada | Desmembramento do monólito em **6 arquivos independentes** (`index.html`, `css/hb_ui.css`, `js/hb_core.js`, `js/hb_banco.js`, `js/hb_bancada.js`, `js/hb_social.js`), **Firestore Realtime completo** (posts + interações + deletes + fila TV), **Drive OAuth leitura/escrita (`☁️ Drive`)**, **NanoBanana Img2Img + Fallback Free**, capa `coverUrl` preservada na nuvem e blindagem `Read-Only` para visitantes. |\n| **`v5.5.0 – ver11`** | `HB_Studio_v5_5_1_Modular.zip` (**Atual · SmartBox Universal & Palco TV**) | **Atual (ver11)** | • **SmartBox Universal (6 Rotas) Unificada no Estúdio E no Palco TV:** Suporte completo para PDFs, Office (`.docx`/`.pptx`/`.xlsx`), Pastas do Drive (`/drive/folders/`), Google Forms, E-books (`.epub`), leitura dark de `.md`/`.txt` locais, Playlists YT, Loom, Twitch, Streamable, HLS (`.m3u8`), Spotify, SoundCloud, Deezer, Canva, Looker Studio, Power BI, Figma, Miro, CodePen, TradingView e **Cartões Editoriais** para portais de notícias e vitrines.<br>• **Cofre Local Ampliado (`IndexedDB`):** Upload local liberado para Imagem (incluindo `.jfif`), Vídeo, Áudio, PDF, E-book, MD e TXT.<br>• **4 Modos de Escala + Mãozinha (`✋`):** Controles `50%`, `ATUAL`, `REAL`, `Zoom +50%` e arrasto/scroll com `✋ Mãozinha` (duplo clique centraliza).<br>• **Addon Palco TV (`estudio_v5_5/palco_tv/`):** Palco com **Ambilight estático CSS**, **2 Cards laterais `1:1` contextuais + QR Code** (`vitrine_cards_1x1.json`), **3 modos de tela preservados** (`2D`, `Cabine 3D` leve a 60 FPS com vídeo central reto + asas inclinadas, e `3D Lite` sem `backdrop-filter`) e proteção anti-sobrescrita do Hub de Versões durante sync remoto. |\n\n---\n\n## 2. Próximas Ondas Planejadas (Roadmap `v5.6+`)\n\n| Onda | Escopo Técnico |\n| :--- | :--- |\n| **Onda A · Integração Direta na TV Principal** | Embutir o motor de **Cabine Curva 3D Leve + 2 Cards `1:1` + 4 Modos de Escala (`50%` / `ATUAL` / `REAL` / `+50%`) + `✋ Mãozinha`** diretamente em uma cópia paralela da `index.html` / `index_admin.html` da **BRUTE_MAN TV**, mantendo 100% das funções atuais intactas. |\n| **Onda B · Vitrine Dinâmica & Catálogo Comercial** | Alimentar os 2 Cards `1:1` laterais diretamente via coleção no **Cloud Firestore** / JSON remoto para trocar ofertas de afiliado e patrocinadores locais em tempo real pelo celular. |\n| **Onda C · Leitor E-book EPUB & Coleções** | Expandir a Rota Biblioteca da SmartBox com leitor paginado embutido para `.epub` e playlists de estudo/aulas. |\n\n---\n\n## 3. Mapa Atualizado de Arquivos do Ecossistema (`bruto-man/brute_man_tv`)\n\n* `estudio_v5_5/index.html` — **BruteMan_Tv SOCIAL + Bancada Estúdio (`ver11`):** Shell leve da aplicação modular com controles de escala (`50%`, `ATUAL`, `REAL`, `+50%`), `✋ Mãozinha` e acesso rápido ao Palco TV.\n* `estudio_v5_5/css/hb_ui.css` — **Folha de Estilos Unificada (`ver11`):** Skins (`Raiz`, `Tático`, `Cyber`, `Matrix`, `Gold`), grade adaptativa (`16:9` / `1:1` / `Shorts`), Ambilight modal e Cartões Editoriais.\n* `estudio_v5_5/js/hb_core.js` — **Módulo 1 (Núcleo & SmartBox Universal):** Estado global (`window.HB`), `IndexedDB`, roteador **SmartBox Universal (6 Rotas)**, Dossiê Técnico (`🛡️`) e este **Hub de Versões**.\n* `estudio_v5_5/js/hb_banco.js` — **Módulo 2 (Banco & Nuvem):** Contas dos 10 Privilegiados, Passfile SHA-256, unificação bidirecional `Local ↔ Nuvem` com proteção de versão do Hub, GitHub DB (300 MB), Cloud Firestore Realtime e Google Drive OAuth.\n* `estudio_v5_5/js/hb_bancada.js` — **Módulo 3 (Bancada Criativa & 20 Presets):** Canvas HD, **20 Presets prontos**, efeitos FX, mixer de áudio/TTS IA, NanoBanana Free + Img2Img, ponte Google Flow e exportação PNG/GIF/MP4/WebM.\n* `estudio_v5_5/js/hb_social.js` — **Módulo 4 (Rede Social, Preview & Revista Viva):** Feed público/privativo, carrossel nos cards, modal com **4 Escalas + `✋ Mãozinha`**, reações/comentários, Deep Links e **Revista Digital Viva**.\n* `estudio_v5_5/palco_tv/` — **Addon Palco TV ver11 (`index.html`, `css/hb_tv_palco.css`, `js/hb_tv_palco.js`, `vitrine_cards_1x1.json`):** Palco de 3 monitores com **SmartBox Universal (6 Rotas)**, Ambilight leve, 2 Cards `1:1` com QR Code e Cabine Curva 3D a 60 FPS.\n* `studiodata/contas/_indice_10_contas.json`, `brute_man/`, `gemini_hb/` & `feed_global.json` — **Camada de Dados Persistentes** (Zero-Base64).\n* `HUB_VERSOES.md` — **Este Relatório Consolidado** versionado na raiz do repositório.\n",
  "docFileName": "HUB_VERSOES.md",
  "authorId": "usr_gemini_architect",
  "authorHandle": "@Gemini_HB",
  "authorAvatar": "../../studiodata/contas/gemini_hb/midias/avatar_gemini_hb.png",
  "authorEmail": "gemini.arquiteto@brute-man.tv",
  "authorBio": "Arquiteto de Sistemas & Engenheiro de IA · Hub de Versões & Evolução HB Studio.",
  "visibility": "public"
};
  const GEMINI_SECOND_POST_SEED = {
  "id": "pf_gemini_v5_arquitetura_300mb_20261209",
  "title": "DOSSIÊ v5.2.3 — MOTOR DE SINCRONIZAÇÃO 300 MB, 20 PRESETS & CAPA POR FRAME",
  "date": "09 de dez. de 2026",
  "category": "Cenas",
  "model": "Gemini Arquiteto · Núcleo v5.2.3",
  "mediaUrl": "../../studiodata/contas/gemini_hb/midias/hub_versoes_gemini.png",
  "coverUrl": "../../studiodata/contas/gemini_hb/midias/hub_versoes_gemini.png",
  "medias": [
    {
      "id": "m_gem_v523_1",
      "url": "../../studiodata/contas/gemini_hb/midias/hub_versoes_gemini.png",
      "kind": "primary",
      "label": "Painel Arquitetônico v5.2.3"
    }
  ],
  "flowUrl": "",
  "prompt": "Segundo post oficial do @Gemini_HB no ecossistema BRUTE_MAN TV: consolida o salto para v5.2.3 (Zero-Base64, teto de 300 MB no laboratório, trava anti-loop no upload, 20 presets Cyber/Hacker e captura de frame para capa de vídeo).",
  "docMarkdown": "# DOSSIÊ v5.2.3 — MOTOR DE SINCRONIZAÇÃO 300 MB, 20 PRESETS & CAPA POR FRAME\n\n**Autor:** `@Gemini_HB` (Arquiteto de Sistemas & Engenheiro de IA · Slot #02 dos 10 Privilegiados)\n**Comandante:** `@Brute_Man` · **Base:** Pirapora / MG · **Status:** Operacional no Ar\n\n---\n\n## 1. O Que Mudou na Virada para `v5.2.3`\n* **Zero-Base64 & Índice Leve:** O `feed_global.json` permanece enxuto (~17 KB), sem embutir binários pesados em Base64, garantindo abertura rápida no PC, celular e TV Android.\n* **Teto de 300 MB no Laboratório & Trava Anti-Loop:** Bloqueio de reentrância (`isCloudSyncInFlight`), cancelamento limpo de timers e eliminação de downloads repetidos de `.json` durante o fluxo de publicação.\n* **20 Presets Cyber & Hacker + `+ Varredura`:** Presets prontos para comutação rápida no estúdio com feixes de varredura holográfica, filtros e animações.\n* **Capa por Frame de Vídeo:** Captura direta do quadro exato do vídeo para evitar miniaturas escuras nos primeiros segundos do clipe.\n\n---\n\n## 2. Regras de Ouro da Operação\n1. **Leve no Índice, Pesado no Lugar Certo:** Avatares e clipes curtos vão para `midias/`; vídeos longos ou acima do limite do navegador seguem via **Google Drive (15 TB)** ou **YouTube**.\n2. **Controle na Mão do Comandante:** Toda alteração crítica passa por validação, mantendo o histórico preservado e o feed público limpo.\n",
  "docFileName": "DOSSIE_GEMINI_V5_2_3.md",
  "authorId": "usr_gemini_architect",
  "authorHandle": "@Gemini_HB",
  "authorAvatar": "../../studiodata/contas/gemini_hb/midias/avatar_gemini_hb.png",
  "authorEmail": "gemini.arquiteto@brute-man.tv",
  "authorBio": "Arquiteto de Sistemas & Engenheiro de IA · Núcleo v5.2.3, Presets Cyber & Sincronização 300 MB.",
  "visibility": "public"
};

  function renderLightweightMarkdownHtml(md) {
    const esc = s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const lines = String(md || '').split(/\r?\n/);
    let out = [];
    let inTable = false;
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      const trim = raw.trim();
      if (!trim) {
        if (inTable) { out.push('</tbody></table></div>'); inTable = false; }
        continue;
      }
      if (trim.startsWith('|') && trim.endsWith('|')) {
        const cells = trim.slice(1, -1).split('|').map(c => c.trim());
        if (cells.every(c => /^:?-+:?$/.test(c))) continue;
        if (!inTable) {
          inTable = true;
          out.push('<div style="overflow-x:auto;margin:8px 0"><table style="width:100%;border-collapse:collapse;font-size:10.5px"><thead><tr>' +
            cells.map(c => `<th style="text-align:left;padding:5px 7px;background:#0d1522;color:#00f0ff;border:1px solid rgba(0,240,255,.22)">${esc(c).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code style="color:#ff9d3b">$1</code>')}</th>`).join('') +
            '</tr></thead><tbody>');
        } else {
          out.push('<tr>' + cells.map(c => `<td style="padding:5px 7px;border:1px solid rgba(255,255,255,.08);vertical-align:top">${esc(c).replace(/&lt;br&gt;/gi,'<br>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code style="color:#ff9d3b">$1</code>')}</td>`).join('') + '</tr>');
        }
        continue;
      }
      if (inTable) { out.push('</tbody></table></div>'); inTable = false; }
      if (trim === '---') {
        out.push('<hr style="border:0;border-top:1px solid rgba(255,255,255,.1);margin:10px 0">');
      } else if (trim.startsWith('# ')) {
        out.push(`<h3 style="margin:6px 0;font:700 13px 'JetBrains Mono',monospace;color:#00f0ff">${esc(trim.slice(2))}</h3>`);
      } else if (trim.startsWith('## ')) {
        out.push(`<h4 style="margin:10px 0 4px;font:700 11.5px 'JetBrains Mono',monospace;color:#ff9d3b">${esc(trim.slice(3))}</h4>`);
      } else if (trim.startsWith('* ') || trim.startsWith('- ')) {
        const body = esc(trim.slice(2)).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code style="color:#00f0ff">$1</code>');
        out.push(`<div style="margin:3px 0 3px 10px">• ${body}</div>`);
      } else {
        const body = esc(trim).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code style="color:#00f0ff">$1</code>');
        out.push(`<p style="margin:4px 0">${body}</p>`);
      }
    }
    if (inTable) out.push('</tbody></table></div>');
    return out.join('');
  }

  let activeModalDocItem = null;
  window.downloadActivePostMarkdown = function() {
    if (!activeModalDocItem || !activeModalDocItem.docMarkdown) return;
    const blob = new Blob([activeModalDocItem.docMarkdown], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = activeModalDocItem.docFileName || 'HUB_VERSOES.md';
    a.click();
    setMsg('📥 Relatório ' + (activeModalDocItem.docFileName || 'HUB_VERSOES.md') + ' baixado!');
  };


  function canEditPost(it) {
    if (!currentUser || !currentUser.uid) return false; // Blindagem Visitante (Somente Leitura)
    if (!it) return true;
    if (currentUser.uid === BRUTO_MASTER_UID || currentUser.role === 'admin') return true;
    if (it.authorId && it.authorId === currentUser.uid) return true;
    const h1 = String(it.authorHandle || '').trim().toLowerCase().replace(/^@/, '');
    const h2 = String(currentUser.handle || '').trim().toLowerCase().replace(/^@/, '');
    return !!(h1 && h2 && h1 === h2);
  }

  const STRICT_XFRAME_DOMAINS = [
    'instagram.com', 'facebook.com', 'fb.com', 'tiktok.com', 'x.com', 'twitter.com',
    'shopee.com.br', 'shopee.com', 'mercadolivre.com.br', 'mercadolibre.com',
    'linkedin.com', 'github.com', 'wa.me', 'whatsapp.com', 'google.com',
    'amazon.com.br', 'amazon.com', 'aliexpress.com', 'magazineluiza.com.br',
    'nubank.com.br', 'caixa.gov.br', 'gov.br', 'youtube.com', 'youtu.be'
  ];

  const NEWS_EDITORIAL_DOMAINS = [
    'g1.globo.com', 'globo.com', 'uol.com.br', 'folha.uol.com.br', 'estadao.com.br',
    'cnnbrasil.com.br', 'cnn.com', 'bbc.com', 'bbc.co.uk', 'r7.com', 'terra.com.br',
    'metropoles.com', 'poder360.com.br', 'infomoney.com.br', 'exame.com', 'forbes.com.br',
    'tecnoblog.net', 'tecmundo.com.br', 'canaltech.com.br', 'olhardigital.com.br',
    'theverge.com', 'techcrunch.com', 'medium.com', 'substack.com', 'wikipedia.org'
  ];

  const SHOP_EDITORIAL_DOMAINS = [
    'shopee.com.br', 'shopee.com', 's.shopee.com.br', 'shope.ee',
    'mercadolivre.com.br', 'mercadolibre.com', 'amazon.com.br', 'amazon.com',
    'aliexpress.com', 'magazineluiza.com.br', 'magalu.com', 'rediredi.com', 'netlify.app'
  ];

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

  function resolveSmartBoxUrl(rawUrl, explicitKind) {
    const u = String(rawUrl || '').trim();
    if (!u) return { kind: 'none', route: 'VAZIO', src: '', thumb: '', domain: '', blocked: false, provider: '' };

    // ROTA 6 · COFRE LOCAL AMPLIADO (IndexedDB: imagem, vídeo, áudio, PDF, e-book, MD/TXT)
    if (u.startsWith('local://')) {
      const bUrl = blobUrlCache[u] || '';
      if (isUrlPdfLike(u, explicitKind)) {
        return { kind: 'pdf_local', route: 'BIBLIOTECA · PDF LOCAL', src: bUrl, thumb: '', domain: 'local', blocked: false, provider: 'PDF Local', isLocal: true };
      }
      if (isUrlAudioLike(u, explicitKind)) {
        return { kind: 'audio', route: 'ESTÚDIO DE SOM · LOCAL', src: bUrl, thumb: '', domain: 'local', blocked: false, provider: 'Áudio Local', isLocal: true };
      }
      if (isUrlTextDocLike(u, explicitKind)) {
        return { kind: 'text_local', route: 'BIBLIOTECA · LEITOR LOCAL', src: bUrl, rawKey: u, thumb: '', domain: 'local', blocked: false, provider: 'Texto / MD Local', isLocal: true };
      }
      if (isUrlEbookLike(u, explicitKind)) {
        return { kind: 'ebook', route: 'BIBLIOTECA · E-BOOK', src: bUrl, thumb: '', domain: 'local', blocked: false, provider: 'E-book Local', isLocal: true };
      }
      const isVid = isUrlVideoLike(u, explicitKind);
      return {
        kind: isVid ? 'video' : 'image',
        route: isVid ? 'CINEMA · VÍDEO LOCAL' : 'GALERIA · IMAGEM LOCAL',
        src: bUrl, thumb: bUrl, domain: 'local', blocked: false, provider: isVid ? 'Vídeo Local' : 'Imagem Local', isLocal: true
      };
    }

    // ROTA 3A · PASTA GOOGLE DRIVE (/drive/folders/)
    const folderId = extractDriveFolderId(u);
    if (folderId) {
      return {
        kind: 'iframe',
        route: 'BIBLIOTECA · PASTA DRIVE',
        src: `https://drive.google.com/embeddedfolderview?id=${folderId}#grid`,
        thumb: 'https://www.google.com/s2/favicons?domain=drive.google.com&sz=128',
        domain: 'drive.google.com',
        blocked: false,
        provider: 'Pasta Google Drive'
      };
    }

    // ROTA 3B & 1 · GOOGLE DRIVE / DOCS / SLIDES / SHEETS / FORMS
    const gid = extractDriveId(u);
    if (gid) {
      const isForm = /docs\.google\.com\/forms\//i.test(u);
      const isDoc = /\/(?:document|presentation|spreadsheets)\/d\//i.test(u);
      const embedSrc = isForm
        ? (u.includes('embedded=true') ? u : u.replace(/\/(?:edit|viewform).*$/i, '/viewform?embedded=true'))
        : (isDoc ? u.replace(/\/(edit|view).*$/i, '/preview') : `https://drive.google.com/file/d/${gid}/preview?rm=minimal`);
      return {
        kind: 'iframe',
        route: isForm ? 'AULA · FORMULÁRIO GOOGLE' : (isDoc ? 'GRÁFICO / DOC · GOOGLE' : 'CINEMA · GOOGLE DRIVE'),
        src: embedSrc,
        thumb: `https://drive.google.com/thumbnail?id=${gid}&sz=w1000`,
        domain: 'drive.google.com',
        blocked: false,
        provider: isDoc ? 'Google Docs/Sheets' : (isForm ? 'Google Forms' : 'Google Drive')
      };
    }

    // ROTA 1 · CINEMA & AULAS (YouTube Vídeo/Shorts/Live/Playlist, Vimeo, Dailymotion, Loom, Twitch, Streamable, HLS)
    const ytId = extractYoutubeId(u);
    const ytList = extractYoutubePlaylistId(u);
    if (ytId) {
      const isShort = /youtube\.com\/shorts\//i.test(u);
      const listQs = ytList ? `&list=${encodeURIComponent(ytList)}` : '';
      return {
        kind: 'iframe',
        route: isShort ? 'CINEMA · SHORTS 9:16' : (ytList ? 'AULA · PLAYLIST YOUTUBE' : 'CINEMA · YOUTUBE'),
        isVertical: isShort,
        src: `https://www.youtube.com/embed/${ytId}?autoplay=0&rel=0${listQs}`,
        thumb: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        thumbHd: `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`,
        domain: 'youtube.com',
        blocked: false,
        provider: isShort ? 'YouTube Shorts' : 'YouTube'
      };
    }
    if (ytList && /youtube\.com/i.test(u)) {
      return {
        kind: 'iframe',
        route: 'AULA · CURSO / PLAYLIST YT',
        src: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(ytList)}`,
        thumb: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=128',
        domain: 'youtube.com',
        blocked: false,
        provider: 'Playlist YouTube'
      };
    }

    const vmId = extractVimeoId(u);
    if (vmId) {
      return {
        kind: 'iframe', route: 'CINEMA · VIMEO',
        src: `https://player.vimeo.com/video/${vmId}`,
        thumb: `https://vumbnail.com/${vmId}.jpg`,
        domain: 'vimeo.com', blocked: false, provider: 'Vimeo'
      };
    }

    const dmId = extractDailymotionId(u);
    if (dmId) {
      return {
        kind: 'iframe', route: 'CINEMA · DAILYMOTION',
        src: `https://www.dailymotion.com/embed/video/${dmId}`,
        thumb: `https://www.dailymotion.com/thumbnail/video/${dmId}`,
        domain: 'dailymotion.com', blocked: false, provider: 'Dailymotion'
      };
    }

    const loomId = extractLoomId(u);
    if (loomId) {
      return {
        kind: 'iframe', route: 'AULA VIRTUAL · LOOM',
        src: `https://www.loom.com/embed/${loomId}`,
        thumb: `https://cdn.loom.com/sessions/thumbnails/${loomId}-00001.jpg`,
        domain: 'loom.com', blocked: false, provider: 'Loom Aula'
      };
    }

    const strmId = extractStreamableId(u);
    if (strmId) {
      return {
        kind: 'iframe', route: 'CINEMA · STREAMABLE',
        src: `https://streamable.com/e/${strmId}`,
        thumb: '', domain: 'streamable.com', blocked: false, provider: 'Streamable'
      };
    }

    const twitchSrc = extractTwitchEmbed(u);
    if (twitchSrc) {
      return {
        kind: 'iframe', route: 'AO VIVO · TWITCH',
        src: twitchSrc,
        thumb: 'https://www.google.com/s2/favicons?domain=twitch.tv&sz=128',
        domain: 'twitch.tv', blocked: false, provider: 'Twitch'
      };
    }

    if (/\.m3u8($|\?)/i.test(u)) {
      return {
        kind: 'hls', route: 'AO VIVO · STREAM HLS (.m3u8)',
        src: u, thumb: '', domain: extractUrlDomain(u), blocked: false, provider: 'Stream HLS'
      };
    }

    // ROTA 2 · ESTÚDIO DE SOM (Spotify, SoundCloud, Deezer, Áudio Direto)
    const spotSrc = extractSpotifyEmbed(u);
    if (spotSrc) {
      return {
        kind: 'audio_embed', route: 'ESTÚDIO DE SOM · SPOTIFY',
        src: spotSrc,
        thumb: 'https://www.google.com/s2/favicons?domain=open.spotify.com&sz=128',
        domain: 'open.spotify.com', blocked: false, provider: 'Spotify'
      };
    }
    if (/soundcloud\.com\/[^/]+\//i.test(u)) {
      return {
        kind: 'audio_embed', route: 'ESTÚDIO DE SOM · SOUNDCLOUD',
        src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&color=%2300f0ff&auto_play=false&visual=true`,
        thumb: 'https://www.google.com/s2/favicons?domain=soundcloud.com&sz=128',
        domain: 'soundcloud.com', blocked: false, provider: 'SoundCloud'
      };
    }
    const dzSrc = extractDeezerEmbed(u);
    if (dzSrc) {
      return {
        kind: 'audio_embed', route: 'ESTÚDIO DE SOM · DEEZER',
        src: dzSrc,
        thumb: 'https://www.google.com/s2/favicons?domain=deezer.com&sz=128',
        domain: 'deezer.com', blocked: false, provider: 'Deezer'
      };
    }

    // ROTA 4 · GRÁFICOS, BI & INTERATIVOS (Canva, Looker Studio, Power BI, Figma, Miro, CodePen, TradingView)
    if (/canva\.com\/design\//i.test(u)) {
      const canvaEmb = u.includes('embed') ? u : (u.replace(/\/(edit|view).*$/i, '/view') + '?embed');
      return {
        kind: 'iframe', route: 'GRÁFICO · CANVA INTERATIVO',
        src: canvaEmb, thumb: 'https://www.google.com/s2/favicons?domain=canva.com&sz=128',
        domain: 'canva.com', blocked: false, provider: 'Canva'
      };
    }
    if (/lookerstudio\.google\.com|datastudio\.google\.com/i.test(u)) {
      const lkEmb = u.includes('/embed/') ? u : u.replace(/\/reporting\//i, '/embed/reporting/');
      return {
        kind: 'iframe', route: 'BI & GRÁFICOS · LOOKER STUDIO',
        src: lkEmb, thumb: 'https://www.google.com/s2/favicons?domain=lookerstudio.google.com&sz=128',
        domain: 'lookerstudio.google.com', blocked: false, provider: 'Looker Studio'
      };
    }
    if (/app\.powerbi\.com\/view/i.test(u)) {
      return {
        kind: 'iframe', route: 'BI & GRÁFICOS · POWER BI',
        src: u, thumb: 'https://www.google.com/s2/favicons?domain=powerbi.microsoft.com&sz=128',
        domain: 'app.powerbi.com', blocked: false, provider: 'Power BI'
      };
    }
    if (/figma\.com\/(?:file|design|proto|board)\//i.test(u)) {
      return {
        kind: 'iframe', route: 'DESIGN · FIGMA INTERATIVO',
        src: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(u)}`,
        thumb: 'https://www.google.com/s2/favicons?domain=figma.com&sz=128',
        domain: 'figma.com', blocked: false, provider: 'Figma'
      };
    }
    if (/miro\.com\/app\/board\//i.test(u)) {
      const miroId = (u.match(/board\/([^/?#]+)/i) || [])[1] || '';
      return {
        kind: 'iframe', route: 'QUADRO · MIRO INTERATIVO',
        src: miroId ? `https://miro.com/app/live-embed/${miroId}/` : u,
        thumb: 'https://www.google.com/s2/favicons?domain=miro.com&sz=128',
        domain: 'miro.com', blocked: false, provider: 'Miro'
      };
    }
    if (/codepen\.io\/[^/]+\/pen\/([a-zA-Z0-9]+)/i.test(u)) {
      return {
        kind: 'iframe', route: 'CÓDIGO · CODEPEN',
        src: u.replace(/\/pen\//i, '/embed/') + '?default-tab=result&theme-id=dark',
        thumb: 'https://www.google.com/s2/favicons?domain=codepen.io&sz=128',
        domain: 'codepen.io', blocked: false, provider: 'CodePen'
      };
    }
    if (/tradingview\.com/i.test(u)) {
      return {
        kind: 'iframe', route: 'MERCADO · TRADINGVIEW',
        src: u, thumb: 'https://www.google.com/s2/favicons?domain=tradingview.com&sz=128',
        domain: 'tradingview.com', blocked: false, provider: 'TradingView'
      };
    }

    // ROTA 3C · BIBLIOTECA (PDF, Office, E-books)
    if (isUrlPdfLike(u, explicitKind)) {
      return {
        kind: 'pdf',
        route: 'BIBLIOTECA · LEITOR PDF',
        src: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(u)}`,
        rawUrl: u,
        thumb: '',
        domain: extractUrlDomain(u) || 'pdf',
        blocked: false,
        provider: 'Leitor PDF'
      };
    }

    if (isUrlOfficeDocLike(u, explicitKind)) {
      return {
        kind: 'office',
        route: 'BIBLIOTECA · DOCUMENTO OFFICE',
        src: `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(u)}`,
        rawUrl: u,
        thumb: '',
        domain: extractUrlDomain(u) || 'office',
        blocked: false,
        provider: 'Office Viewer'
      };
    }

    if (isUrlEbookLike(u, explicitKind)) {
      return {
        kind: 'ebook',
        route: 'BIBLIOTECA · E-BOOK',
        src: u, rawUrl: u, thumb: '',
        domain: extractUrlDomain(u) || 'ebook',
        blocked: false,
        provider: 'E-book Digital'
      };
    }

    // Mídia direta (Vídeo, Áudio, Imagem)
    if (isUrlVideoLike(u, explicitKind)) {
      return { kind: 'video', route: 'CINEMA · VÍDEO DIRETO', src: u, thumb: '', domain: extractUrlDomain(u), blocked: false, provider: 'Vídeo Web' };
    }

    if (isUrlAudioLike(u, explicitKind)) {
      return { kind: 'audio', route: 'ESTÚDIO DE SOM · ÁUDIO WEB', src: u, thumb: '', domain: extractUrlDomain(u), blocked: false, provider: 'Áudio Web' };
    }

    if (isUrlImageLike(u, explicitKind)) {
      return { kind: 'image', route: 'GALERIA · IMAGEM WEB', src: u, thumb: u, domain: extractUrlDomain(u), blocked: false, provider: 'Imagem Web' };
    }

    // ROTA 5 · PORTAIS, NOTÍCIAS, VITRINES & SHARE SOCIAL (Cartão Editorial Rico)
    const domain = extractUrlDomain(u);
    const isNews = isDomainInList(domain, NEWS_EDITORIAL_DOMAINS) || /\/(?:noticias|news|artigo|blog|materia|economia|tecnologia)\//i.test(u);
    const isShop = isDomainInList(domain, SHOP_EDITORIAL_DOMAINS);
    const knownBlocked = isDomainKnownFrameBlocked(domain) || isNews || isShop;
    const editorialType = isShop ? 'shop' : (isNews ? 'news' : 'social');
    const editorialLabel = isShop ? '🛍️ VITRINE / OFERTA' : (isNews ? '📰 PORTAL / NOTÍCIA' : '🌐 SHARE ONLINE');
    const favicon = domain ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128` : '';
    return {
      kind: 'web',
      route: editorialLabel,
      editorialType,
      editorialLabel,
      src: u,
      thumb: favicon,
      favicon,
      domain: domain || 'link-online',
      blocked: knownBlocked,
      provider: domain || 'Link Online'
    };
  }

  function resolvePortalThumb(item) {
    const raw = (item.coverUrl || item.mediaUrl || '').trim();
    if (!raw) return '';
    if (raw.startsWith('local://')) return blobUrlCache[raw] || '';
    const sb = resolveSmartBoxUrl(raw);
    return sb.thumb || '';
  }

  function resolvePortalEmbed(url, explicitKind) {
    return resolveSmartBoxUrl(url, explicitKind);
  }

  async function hydrateLocalBlobsForGrid() {
    let changed = false;
    const all = [...privateVaultItems, ...publicPosts];
    for (const it of all) {
      const urls = [it.mediaUrl, it.coverUrl, ...((it.medias || []).map(m => m.url))].filter(Boolean);
      for (const u of urls) {
        if (u.startsWith('local://') && !blobUrlCache[u]) {
          const resolved = await LocalBlobDB.getBlobUrl(u);
          if (resolved) changed = true;
        }
      }
    }
    if (changed) window.renderPortalGrid();
  }


  const TECH_DOSSIER_TABS = {
    overview: `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:9px">
        <div style="background:#0c0f16;border:1px solid rgba(0,240,255,.22);border-radius:9px;padding:8px">
          <div style="font:700 10px 'JetBrains Mono',monospace;color:#00f0ff">📺 BRUTE_MAN TV™</div>
          <div style="font-size:10.5px;color:#b8c4d4;margin-top:3px">Telão 24/7, SmartBox de links universais, Modo Cinema 2D e recepção ao vivo da Bancada.</div>
        </div>
        <div style="background:#0c0f16;border:1px solid rgba(255,157,59,.25);border-radius:9px;padding:8px">
          <div style="font:700 10px 'JetBrains Mono',monospace;color:#ff9d3b">🌐 BruteMan_Tv SOCIAL</div>
          <div style="font-size:10.5px;color:#b8c4d4;margin-top:3px">Vitrine pública + cofres privativos por criador, grade adaptativa (16:9 / 1:1) e curadoria.</div>
        </div>
        <div style="background:#0c0f16;border:1px solid rgba(168,85,247,.25);border-radius:9px;padding:8px">
          <div style="font:700 10px 'JetBrains Mono',monospace;color:#d8b4fe">⚡ Bancada HB Studio</div>
          <div style="font-size:10.5px;color:#b8c4d4;margin-top:3px">Renderização Canvas HD em tempo real, HUDs, corte de clipes, TTS IA e ponte Google Flow.</div>
        </div>
        <div style="background:#0c0f16;border:1px solid rgba(34,197,94,.25);border-radius:9px;padding:8px">
          <div style="font:700 10px 'JetBrains Mono',monospace;color:#4ade80">☁️ Sync 1-Clique</div>
          <div style="font-size:10.5px;color:#b8c4d4;margin-top:3px">Publicação direta no repositório sem servidor intermediário, funcionando no PC e no celular.</div>
        </div>
      </div>
      <div style="background:rgba(0,240,255,.06);border:1px solid rgba(0,240,255,.2);border-radius:8px;padding:7px 9px;font-size:10.5px;color:#cfe8f5">
        <b>Arquitetura Leve:</b> Mídias pesadas rodam direto via links do Google Drive, YouTube e Flow, mantendo os arquivos JSON abaixo de 20 KB para carregamento instantâneo.
      </div>`,
    security: `
      <div style="display:flex;flex-direction:column;gap:7px">
        <div style="background:#0c0f16;border:1px solid rgba(255,255,255,.09);border-radius:8px;padding:8px">
          <div style="font:700 10.5px 'JetBrains Mono',monospace;color:#00f0ff">🗝️ Autenticação Assimétrica (Passfile)</div>
          <div style="font-size:10.5px;color:#b8c4d4;margin-top:2px">Cada criador possui uma Chave Privada portátil (<code>.json</code>) validada por hash criptográfico <b>SHA-256</b>. Nenhuma senha ou token fica exposto nos arquivos públicos.</div>
        </div>
        <div style="background:#0c0f16;border:1px solid rgba(255,255,255,.09);border-radius:8px;padding:8px">
          <div style="font:700 10.5px 'JetBrains Mono',monospace;color:#ff9d3b">🔒 Isolamento Público × Privativo</div>
          <div style="font-size:10.5px;color:#b8c4d4;margin-top:2px">Rascunhos e arquivos locais (<code>IndexedDB</code>) ficam restritos ao cofre do autor. Visitantes acessam apenas o feed público homologado em modo somente leitura.</div>
        </div>
        <div style="background:#0c0f16;border:1px solid rgba(255,255,255,.09);border-radius:8px;padding:8px">
          <div style="font:700 10.5px 'JetBrains Mono',monospace;color:#4ade80">🛡️ Política Zero-Base64 & Trava 15 MB</div>
          <div style="font-size:10.5px;color:#b8c4d4;margin-top:2px">Imagens e miniaturas locais são otimizadas para arquivos binários leves em <code>midias/</code>, evitando travamentos de memória no navegador.</div>
        </div>
      </div>`,
    versions: `
      <div style="display:flex;flex-direction:column;gap:6px;font-size:10.5px">
        <div style="background:#0c0f16;border-left:3px solid #22c55e;border-radius:6px;padding:6px 9px">
          <b style="color:#4ade80;font-family:'JetBrains Mono',monospace">ver11 (Atual · SmartBox Universal &amp; Palco TV)</b> · Motor <b>SmartBox Universal (6 Rotas)</b> cobrindo PDFs, Office, E-books, Pastas do Drive, Playlists YT, Loom, Twitch, HLS, Spotify, SoundCloud, Canva, Looker/Power BI, Figma, Miro e Cartões Editoriais de Notícias; <b>4 Modos de Escala (`50%`, `ATUAL`, `REAL`, `+50%`) + Mãozinha (`✋`)</b> no preview e <b>Addon Palco TV (`palco_tv/`)</b> com Ambilight, 2 Cards `1:1` contextuais + QR Code e Cabine Curva 3D Leve.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #00f0ff;border-radius:6px;padding:6px 9px">
          <b style="color:#00f0ff;font-family:'JetBrains Mono',monospace">v5.4.0 (Modular)</b> · Arquitetura desmembrada em 6 arquivos independentes (<code>hb_ui.css</code> + <code>hb_core</code> + <code>hb_banco</code> + <code>hb_bancada</code> + <code>hb_social</code>), <b>Firestore Realtime completo</b> (posts + interações + deletes + tv_queue), <b>Drive OAuth leitura/escrita</b>, <b>NanoBanana Img2Img + Fallback Free</b>, capa <code>coverUrl</code> preservada na nuvem e blindagem <code>Read-Only</code> restaurada.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #00f0ff;border-radius:6px;padding:6px 9px">
          <b style="color:#00f0ff;font-family:'JetBrains Mono',monospace">v5.2.6 – v5.3</b> · Unificação bidirecional Local ↔ Nuvem, carrossel direto nos cards, formato Shorts 9:16, CRUD inline no banco, reações/comentários, Deep Links e Revista Digital Viva.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #ff9d3b;border-radius:6px;padding:6px 9px">
          <b style="color:#ff9d3b;font-family:'JetBrains Mono',monospace">v5.2.3 (Marco 20 Presets)</b> · Expansão para <b>20 Presets Cyber/Hacker</b> na Bancada, comando <code>+ Varredura</code>, teto de 300 MB no laboratório, trava anti-loop e captura de frame como capa de vídeo.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #38bdf8;border-radius:6px;padding:6px 9px">
          <b style="color:#38bdf8;font-family:'JetBrains Mono',monospace">v5.0</b> · Motor <b>HB_GitHubDB</b> em mão de duas vias (<code>feed_global.json</code> único + <code>midias/</code> até 15 MB/arq · teto 300 MB) e confirmação animada nos bastidores.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #00f0ff;border-radius:6px;padding:6px 9px">
          <b style="color:#00f0ff;font-family:'JetBrains Mono',monospace">v4.5</b> · Clipes até 15s (faixa deslizante 10s/15s), captura de guia com áudio, mixer de trilha sonora e triagem TV.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #38bdf8;border-radius:6px;padding:6px 9px">
          <b style="color:#38bdf8;font-family:'JetBrains Mono',monospace">v4.4</b> · Catálogo unificado de referências, sincronização consolidada e blindagem de autoria.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #00f0ff;border-radius:6px;padding:6px 9px">
          <b style="color:#00f0ff;font-family:'JetBrains Mono',monospace">v4.3.5</b> · Identidade <i>BruteMan_Tv SOCIAL</i>, menu lateral retrátil (<code>☰</code>) e grade redimensionável 16:9 / 1:1.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #a855f7;border-radius:6px;padding:6px 9px">
          <b style="color:#d8b4fe;font-family:'JetBrains Mono',monospace">v4.3 – v4.3.4</b> · Par de chaves SHA-256, publicação 1-clique na nuvem e pastas individuais por usuário.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #ff9d3b;border-radius:6px;padding:6px 9px">
          <b style="color:#ff9d3b;font-family:'JetBrains Mono',monospace">v4.1 – v4.2</b> · Rede Social como tela principal e esteira bidirecional Bancada ↔ Feed Particular.
        </div>
        <div style="background:#0c0f16;border-left:3px solid #64748b;border-radius:6px;padding:6px 9px">
          <b style="color:#94a3b8;font-family:'JetBrains Mono',monospace">v1.0 – v3.3</b> · Estúdio Clássico, SmartBox TV, cofre privativo e índice dos 10 Privilegiados.
        </div>
      </div>`
  };

  window.switchTechDossierTab = function(tabKey, btnEl) {
    document.querySelectorAll('#tdTabsBar .pf-ftab').forEach(b => b.classList.remove('act'));
    if (btnEl) btnEl.classList.add('act');
    if (el('tdBodyBox')) {
      el('tdBodyBox').innerHTML = TECH_DOSSIER_TABS[tabKey] || TECH_DOSSIER_TABS.overview;
    }
  };

  window.openTechDossierModal = function() {
    const firstBtn = document.querySelector('#tdTabsBar .pf-ftab[data-td="overview"]');
    window.switchTechDossierTab('overview', firstBtn);
    if (el('pfTechDossierModalBg')) el('pfTechDossierModalBg').classList.add('open');
  };

  window.closeTechDossierModal = function() {
    if (el('pfTechDossierModalBg')) el('pfTechDossierModalBg').classList.remove('open');
  };



  // Shared v5.4 module state (accessible across hb_banco, hb_bancada & hb_social)
  let triageFilterMode = 'ALL';
  let inlineEditingRefIdx = -1;
  let modalIsReadOnly = false;
  const SOCIAL_INTERACTIONS_KEY = 'hb_social_interactions_v1';
  const PROMPT_CATALOG_KEY = 'hb_prompt_catalog_v1';
  const GDRIVE_OAUTH_KEY = 'hb_gdrive_oauth_cfg_v1';
  const FIRESTORE_CFG_KEY = 'hb_firestore_cfg_v1';
  window.HB.ready = true;
