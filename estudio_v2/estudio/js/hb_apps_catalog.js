/* =====================================================================
 * HB APPS & GOOGLE AI STUDIO CATALOG (ver11)
 * Carrega arquivos .html, links e apps do Google AI Studio com memória local
 * ===================================================================== */
(function () {
  const STORAGE_KEY = 'hb_ver11_apps_catalog_v1';
  const BLOB_DB_NAME = 'hb_ver11_html_blobs_db';
  let activeItem = null;

  function $id(id) { return document.getElementById(id); }

  function openHtmlDb() {
    return new Promise(resolve => {
      try {
        const req = indexedDB.open(BLOB_DB_NAME, 1);
        req.onupgradeneeded = () => req.result.createObjectStore('html_files');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }

  async function saveHtmlBlob(key, fileObj) {
    const db = await openHtmlDb();
    if (!db) return false;
    return new Promise(resolve => {
      try {
        const tx = db.transaction('html_files', 'readwrite');
        tx.objectStore('html_files').put(fileObj, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) { resolve(false); }
    });
  }

  async function readHtmlBlobText(key) {
    const db = await openHtmlDb();
    if (!db) return '';
    return new Promise(resolve => {
      try {
        const req = db.transaction('html_files').objectStore('html_files').get(key);
        req.onsuccess = async () => {
          const val = req.result;
          if (!val) return resolve('');
          if (typeof val === 'string') return resolve(val);
          if (val && typeof val.text === 'function') return resolve(await val.text());
          resolve('');
        };
        req.onerror = () => resolve('');
      } catch (e) { resolve(''); }
    });
  }

  function loadCatalog() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveCatalog(arr) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(arr.slice(0, 300))); } catch (e) {}
  }

  function detectKind(url, chosen) {
    if (chosen && chosen !== 'auto') return chosen;
    if (/aistudio\.google\.com|makersuite\.google\.com/i.test(url)) return 'aistudio';
    if (String(url || '').startsWith('hb_html://') || /\.html?($|\?)/i.test(url)) return 'html';
    return 'link';
  }

  function getEstudioBaseUrl() {
    const p = window.location.pathname || '';
    return p.includes('/estudio/') ? './index.html' : './estudio/index.html';
  }

  function getPalcoBaseUrl() {
    const p = window.location.pathname || '';
    return p.includes('/estudio/') ? '../index.html' : './index.html';
  }

  window.openAppsCatalogModal = function () {
    renderAppsList();
    const bg = $id('hbAppsCatalogModalBg');
    if (bg) bg.classList.add('open');
  };

  window.closeAppsCatalogModal = function () {
    const bg = $id('hbAppsCatalogModalBg');
    if (bg) bg.classList.remove('open');
  };

  window.clearAppsCatalogFilter = function () {
    if ($id('hbAppTitleIn')) $id('hbAppTitleIn').value = '';
    if ($id('hbAppUrlIn')) $id('hbAppUrlIn').value = '';
    renderAppsList();
  };

  window.addAppCatalogLink = function () {
    const rawTitle = ($id('hbAppTitleIn') ? $id('hbAppTitleIn').value : '').trim();
    let rawUrl = ($id('hbAppUrlIn') ? $id('hbAppUrlIn').value : '').trim();
    const chosenKind = $id('hbAppKindIn') ? $id('hbAppKindIn').value : 'auto';
    if (!rawUrl) return;
    if (!/^https?:\/\//i.test(rawUrl) && !rawUrl.startsWith('./') && !rawUrl.startsWith('../')) {
      rawUrl = 'https://' + rawUrl;
    }
    const kind = detectKind(rawUrl, chosenKind);
    const title = rawTitle || rawUrl.replace(/^https?:\/\//i, '').slice(0, 46);
    const entry = {
      id: 'app_' + Date.now().toString(36),
      title,
      url: rawUrl,
      kind,
      savedAt: new Date().toISOString()
    };
    const list = loadCatalog();
    list.unshift(entry);
    saveCatalog(list);
    if ($id('hbAppTitleIn')) $id('hbAppTitleIn').value = '';
    if ($id('hbAppUrlIn')) $id('hbAppUrlIn').value = '';
    renderAppsList();
    window.openCatalogItemInViewer(entry.id);
  };

  document.addEventListener('change', async function (ev) {
    const inp = ev.target;
    if (!inp || inp.id !== 'hbLocalHtmlFileIn') return;
    const f = inp.files && inp.files[0];
    inp.value = '';
    if (!f) return;
    const htmlText = await f.text();
    const key = 'hb_html://' + Date.now() + '_' + encodeURIComponent(f.name);
    await saveHtmlBlob(key, htmlText);
    const title = ($id('hbAppTitleIn') && $id('hbAppTitleIn').value.trim()) || f.name.replace(/\.html?$/i, '');
    const entry = {
      id: 'app_' + Date.now().toString(36),
      title,
      url: key,
      fileName: f.name,
      kind: 'html',
      savedAt: new Date().toISOString()
    };
    const list = loadCatalog();
    list.unshift(entry);
    saveCatalog(list);
    if ($id('hbAppTitleIn')) $id('hbAppTitleIn').value = '';
    renderAppsList();
    window.openCatalogItemInViewer(entry.id);
  });

  window.deleteCatalogAppItem = function (id) {
    const next = loadCatalog().filter(x => x.id !== id);
    saveCatalog(next);
    if (activeItem && activeItem.id === id) activeItem = null;
    renderAppsList();
  };

  window.openCatalogItemInViewer = async function (id) {
    const item = loadCatalog().find(x => x.id === id);
    if (!item) return;
    activeItem = item;
    if ($id('hbAppViewerTitle')) $id('hbAppViewerTitle').textContent = item.title;
    const body = $id('hbAppViewerBody');
    if (!body) return;

    if (item.kind === 'aistudio') {
      body.innerHTML = `
        <div style="max-width:440px">
          <div style="font:800 12px 'JetBrains Mono',monospace;color:#ffd88e;margin-bottom:6px">🤖 APP GOOGLE AI STUDIO</div>
          <div style="font:700 14px sans-serif;color:#fff;margin-bottom:8px">${item.title}</div>
          <div style="font-size:11px;color:#9fb8c9;margin-bottom:12px;word-break:break-all">${item.url}</div>
          <a href="${item.url}" target="_blank" rel="noopener" class="tv-btn amber" style="text-decoration:none;display:inline-block;padding:8px 16px">🚀 Abrir no Google AI Studio ↗</a>
        </div>`;
      return;
    }

    if (item.kind === 'html' && String(item.url).startsWith('hb_html://')) {
      const code = await readHtmlBlobText(item.url);
      if (code) {
        const blob = new Blob([code], { type: 'text/html;charset=utf-8' });
        const bUrl = URL.createObjectURL(blob);
        item._blobUrl = bUrl;
        body.innerHTML = `<iframe src="${bUrl}" style="width:100%;height:100%;min-height:360px;border:0"></iframe>`;
        return;
      }
    }

    body.innerHTML = `<iframe src="${item.url}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" style="width:100%;height:100%;min-height:360px;border:0"></iframe>`;
  };

  window.sendActiveCatalogItemToTv = function () {
    if (!activeItem) return;
    const targetUrl = activeItem._blobUrl || activeItem.url;
    window.closeAppsCatalogModal();
    if (typeof window.loadTvMediaUrl === 'function') {
      window.loadTvMediaUrl(targetUrl, activeItem.title, '');
    } else {
      try {
        localStorage.setItem('hb_last_portal_cast', JSON.stringify({
          type: 'HB_PORTAL_CAST',
          url: targetUrl,
          title: activeItem.title,
          _ts: Date.now()
        }));
      } catch (e) {}
      window.location.href = getPalcoBaseUrl();
    }
  };

  window.sendActiveCatalogItemToEstudio = function () {
    if (!activeItem) return;
    const targetUrl = activeItem._blobUrl || activeItem.url;
    window.closeAppsCatalogModal();
    if (typeof window.loadMediaUrlIntoStage === 'function') {
      if ($id('txtMain')) $id('txtMain').value = String(activeItem.title || '').toUpperCase();
      window.loadMediaUrlIntoStage(targetUrl);
    } else {
      const qs = new URLSearchParams({
        titulo: activeItem.title || 'APP HB',
        link: activeItem.url || ''
      });
      window.location.href = getEstudioBaseUrl() + '?' + qs.toString();
    }
  };

  window.exportAppsCatalogJson = function () {
    const clean = loadCatalog().map(({ _blobUrl, ...rest }) => rest);
    const blob = new Blob([JSON.stringify({ schema: 'hb_ver11_apps_catalog_v1', exportedAt: new Date().toISOString(), items: clean }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'catalogo_apps_ver11.json';
    a.click();
  };

  function renderAppsList() {
    const box = $id('hbAppsCatalogList');
    if (!box) return;
    const items = loadCatalog();
    if (!items.length) {
      box.innerHTML = `<div style="padding:14px;border:1px dashed rgba(0,240,255,.25);border-radius:10px;font-size:11px;color:#7ca7bd">
        Nenhum app ou link catalogado ainda.<br>Clique em <b>📂 Carregar .HTML</b> ou cole um link do <b>Google AI Studio</b>.
      </div>`;
      return;
    }
    box.innerHTML = items.map(it => {
      const bCls = it.kind === 'aistudio' ? 'ai' : (it.kind === 'html' ? 'html' : '');
      const bLbl = it.kind === 'aistudio' ? '🤖 AI STUDIO' : (it.kind === 'html' ? '📄 HTML' : '🔗 LINK');
      return `<div class="hb-app-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
          <span class="hb-app-badge ${bCls}">${bLbl}</span>
          <button type="button" class="tv-btn" style="padding:2px 6px;font-size:9px" onclick="deleteCatalogAppItem('${it.id}')">✕</button>
        </div>
        <div style="font:700 11px 'JetBrains Mono',monospace;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${it.title}</div>
        <div style="font-size:9.5px;color:#7ca7bd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${it.fileName || it.url}</div>
        <div style="display:flex;gap:4px;margin-top:2px">
          <button type="button" class="tv-btn" style="flex:1;padding:4px 6px;font-size:9.5px" onclick="openCatalogItemInViewer('${it.id}')">👁️ Abrir</button>
          <button type="button" class="tv-btn" style="padding:4px 6px;font-size:9.5px" onclick="openCatalogItemInViewer('${it.id}');sendActiveCatalogItemToTv()">📺 TV</button>
          <button type="button" class="tv-btn" style="padding:4px 6px;font-size:9.5px" onclick="openCatalogItemInViewer('${it.id}');sendActiveCatalogItemToEstudio()">⚡ Estúdio</button>
        </div>
      </div>`;
    }).join('');
  }
})();
