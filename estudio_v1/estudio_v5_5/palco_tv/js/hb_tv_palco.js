/* =====================================================================
 * BRUTE_MAN TV™ · CONTROLADOR DO PALCO DE MONITORES v5.5 (hb_tv_palco.js)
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
    vitrine: { ofertas: [], patrocinadores: [] },
    offerIdx: 0,
    sponsorIdx: 0
  };

  function qrImgUrl(targetUrl) {
    return `https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=2&data=${encodeURIComponent(targetUrl || 'https://bruto-man.github.io/brute_man_tv/')}`;
  }

  function extractYt(u) {
    const m = String(u || '').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
    return m ? m[1] : '';
  }

  function extractDrive(u) {
    const m = String(u || '').match(/(?:drive|docs)\.google\.com\/(?:file|videos|images|document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]{15,})/i);
    return m ? m[1] : '';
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
    state.screenMode = ['2d', 'cabine', '3d-lite'].includes(mode) ? mode : 'cabine';
    const fr = $('tvStageFrame');
    if (fr) {
      fr.setAttribute('data-screen', state.screenMode);
      fr.setAttribute('data-perf', state.screenMode === '2d' ? '2d' : '3d-lite');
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

    const ytId = extractYt(u);
    const gid = extractDrive(u);
    let html = '';
    let ambThumb = capaOpt || '';

    if (ytId) {
      const isShort = /\/shorts\//i.test(u);
      window.setTvAspectMode(isShort ? 'shorts' : 'wide');
      ambThumb = ambThumb || `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
      html = `<iframe src="https://www.youtube.com/embed/${ytId}?autoplay=0&rel=0" allow="autoplay; fullscreen; encrypted-media"></iframe>`;
    } else if (gid) {
      ambThumb = ambThumb || `https://drive.google.com/thumbnail?id=${gid}&sz=w1000`;
      html = `<iframe src="https://drive.google.com/file/d/${gid}/preview?rm=minimal" allow="autoplay; fullscreen"></iframe>`;
    } else if (/\.pdf($|\?)/i.test(u)) {
      window.setTvAspectMode('wide');
      html = `<iframe src="https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(u)}"></iframe>`;
    } else if (/\.(mp4|webm|ogg|mov)($|\?)/i.test(u) || u.startsWith('blob:')) {
      html = `<video src="${u}" controls autoplay loop playsinline></video>`;
    } else if (/\.(jpg|jpeg|jfif|png|webp|gif)($|\?)/i.test(u)) {
      ambThumb = ambThumb || u;
      html = `<img src="${u}" alt="${titleOpt || 'Mídia'}" referrerpolicy="no-referrer">`;
    } else {
      window.setTvAspectMode('wide');
      html = `<iframe src="${u}" referrerpolicy="no-referrer"></iframe>`;
    }

    tr.innerHTML = html;
    if (amb) amb.style.backgroundImage = ambThumb ? `url('${ambThumb}')` : '';
    if ($('tvActiveTitle')) $('tvActiveTitle').textContent = titleOpt || u.slice(0, 48);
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

  // Recepção ao vivo da Bancada e Rede Social (BroadcastChannel('hb_brute_cast'))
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

  async function boot() {
    initHandPan();
    window.setTvScreenMode('cabine');
    window.setTvAspectMode('shorts');
    try {
      const r = await fetch('./vitrine_cards_1x1.json?t=' + Date.now(), { cache: 'no-store' });
      if (r.ok) state.vitrine = await r.json();
    } catch (e) {}
    renderWings();
    // Carrega último cast ou demonstração visual inicial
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
