/* =====================================================================
 * BRUTE_MAN TV™ · CONTROLADOR DO PALCO DE MONITORES ver11 (hb_tv_palco.js)
 * SmartBox Universal (6 Rotas) + Ambilight + 2 Cards 1:1 + 4 Escalas + ✋
 * ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);

  const state = {
    screenMode: 'cabine', // '2d' | 'cabine' | '3d-lite'
    aspectMode: 'shorts', // 'shorts' | 'wide'
    scaleMode: 'fit',     // '50' | 'fit' | 'real' | '150'
    handActive: false,
    tx: 0,
    ty: 0,
    channelTag: 'beauty',
    vitrine: {
      ofertas: [
        {
          id: 'of_fone_x55',
          tags: ['all', 'beauty', 'tech', 'cyberpunk', 'shorts'],
          badge: 'OFERTA',
          title: 'FONE X55 BLUETOOTH PRO',
          subtitle: 'Grave reforçado · Cancelamento ativo',
          price: 'R$ 33,90',
          cta: 'VER OFERTA ↗',
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=640&q=80',
          url: 'https://shopee.com.br/'
        },
        {
          id: 'of_ferramenta_bruta',
          tags: ['ferramentas', 'raiz', 'carros', 'motos'],
          badge: 'INDICADO',
          title: 'ALICATE MULTIFUNÇÃO TÁTICO',
          subtitle: 'Aço carbono · Estojo de cinto',
          price: 'R$ 59,90',
          cta: 'VER OFERTA ↗',
          image: 'https://images.unsplash.com/photo-1581783898377-1c85bf937427?auto=format&fit=crop&w=640&q=80',
          url: 'https://shopee.com.br/'
        }
      ],
      patrocinadores: [
        {
          id: 'pat_maria_morena',
          tags: ['all', 'beauty', 'shorts', 'moda'],
          badge: 'PATROCINADOR',
          title: 'MARIA MORENA STUDIO',
          subtitle: 'Infusion Professional Oil · Cabelos de Luxo',
          cta: 'WHATSAPP',
          image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=640&q=80',
          url: 'https://wa.me/5538999999999?text=Oi%20vim%20pela%20BRUTE_MAN%20TV'
        },
        {
          id: 'pat_ecossistema_hb',
          tags: ['tech', 'cyberpunk', 'raiz'],
          badge: 'CLUBE 10 PRIVILEGIADOS',
          title: 'BRUTE_MAN SOCIAL & TV',
          subtitle: 'Publique seus projetos e entre na grade 24/7',
          cta: 'ABRIR REDE SOCIAL',
          image: '',
          url: './social/index.html'
        }
      ]
    },
    offerIdx: 0,
    sponsorIdx: 0
  };

  function qrImgUrl(targetUrl) {
    return `https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=2&data=${encodeURIComponent(targetUrl || 'https://bruto-man.github.io/brute_man_tv/')}`;
  }

  function extractDomain(u) {
    try { return new URL(u).hostname.replace(/^www\./i, ''); } catch (e) { return ''; }
  }

  function resolveTvSmartBox(rawUrl) {
    const u = String(rawUrl || '').trim();
    if (!u) return { kind: 'none', route: 'VAZIO', src: '', thumb: '', wide: false };

    // 1. Pasta do Google Drive
    const folderM = u.match(/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]{12,})/i);
    if (folderM) {
      return { kind: 'iframe', route: 'BIBLIOTECA · PASTA DRIVE', wide: true, src: `https://drive.google.com/embeddedfolderview?id=${folderM[1]}#grid`, thumb: '' };
    }

    // 2. Google Drive / Docs / Sheets / Slides / Forms
    const driveM = u.match(/(?:drive|docs)\.google\.com\/(?:file|videos|images|document|presentation|spreadsheets|forms)\/d\/(?:e\/)?([a-zA-Z0-9_-]{15,})/i) || u.match(/[?&]id=([a-zA-Z0-9_-]{15,})/i);
    if (driveM && /drive\.google\.com|docs\.google\.com/i.test(u)) {
      const isForm = /docs\.google\.com\/forms\//i.test(u);
      const isDoc = /\/(?:document|presentation|spreadsheets)\/d\//i.test(u);
      const src = isForm
        ? (u.includes('embedded=true') ? u : u.replace(/\/(?:edit|viewform).*$/i, '/viewform?embedded=true'))
        : (isDoc ? u.replace(/\/(edit|view).*$/i, '/preview') : `https://drive.google.com/file/d/${driveM[1]}/preview?rm=minimal`);
      return {
        kind: 'iframe',
        route: isForm ? 'AULA · GOOGLE FORMS' : (isDoc ? 'DOCS / PLANILHA' : 'CINEMA · GOOGLE DRIVE'),
        wide: isDoc || isForm,
        src,
        thumb: `https://drive.google.com/thumbnail?id=${driveM[1]}&sz=w1000`
      };
    }

    // 3. YouTube (Vídeo, Shorts, Live e Playlist)
    const ytM = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
    const ytListM = u.match(/[?&]list=([a-zA-Z0-9_-]{10,})/i);
    if (ytM) {
      const isShort = /\/shorts\//i.test(u);
      const listQs = ytListM ? `&list=${encodeURIComponent(ytListM[1])}` : '';
      return {
        kind: 'iframe',
        route: isShort ? 'CINEMA · SHORTS 9:16' : (ytListM ? 'AULA · PLAYLIST YT' : 'CINEMA · YOUTUBE'),
        wide: !isShort,
        src: `https://www.youtube.com/embed/${ytM[1]}?autoplay=0&rel=0${listQs}`,
        thumb: `https://i.ytimg.com/vi/${ytM[1]}/hqdefault.jpg`
      };
    }
    if (ytListM && /youtube\.com/i.test(u)) {
      return { kind: 'iframe', route: 'AULA · PLAYLIST YT', wide: true, src: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(ytListM[1])}`, thumb: '' };
    }

    // 4. Vimeo, Dailymotion, Loom, Twitch, Streamable
    const vmM = u.match(/(?:vimeo\.com\/|player\.vimeo\.com\/video\/)(\d{6,12})/i);
    if (vmM) return { kind: 'iframe', route: 'CINEMA · VIMEO', wide: true, src: `https://player.vimeo.com/video/${vmM[1]}`, thumb: `https://vumbnail.com/${vmM[1]}.jpg` };

    const dmM = u.match(/(?:dailymotion\.com\/(?:video|embed\/video)\/|dai\.ly\/)([a-zA-Z0-9]+)/i);
    if (dmM) return { kind: 'iframe', route: 'CINEMA · DAILYMOTION', wide: true, src: `https://www.dailymotion.com/embed/video/${dmM[1]}`, thumb: `https://www.dailymotion.com/thumbnail/video/${dmM[1]}` };

    const loomM = u.match(/loom\.com\/(?:share|embed)\/([a-f0-9]{20,40})/i);
    if (loomM) return { kind: 'iframe', route: 'AULA VIRTUAL · LOOM', wide: true, src: `https://www.loom.com/embed/${loomM[1]}`, thumb: '' };

    const strmM = u.match(/streamable\.com\/(?:e\/)?([a-zA-Z0-9]{4,12})/i);
    if (strmM) return { kind: 'iframe', route: 'CINEMA · STREAMABLE', wide: true, src: `https://streamable.com/e/${strmM[1]}`, thumb: '' };

    const host = (window.location && window.location.hostname) || 'localhost';
    const twVid = u.match(/twitch\.tv\/videos\/(\d+)/i);
    if (twVid) return { kind: 'iframe', route: 'AO VIVO · TWITCH', wide: true, src: `https://player.twitch.tv/?video=${twVid[1]}&parent=${encodeURIComponent(host)}&autoplay=false`, thumb: '' };
    const twCh = u.match(/twitch\.tv\/([a-zA-Z0-9_]{3,30})(?:\/?(?:\?.*)?)$/i);
    if (twCh) return { kind: 'iframe', route: 'AO VIVO · TWITCH', wide: true, src: `https://player.twitch.tv/?channel=${twCh[1]}&parent=${encodeURIComponent(host)}&muted=true`, thumb: '' };

    // 5. Áudio & Podcasts (Spotify, SoundCloud, Deezer, MP3/WAV)
    const spM = u.match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/i);
    if (spM) return { kind: 'iframe', route: 'ESTÚDIO DE SOM · SPOTIFY', wide: true, src: `https://open.spotify.com/embed/${spM[1].toLowerCase()}/${spM[2]}?utm_source=generator&theme=0`, thumb: '' };
    if (/soundcloud\.com\/[^/]+\//i.test(u)) {
      return { kind: 'iframe', route: 'ESTÚDIO DE SOM · SOUNDCLOUD', wide: true, src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&color=%2300f0ff&auto_play=false&visual=true`, thumb: '' };
    }
    const dzM = u.match(/deezer\.com\/(?:[a-z]{2}\/)?(track|album|playlist|episode|podcast)\/(\d+)/i);
    if (dzM) return { kind: 'iframe', route: 'ESTÚDIO DE SOM · DEEZER', wide: true, src: `https://widget.deezer.com/widget/dark/${dzM[1].toLowerCase()}/${dzM[2]}`, thumb: '' };
    if (/\.(mp3|wav|m4a|aac|opus|flac)($|\?)/i.test(u)) return { kind: 'audio', route: 'ESTÚDIO DE SOM · ÁUDIO', wide: true, src: u, thumb: '' };

    // 6. Gráficos & Interativos (Canva, Looker Studio, Power BI, Figma, Miro, CodePen, TradingView)
    if (/canva\.com\/design\//i.test(u)) {
      return { kind: 'iframe', route: 'GRÁFICO · CANVA', wide: true, src: u.includes('embed') ? u : (u.replace(/\/(edit|view).*$/i, '/view') + '?embed'), thumb: '' };
    }
    if (/lookerstudio\.google\.com|datastudio\.google\.com/i.test(u)) {
      return { kind: 'iframe', route: 'BI · LOOKER STUDIO', wide: true, src: u.includes('/embed/') ? u : u.replace(/\/reporting\//i, '/embed/reporting/'), thumb: '' };
    }
    if (/app\.powerbi\.com\/view/i.test(u) || /tradingview\.com/i.test(u)) {
      return { kind: 'iframe', route: 'BI / MERCADO AO VIVO', wide: true, src: u, thumb: '' };
    }
    if (/figma\.com\/(?:file|design|proto|board)\//i.test(u)) {
      return { kind: 'iframe', route: 'DESIGN · FIGMA', wide: true, src: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(u)}`, thumb: '' };
    }
    if (/miro\.com\/app\/board\//i.test(u)) {
      const mId = (u.match(/board\/([^/?#]+)/i) || [])[1] || '';
      return { kind: 'iframe', route: 'QUADRO · MIRO', wide: true, src: mId ? `https://miro.com/app/live-embed/${mId}/` : u, thumb: '' };
    }
    if (/codepen\.io\/[^/]+\/pen\/([a-zA-Z0-9]+)/i.test(u)) {
      return { kind: 'iframe', route: 'CÓDIGO · CODEPEN', wide: true, src: u.replace(/\/pen\//i, '/embed/') + '?default-tab=result&theme-id=dark', thumb: '' };
    }

    // 7. Biblioteca (PDF, Office & E-books)
    if (/\.pdf($|\?|#)/i.test(u)) {
      return { kind: 'iframe', route: 'BIBLIOTECA · PDF', wide: true, src: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(u)}`, thumb: '' };
    }
    if (/\.(docx?|pptx?|xlsx?|odt|ods|odp)($|\?|#)/i.test(u)) {
      return { kind: 'iframe', route: 'BIBLIOTECA · OFFICE', wide: true, src: `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(u)}`, thumb: '' };
    }
    if (/\.(epub|mobi|azw3)($|\?|#)/i.test(u)) {
      return { kind: 'editorial', route: 'BIBLIOTECA · E-BOOK', wide: true, src: u, domain: extractDomain(u) || 'E-book Digital', thumb: '' };
    }

    // 8. Mídia Direta (HLS, MP4/WebM, Imagem)
    if (/\.m3u8($|\?)/i.test(u)) return { kind: 'hls', route: 'AO VIVO · STREAM HLS', wide: true, src: u, thumb: '' };
    if (/\.(mp4|webm|ogg|mov)($|\?)/i.test(u) || u.startsWith('blob:')) return { kind: 'video', route: 'CINEMA · VÍDEO DIRETO', wide: false, src: u, thumb: '' };
    if (/\.(jpg|jpeg|jfif|png|webp|gif|svg|bmp)($|\?)/i.test(u)) return { kind: 'image', route: 'GALERIA · IMAGEM', wide: false, src: u, thumb: u };

    // 9. Portais, Notícias & Vitrines (Cartão Editorial)
    const domain = extractDomain(u);
    const isEditorial = /(globo\.com|uol\.com\.br|cnn|bbc|r7\.com|terra\.com\.br|metropoles|tecnoblog|tecmundo|canaltech|shopee|mercadolivre|amazon|instagram|facebook|tiktok|x\.com|twitter)/i.test(domain);
    if (isEditorial) {
      return { kind: 'editorial', route: 'CARTÃO EDITORIAL', wide: true, src: u, domain, thumb: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128` };
    }

    return { kind: 'iframe', route: 'WEB EMBED', wide: true, src: u, thumb: '' };
  }

  function pickContextualItem(list, tag, idxOffset = 0) {
    if (!Array.isArray(list) || !list.length) return null;
    const t = String(tag || 'all').toLowerCase();
    const matched = list.filter(x => Array.isArray(x.tags) && (x.tags.includes(t) || x.tags.includes('all')));
    const pool = matched.length ? matched : list;
    return pool[Math.abs(idxOffset) % pool.length];
  }

  function renderWings() {
    const of = pickContextualItem(state.vitrine.ofertas, state.channelTag, state.offerIdx);
    const pt = pickContextualItem(state.vitrine.patrocinadores, state.channelTag, state.sponsorIdx);

    if (of && $('wingLeft')) {
      $('wingLeft').innerHTML = `
        <div class="tv-wing-media">
          ${of.image ? `<img src="${of.image}" alt="${of.title}" referrerpolicy="no-referrer">` : '<span style="font-size:34px">🛍️</span>'}
          <span class="tv-wing-badge">${of.badge || 'OFERTA'}</span>
        </div>
        <div class="tv-wing-info">
          <div style="min-width:0">
            <div class="tv-wing-title">${of.title}</div>
            <div class="tv-wing-sub">${of.subtitle || ''}</div>
            <div class="tv-wing-price">${of.price || ''}</div>
          </div>
          <img class="tv-wing-qr" src="${qrImgUrl(of.url)}" alt="QR Oferta" title="Aponte a câmera do celular">
        </div>
        <a class="tv-wing-cta" href="${of.url}" target="_blank" rel="noopener">${of.cta || 'VER OFERTA ↗'}</a>
      `;
    }

    if (pt && $('wingRight')) {
      $('wingRight').innerHTML = `
        <div class="tv-wing-media">
          ${pt.image ? `<img src="${pt.image}" alt="${pt.title}" referrerpolicy="no-referrer">` : '<span style="font-size:34px">🛡️</span>'}
          <span class="tv-wing-badge">${pt.badge || 'PATROCINADOR'}</span>
        </div>
        <div class="tv-wing-info">
          <div style="min-width:0">
            <div class="tv-wing-title">${pt.title}</div>
            <div class="tv-wing-sub">${pt.subtitle || ''}</div>
          </div>
          <img class="tv-wing-qr" src="${qrImgUrl(pt.url)}" alt="QR Patrocinador" title="Aponte a câmera do celular">
        </div>
        <a class="tv-wing-cta" href="${pt.url}" target="_blank" rel="noopener">${pt.cta || 'ACESSAR ↗'}</a>
      `;
    }
  }

  function applyTransform() {
    const tr = $('tvMediaTransform');
    const shield = $('tvHandShield');
    if (tr) {
      let sc = 1;
      tr.classList.remove('mode-real');
      if (state.scaleMode === '50') sc = 0.5;
      else if (state.scaleMode === '150') sc = 1.5;
      else if (state.scaleMode === 'real') { sc = 1; tr.classList.add('mode-real'); }
      tr.style.transform = `translate3d(${state.tx}px, ${state.ty}px, 0) scale(${sc})`;
    }
    if (shield) shield.classList.toggle('active', !!state.handActive);
    document.querySelectorAll('.tv-sc-btn[data-scale]').forEach(b => {
      b.classList.toggle('act', b.dataset.scale === state.scaleMode);
    });
    const hb = $('btnTvHand');
    if (hb) hb.classList.toggle('hand-on', !!state.handActive);
  }

  window.setTvScreenMode = function (mode) {
    state.screenMode = ['2d', 'cinema-2d', 'cabine', '3d-lite'].includes(mode) ? mode : 'cabine';
    const fr = $('tvStageFrame');
    if (fr) {
      fr.setAttribute('data-screen', state.screenMode);
      fr.setAttribute('data-perf', (state.screenMode === '2d' || state.screenMode === 'cinema-2d') ? '2d' : '3d-lite');
    }
    document.querySelectorAll('.tv-btn[data-screen]').forEach(b => {
      b.classList.toggle('act', b.dataset.screen === state.screenMode);
    });
  };

  window.setTvAspectMode = function (aspect) {
    state.aspectMode = aspect === 'wide' ? 'wide' : 'shorts';
    const fr = $('tvStageFrame');
    if (fr) {
      fr.classList.toggle('mode-shorts', state.aspectMode === 'shorts');
      fr.classList.toggle('mode-wide', state.aspectMode === 'wide');
    }
    document.querySelectorAll('.tv-btn[data-aspect]').forEach(b => {
      b.classList.toggle('act', b.dataset.aspect === state.aspectMode);
    });
  };

  window.setTvScale = function (mode) {
    state.scaleMode = mode || 'fit';
    if (mode === 'fit' || mode === '50') { state.tx = 0; state.ty = 0; }
    if (mode === '150' || mode === 'real') { state.handActive = true; }
    applyTransform();
  };

  window.toggleTvHand = function () {
    state.handActive = !state.handActive;
    applyTransform();
  };


  window.tvTransportTogglePlay = function () {
    const tr = $('tvMediaTransform');
    const v = tr ? tr.querySelector('video, audio') : null;
    const btn = $('btnCinemaPlay');
    if (v) {
      if (v.paused) { v.play().catch(() => {}); if (btn) btn.textContent = '⏸ PAUSE'; }
      else { v.pause(); if (btn) btn.textContent = '▶ PLAY'; }
    } else if (btn) {
      btn.textContent = btn.textContent.includes('PLAY') ? '⏸ PAUSE' : '▶ PLAY';
    }
  };

  window.tvTransportPrev = function () {
    window.cycleTvWings();
  };

  window.tvTransportNext = function () {
    window.cycleTvWings();
  };

  window.tvTransportVolume = function (val) {
    const tr = $('tvMediaTransform');
    const v = tr ? tr.querySelector('video, audio') : null;
    if (v) {
      v.muted = Number(val) === 0;
      v.volume = Math.min(1, Math.max(0, Number(val) / 100));
    }
  };

  window.cycleTvWings = function () {
    state.offerIdx++;
    state.sponsorIdx++;
    renderWings();
  };

  window.loadTvMediaUrl = function (rawUrl, titleOpt = '', capaOpt = '') {
    const u = String(rawUrl || ($('tvUrlIn') ? $('tvUrlIn').value : '')).trim();
    if (!u) return;
    const tr = $('tvMediaTransform');
    const amb = $('tvAmbilight');
    if (!tr) return;

    const sb = resolveTvSmartBox(u);
    window.setTvAspectMode(sb.wide ? 'wide' : 'shorts');
    const ambThumb = capaOpt || sb.thumb || '';
    let html = '';

    if (sb.kind === 'iframe') {
      html = `<iframe src="${sb.src}" allow="autoplay; fullscreen; encrypted-media" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
    } else if (sb.kind === 'video') {
      html = `<video src="${sb.src}" controls autoplay loop playsinline></video>`;
    } else if (sb.kind === 'hls') {
      const vidId = 'tvHls_' + Date.now();
      html = `<video id="${vidId}" controls autoplay playsinline></video>`;
      setTimeout(() => {
        const v = $(vidId);
        if (!v) return;
        if (v.canPlayType && v.canPlayType('application/vnd.apple.mpegurl')) { v.src = sb.src; return; }
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js';
        s.onload = () => {
          if (window.Hls && window.Hls.isSupported()) {
            const hls = new window.Hls(); hls.loadSource(sb.src); hls.attachMedia(v);
          } else v.src = sb.src;
        };
        document.head.appendChild(s);
      }, 30);
    } else if (sb.kind === 'audio') {
      html = `<div style="text-align:center;padding:24px"><div style="font-size:42px;margin-bottom:10px">🎧</div><audio src="${sb.src}" controls autoplay style="width:90%;max-width:460px"></audio></div>`;
    } else if (sb.kind === 'image') {
      html = `<img src="${sb.src}" alt="${titleOpt || 'Mídia'}" referrerpolicy="no-referrer">`;
    } else if (sb.kind === 'editorial') {
      html = `<div style="text-align:center;padding:26px;max-width:480px">
        ${sb.thumb ? `<img src="${sb.thumb}" style="width:48px;height:48px;border-radius:10px;margin-bottom:10px" alt="">` : '<div style="font-size:36px;margin-bottom:8px">📘</div>'}
        <div style="font:800 13px 'JetBrains Mono',monospace;color:#00f0ff">${sb.domain}</div>
        <p style="font-size:12px;color:#cbd5e1;margin:10px 0 14px">Cartão Editorial SmartBox: este conteúdo externo permanece acessível em 1 clique.</p>
        <a href="${sb.src}" target="_blank" rel="noopener" class="tv-btn amber" style="text-decoration:none;display:inline-block">↗ Abrir Conteúdo na Fonte</a>
      </div>`;
    }

    tr.innerHTML = html;
    if (amb) amb.style.backgroundImage = ambThumb ? `url('${ambThumb}')` : '';
    if ($('tvActiveTitle')) $('tvActiveTitle').textContent = `${sb.route} · ${titleOpt || u.slice(0, 44)}`;
    state.scaleMode = 'fit'; state.handActive = false; state.tx = 0; state.ty = 0;
    applyTransform();
  };

  function initHandPan() {
    const shield = $('tvHandShield');
    const tr = $('tvMediaTransform');
    if (!shield) return;
    let dragging = false, sx = 0, sy = 0, bx = 0, by = 0;

    shield.addEventListener('pointerdown', e => {
      if (!state.handActive) return;
      e.preventDefault();
      dragging = true; sx = e.clientX; sy = e.clientY;
      bx = state.tx; by = state.ty;
      shield.classList.add('dragging');
      if (tr) tr.classList.add('dragging');
      try { shield.setPointerCapture(e.pointerId); } catch (err) {}
    });
    shield.addEventListener('pointermove', e => {
      if (!dragging) return;
      state.tx = Math.round(bx + (e.clientX - sx));
      state.ty = Math.round(by + (e.clientY - sy));
      applyTransform();
    });
    const stop = () => {
      if (!dragging) return;
      dragging = false;
      shield.classList.remove('dragging');
      if (tr) tr.classList.remove('dragging');
    };
    shield.addEventListener('pointerup', stop);
    shield.addEventListener('pointercancel', stop);
    shield.addEventListener('dblclick', () => {
      state.tx = 0; state.ty = 0; state.scaleMode = 'fit'; applyTransform();
    });
    shield.addEventListener('wheel', e => {
      if (!state.handActive) return;
      e.preventDefault();
      state.ty = Math.round(state.ty - e.deltaY * 0.45);
      applyTransform();
    }, { passive: false });
  }

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('hb_brute_cast');
      bc.onmessage = ev => {
        const d = ev && ev.data;
        if (d && d.type === 'HB_PORTAL_CAST' && d.url) {
          window.loadTvMediaUrl(d.url, d.title || 'Transmissão HB Studio', d.capa || '');
        }
      };
    }
  } catch (e) {}
  window.addEventListener('storage', ev => {
    if (ev && ev.key === 'hb_last_portal_cast' && ev.newValue) {
      try {
        const d = JSON.parse(ev.newValue);
        if (d && d.url) window.loadTvMediaUrl(d.url, d.title || 'Transmissão HB Studio', d.capa || '');
      } catch (e) {}
    }
  });

  async function boot() {
    initHandPan();
    window.setTvScreenMode('cabine');
    window.setTvAspectMode('shorts');
    try {
      const r = await fetch('./vitrine_cards_1x1.json?t=' + Date.now(), { cache: 'no-store' });
      if (r.ok) state.vitrine = await r.json();
    } catch (e) {}
    renderWings();
    try {
      const last = JSON.parse(localStorage.getItem('hb_last_portal_cast') || 'null');
      if (last && last.url && !last.url.startsWith('blob:')) {
        window.loadTvMediaUrl(last.url, last.title || 'Última Transmissão', last.capa || '');
        return;
      }
    } catch (e) {}
    if ($('tvAmbilight')) {
      $('tvAmbilight').style.backgroundImage = "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=70')";
    }
  }

  boot();
})();
