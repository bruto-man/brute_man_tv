/* =====================================================================
 * HB STUDIO + BruteMan_Tv SOCIAL · MÓDULO 2: BANCO & NUVEM (hb_banco.js)
 * Responsabilidade: Contas (10 Privilegiados), Passfile SHA-256,
 *   Unificação Local <-> Nuvem, GitHub 300 MB, Firestore Realtime,
 *   Google Drive OAuth (Leitura & Escrita) e Editor CRUD Inline.
 * ===================================================================== */


  function loadStored10Index() {
    try {
      const raw = localStorage.getItem(INDEX_10_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.accounts) && parsed.accounts.length) {
          privileged10Index = {
            schema: 'hb_10_privilegiados_index_v1',
            maxSlots: MAX_PRIVILEGED_SLOTS,
            updatedAt: parsed.updatedAt || new Date().toISOString(),
            accounts: parsed.accounts.slice(0, MAX_PRIVILEGED_SLOTS)
          };
        }
      }
    } catch (e) {}
    updateSlotsCounterBadge();
  }

  function saveStored10Index() {
    privileged10Index.maxSlots = MAX_PRIVILEGED_SLOTS;
    privileged10Index.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(INDEX_10_STORAGE_KEY, JSON.stringify(privileged10Index));
    } catch (e) {}
    updateSlotsCounterBadge();
  }

  function updateSlotsCounterBadge() {
    const b = el('pfSlotsCounterBadge');
    if (b) {
      const count = Math.min(MAX_PRIVILEGED_SLOTS, (privileged10Index.accounts || []).length);
      b.textContent = `${count}/${MAX_PRIVILEGED_SLOTS}`;
    }
  }

  /* ===== v4.4 CATÁLOGO UNIFICADO DE REFERÊNCIAS (LOCALSTORAGE + GITHUB) + AUTO-WATCH ===== */
  function getMediaRefsList() {
    try {
      const arr = JSON.parse(localStorage.getItem(MEDIA_REFS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveMediaRefsList(list) {
    try { localStorage.setItem(MEDIA_REFS_KEY, JSON.stringify(list.slice(0, 500))); } catch (e) {}
  }

  function inferRefProvider(cleanUrl) {
    if (cleanUrl.startsWith('local://')) return 'indexeddb_local';
    if (/flow\.google\.com/i.test(cleanUrl)) return 'google_flow';
    if (/docs\.google\.com\/videos/i.test(cleanUrl)) return 'google_vids';
    if (/drive\.google\.com|docs\.google\.com/i.test(cleanUrl)) return 'gdrive_15tb';
    if (/youtu\.?be/i.test(cleanUrl)) return 'youtube';
    return 'web_link';
  }

  window.registerMediaReference = function(label, url, provider = null, tags = [], extraMeta = {}) {
    if (!url) return;
    const cleanUrl = String(url).trim();
    if (!cleanUrl || cleanUrl.startsWith('data:') || cleanUrl.startsWith('blob:')) return;
    const list = getMediaRefsList();
    const inferred = provider || inferRefProvider(cleanUrl);
    const idx = list.findIndex(x => x.url === cleanUrl);
    const prev = idx >= 0 ? list[idx] : {};
    const mergedTags = Array.from(new Set([...(prev.tags || []), ...(Array.isArray(tags) ? tags : [])].filter(Boolean)));
    const entry = {
      id: prev.id || ('ref_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5)),
      label: String(label || prev.label || 'Mídia HB').trim(),
      url: cleanUrl,
      provider: inferred,
      authorHandle: extraMeta.authorHandle || prev.authorHandle || (currentUser ? currentUser.handle : '@Brute_Man'),
      postId: extraMeta.postId || prev.postId || '',
      postTitle: extraMeta.postTitle || prev.postTitle || '',
      visibility: extraMeta.visibility || prev.visibility || 'public',
      tags: mergedTags,
      updatedAt: new Date().toISOString()
    };
    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);
    saveMediaRefsList(list);
  };

  window.rebuildMediaCatalogFromAllSources = function(silent = true) {
    let added = 0;
    const beforeCount = getMediaRefsList().length;

    const indexItemUrls = (it, defaultVis = 'public') => {
      if (!it || typeof it !== 'object') return;
      const author = it.authorHandle || (currentUser ? currentUser.handle : '@Brute_Man');
      const vis = it.visibility || defaultVis;
      const baseTags = [it.category, it.model, author].filter(Boolean);
      const candidates = [];
      if (it.mediaUrl) candidates.push({ url: it.mediaUrl, label: it.title || 'Mídia Principal' });
      if (it.coverUrl && it.coverUrl !== it.mediaUrl) candidates.push({ url: it.coverUrl, label: (it.title || 'Capa') + ' (Capa)' });
      if (Array.isArray(it.medias)) {
        it.medias.forEach((m, i) => {
          if (m && m.url) candidates.push({ url: m.url, label: m.label || `${it.title || 'Mídia'} #${i + 1}` });
        });
      }
      if (Array.isArray(it.onlineLinks)) {
        it.onlineLinks.forEach((u, i) => {
          if (u) candidates.push({ url: u, label: `${it.title || 'Link'} #${i + 1}` });
        });
      }
      if (it.flowUrl) {
        candidates.push({ url: it.flowUrl, label: `${it.title || 'Projeto'} (Google Flow)` });
      }
      candidates.forEach(c => {
        window.registerMediaReference(c.label, c.url, null, baseTags, {
          authorHandle: author,
          postId: it.id || it.postId || '',
          postTitle: it.title || '',
          visibility: vis
        });
      });
    };

    // 1. Varre posts públicos em memória e no localStorage
    publicPosts.forEach(it => indexItemUrls(it, 'public'));
    remote10AccountsPosts.forEach(it => indexItemUrls(it, 'public'));

    // 2. Varre todos os cofres privativos salvos no localStorage (hb_private_vault_*)
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('hb_private_vault_')) {
          const arr = JSON.parse(localStorage.getItem(k) || '[]');
          if (Array.isArray(arr)) arr.forEach(it => indexItemUrls(it, 'private'));
        }
      }
    } catch (e) {}

    // 3. Varre pastas Drive e avatares das contas no índice
    (privileged10Index.accounts || []).forEach(acc => {
      if (acc.driveFolder) {
        window.registerMediaReference(`Pasta Drive (${acc.handle})`, acc.driveFolder, 'gdrive_15tb', ['pasta_pessoal', acc.handle], {
          authorHandle: acc.handle,
          visibility: 'private'
        });
      }
      if (acc.avatarUrl && /^https?:\/\//i.test(acc.avatarUrl)) {
        window.registerMediaReference(`Avatar (${acc.handle})`, acc.avatarUrl, null, ['avatar', acc.handle], {
          authorHandle: acc.handle,
          visibility: 'public'
        });
      }
    });

    const afterCount = getMediaRefsList().length;
    added = Math.max(0, afterCount - beforeCount);
    if (!silent) {
      setMsg(`🗂️ Catálogo sincronizado: ${afterCount} referência(s) catalogada(s) (${added} nova(s) encontrada(s))!`);
    }
    return afterCount;
  };

  window.copyRefItemUrl = async function(idx) {
    const refs = getMediaRefsList();
    const r = refs[idx];
    if (!r) return;
    try {
      await navigator.clipboard.writeText(r.url);
      setMsg(`📋 Link "${r.label}" copiado!`);
    } catch (e) {}
  };

  window.sendRefItemToStage = async function(idx) {
    const refs = getMediaRefsList();
    const r = refs[idx];
    if (!r) return;
    window.closeMediaRefsDrawer();
    window.setStudioVer('v1');
    await window.loadMediaUrlIntoStage(r.url, { labelMsg: `⚡ Referência "${r.label}" carregada na Bancada!` });
  };

  window.removeMediaRefEntry = function(idx) {
    const refs = getMediaRefsList();
    if (idx < 0 || idx >= refs.length) return;
    refs.splice(idx, 1);
    saveMediaRefsList(refs);
    window.openMediaRefsDrawer();
    setMsg('🗑️ Referência removida do catálogo local.');
  };

  window.replaceLocalRefWithOnlineUrl = function(oldLocalUrl, inputId) {
    const inp = el(inputId);
    let newUrl = (inp ? inp.value : '').trim();
    if (!newUrl) return setMsg('⚠️ Cole primeiro o link do Google Drive ou URL online.');
    if (!/^https?:\/\//i.test(newUrl)) newUrl = 'https://' + newUrl;

    let updatedPosts = 0;
    const swapInPool = (arr) => {
      arr.forEach(it => {
        let hit = false;
        if (it.mediaUrl === oldLocalUrl) { it.mediaUrl = newUrl; hit = true; }
        if (it.coverUrl === oldLocalUrl) { it.coverUrl = newUrl; hit = true; }
        if (Array.isArray(it.medias)) {
          it.medias.forEach(m => {
            if (m && m.url === oldLocalUrl) { m.url = newUrl; m.isLocal = false; hit = true; }
          });
        }
        if (hit) {
          it.isLocalOnly = false;
          it.hasPendingLocalUpload = false;
          it.syncWarning = '';
          updatedPosts++;
        }
      });
    };
    swapInPool(privateVaultItems);
    swapInPool(publicPosts);
    savePrivateVaultForCurrentUser();
    savePublicFeedLocal();

    const refs = getMediaRefsList().filter(r => r.url !== oldLocalUrl);
    saveMediaRefsList(refs);
    window.rebuildMediaCatalogFromAllSources(true);
    markAccountStatusDirty(true);
    window.renderPortalGrid();
    window.openMediaRefsDrawer();
    setMsg(`✅ Arquivo local substituído pelo link online em ${updatedPosts} post(s)! Clique em "🚀 Empacotar & Atualizar TV".`);
  };

  window.packAndSyncTvFromDrawer = async function() {
    window.closeMediaRefsDrawer();
    await window.triggerSaveUserStatusSnapshot();
  };

  window.openMediaRefsDrawer = async function(initialTab = 'triage') {
    refreshGithubRepoStorageMeter();
    const tabBtn = document.querySelector(`#cloudHubTabsBar .pf-ftab[data-chtab="${initialTab}"]`);
    if (tabBtn) window.switchCloudHubTab(initialTab, tabBtn);
    window.rebuildMediaCatalogFromAllSources(true);
    let totalBytes = 0;
    const heavy = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const v = localStorage.getItem(k) || '';
      const sz = (k.length + v.length) * 2;
      totalBytes += sz;
      heavy.push({ k, sz });
    }
    heavy.sort((a, b) => b.sz - a.sz);
    if (el('lsUsageStats')) el('lsUsageStats').textContent = `Total ocupado: ${(totalBytes / 1024).toFixed(1)} KB de ~5.120 KB (${localStorage.length} chaves)`;
    if (el('lsHeavyKeysList')) el('lsHeavyKeysList').innerHTML = heavy.slice(0, 10).map(h => `<div>• ${h.k}: <b>${(h.sz / 1024).toFixed(1)} KB</b></div>`).join('');

    const refs = getMediaRefsList();
    // Audita o tamanho real de cada referência `local://` no IndexedDB
    const enrichedRefs = await Promise.all(refs.map(async (r, idx) => {
      if (String(r.url || '').startsWith('local://')) {
        const b = await getRawBlobFromIndexedDb(r.url);
        const bytes = b ? b.size : 0;
        const over2Mb = bytes > MAX_GITHUB_LOCAL_MEDIA_BYTES;
        return { ...r, _idx: idx, _isLocal: true, _bytes: bytes, _over2Mb: over2Mb };
      }
      return { ...r, _idx: idx, _isLocal: false, _bytes: 0, _over2Mb: false };
    }));

    const onlineCount = enrichedRefs.filter(x => !x._isLocal).length;
    const lightLocalCount = enrichedRefs.filter(x => x._isLocal && !x._over2Mb).length;
    const heavyLocalCount = enrichedRefs.filter(x => x._isLocal && x._over2Mb).length;

    if (el('mediaRefsListBox')) {
      const triageBanner = `
        <div style="background:#08111e;border:1px solid rgba(0,240,255,.35);border-radius:10px;padding:9px 10px;margin-bottom:8px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
            <span style="font:800 10.5px 'JetBrains Mono',monospace;color:#00f0ff">📦 CENTRAL DE TRIAGEM &amp; EMPACOTAMENTO TV</span>
            <div style="display:flex;gap:5px;flex-wrap:wrap">
              <button type="button" class="mini-tag" style="border-color:#22c55e;color:#22c55e" onclick="rebuildMediaCatalogFromAllSources(false);openMediaRefsDrawer()">🔄 Re-escanear</button>
              <button type="button" class="g-btn" style="width:auto;padding:5px 10px;font-size:10px" onclick="packAndSyncTvFromDrawer()">🚀 Empacotar &amp; Atualizar TV</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;font:700 9.5px 'JetBrains Mono',monospace">
            <div class="tri-filter-card ${triageFilterMode==='ALL'?'act-filter':''}" onclick="setTriageFilterMode('ALL')" style="background:#0e1522;border:1px solid rgba(255,255,255,.18);border-radius:7px;padding:5px 7px;color:#e2e8f0">📋 Todos: ${enrichedRefs.length}</div>
            <div class="tri-filter-card ${triageFilterMode==='online'?'act-filter':''}" onclick="setTriageFilterMode('online')" style="background:#0c1824;border:1px solid rgba(34,197,94,.35);border-radius:7px;padding:5px 7px;color:#4ade80">🌐 Online: ${onlineCount}</div>
            <div class="tri-filter-card ${triageFilterMode==='local_ok'?'act-filter':''}" onclick="setTriageFilterMode('local_ok')" style="background:#0c1824;border:1px solid rgba(0,240,255,.35);border-radius:7px;padding:5px 7px;color:#38bdf8">📤 ≤ 15MB: ${lightLocalCount}</div>
            <div class="tri-filter-card ${triageFilterMode==='local_over'?'act-filter':''}" onclick="setTriageFilterMode('local_over')" style="background:#1c0e12;border:1px solid rgba(239,68,68,.45);border-radius:7px;padding:5px 7px;color:#fca5a5">⚠️ &gt; 15MB: ${heavyLocalCount}</div>
          </div>
        </div>`;

      const filteredTriageRefs = enrichedRefs.filter(r => {
        if (triageFilterMode === 'online') return !r._isLocal;
        if (triageFilterMode === 'local_ok') return r._isLocal && !r._over2Mb;
        if (triageFilterMode === 'local_over') return r._isLocal && r._over2Mb;
        return true;
      });
      el('mediaRefsListBox').innerHTML = triageBanner + (filteredTriageRefs.length
        ? filteredTriageRefs.map(r => {
            const idx = r._idx;
            const sizeBadge = r._isLocal
              ? (r._over2Mb
                  ? `<span style="font:700 8.5px 'JetBrains Mono',monospace;padding:1px 5px;border-radius:4px;background:rgba(239,68,68,.2);color:#fca5a5">⚠️ ${(r._bytes/1048576).toFixed(2)} MB (&gt; 15MB)</span>`
                  : `<span style="font:700 8.5px 'JetBrains Mono',monospace;padding:1px 5px;border-radius:4px;background:rgba(34,197,94,.18);color:#4ade80">📤 ${(r._bytes/1024).toFixed(0)} KB (Sobe p/ midias/)</span>`)
              : `<span style="font:700 8.5px 'JetBrains Mono',monospace;padding:1px 5px;border-radius:4px;background:rgba(0,240,255,.14);color:#00f0ff">🌐 ${r.provider || 'online'}</span>`;
            const swapInputId = 'swapDriveIn_' + idx;
            const localActionRow = r._isLocal
              ? `<div style="display:flex;gap:4px;margin-top:5px">
                  <input id="${swapInputId}" placeholder="Cole link do Google Drive para substituir este local..." style="font-size:9.5px;padding:3px 6px">
                  <button type="button" class="mini-tag" style="flex:0 0 auto;border-color:#ff9d3b;color:#ff9d3b;padding:3px 7px" onclick="replaceLocalRefWithOnlineUrl('${r.url.replace(/'/g,"\'")}','${swapInputId}')">🔗 Vincular Drive</button>
                </div>`
              : '';
            return `<div style="background:#0c0e13;border:1px solid ${r._over2Mb ? 'rgba(239,68,68,.45)' : 'rgba(255,255,255,.08)'};border-radius:8px;padding:7px 9px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <div style="min-width:0;flex:1">
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                    ${sizeBadge}
                    <span style="font:700 11px 'JetBrains Mono',monospace;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.label}</span>
                  </div>
                  <div style="font-size:9.5px;color:#7dd3fc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px" title="${r.url}">${r.url}</div>
                  <div style="font-size:8.5px;color:#8e918f;margin-top:1px">${r.authorHandle || ''} ${r.postTitle ? '· Post: ' + r.postTitle : ''}</div>
                </div>
                <div style="display:flex;gap:4px;flex:none">
                  <button type="button" class="mini-tag" style="border-color:#ff9d3b;color:#ff9d3b" onclick="toggleInlineEditRef(${idx})" title="Editar Registro no Banco">✏️</button>
                  <button type="button" class="mini-tag" onclick="copyRefItemUrl(${idx})" title="Copiar Link">📋</button>
                  <button type="button" class="mini-tag" style="border-color:#00f0ff;color:#00f0ff" onclick="sendRefItemToStage(${idx})" title="Jogar na Bancada">⚡</button>
                  <button type="button" class="mini-tag" style="border-color:#ef4444;color:#fca5a5" onclick="removeMediaRefEntry(${idx})" title="Remover">✕</button>
                </div>
              </div>
              ${inlineEditingRefIdx === idx ? `
                <div style="margin-top:6px;padding-top:6px;border-top:1px dashed rgba(255,157,59,.35);display:flex;flex-direction:column;gap:5px">
                  <div class="two">
                    <input id="edRefLbl_${idx}" value="${String(r.label || '').replace(/"/g,'&quot;')}" placeholder="Nome da mídia" style="font-size:10px;padding:4px 7px">
                    <input id="edRefTag_${idx}" value="${String((r.tags || []).join(', ')).replace(/"/g,'&quot;')}" placeholder="Tags (separadas por vírgula)" style="font-size:10px;padding:4px 7px">
                  </div>
                  <div class="row" style="margin-top:0;gap:5px">
                    <input id="edRefUrl_${idx}" value="${String(r.url || '').replace(/"/g,'&quot;')}" placeholder="URL da mídia" style="font-size:10px;padding:4px 7px">
                    <button type="button" class="g-btn" style="flex:0 0 auto;width:auto;padding:4px 10px;font-size:10px" onclick="saveInlineEditRef(${idx})">💾 Salvar</button>
                    <button type="button" class="mini-tag" style="flex:0 0 auto;padding:4px 8px" onclick="toggleInlineEditRef(-1)">Cancelar</button>
                  </div>
                </div>
              ` : ''}
              ${localActionRow}
            </div>`;
          }).join('')
        : '<div style="font-size:11px;color:#8e918f">Nenhuma referência indexada ainda. Cole um link acima ou salve um post com Drive/YouTube.</div>');
    }
    if (el('pfRefsModalBg')) el('pfRefsModalBg').classList.add('open');
  };

  window.closeMediaRefsDrawer = function() {
    if (el('pfRefsModalBg')) el('pfRefsModalBg').classList.remove('open');
  };

  window.addMediaRefEntry = function() {
    const label = (el('refLabelIn') && el('refLabelIn').value || '').trim();
    const url = (el('refUrlIn') && el('refUrlIn').value || '').trim();
    const prov = el('refProviderIn') ? el('refProviderIn').value : 'gdrive_15tb';
    const tags = (el('refTagsIn') && el('refTagsIn').value || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!url) return setMsg('⚠️ Cole a URL da mídia primeiro.');
    window.registerMediaReference(label || 'Referência Drive/YT', url, prov, tags);
    if (el('refLabelIn')) el('refLabelIn').value = '';
    if (el('refUrlIn')) el('refUrlIn').value = '';
    window.openMediaRefsDrawer();
    setMsg('💾 Referência salva!');
  };

  window.cleanOldQuotaCache = function() {
    let n = 0;
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && /^(tmp_|cache_|hb_old_)/i.test(k)) { localStorage.removeItem(k); n++; }
    }
    window.openMediaRefsDrawer();
    setMsg(`🧹 Cache limpo (${n} chave(s)).`);
  };

  window.exportMediaRefsDbJson = function() {
    const blob = new Blob([JSON.stringify(getMediaRefsList(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'hb_media_refs_db.json';
    a.click();
  };

  document.addEventListener('keydown', (ev) => {
    if (ev.ctrlKey && ev.shiftKey && (ev.key === 'B' || ev.key === 'b')) {
      ev.preventDefault();
      window.openUserAuthModal(false);
      if (el('usrHandleIn')) el('usrHandleIn').value = '@Brute_Man';
      if (el('usrPinIn')) el('usrPinIn').focus();
    }
  });

  async function checkRemoteFeedChangesSilent() {
    try {
      const data = await fetchContasJsonUnified('_indice_10_contas.json');
      if (!data) return;
      const fp = JSON.stringify({ u: data.updatedAt || '', a: (data.accounts || []).map(x => `${x.file}:${x.updatedAt}:${x.publicPostsCount}`) });
      if (!lastRemoteFingerprint) { lastRemoteFingerprint = fp; return; }
      if (fp !== lastRemoteFingerprint && el('pfAutoWatchBanner')) {
        el('pfAutoWatchBanner').style.display = 'flex';
      }
    } catch (e) {}
  }

  window.applyAutoWatchUpdate = async function() {
    if (el('pfAutoWatchBanner')) el('pfAutoWatchBanner').style.display = 'none';
    lastRemoteFingerprint = '';
    await window.syncAll10AccountsStatus(true);
    await checkRemoteFeedChangesSilent();
  };

  setInterval(checkRemoteFeedChangesSilent, 15000);
  window.addEventListener('focus', () => { checkRemoteFeedChangesSilent(); });

  function registerOrUpdateUserIn10Index(userObj, pubCount = 0) {
    loadStored10Index();
    const slug = sanitizeHandleToSlug(userObj.handle);
    const fname = `${slug}/${slug}_user.json`;
    const list = privileged10Index.accounts || [];
    const idx = list.findIndex(a =>
      a.uid === userObj.uid ||
      String(a.handle || '').toLowerCase() === String(userObj.handle || '').toLowerCase() ||
      a.folder === slug ||
      a.file === fname ||
      a.file === `${slug}/perfil.json` ||
      a.file === `${slug}.json`
    );
    if (idx >= 0) {
      list[idx] = {
        ...list[idx],
        uid: userObj.uid,
        handle: userObj.handle,
        folder: slug,
        file: fname,
        email: userObj.email || list[idx].email || '',
        bio: userObj.bio || list[idx].bio || '',
        avatarUrl: userObj.avatarUrl !== undefined ? userObj.avatarUrl : (list[idx].avatarUrl || ''),
        ...(userObj.publicKeyHash ? { publicKeyHash: userObj.publicKeyHash } : (list[idx].publicKeyHash ? { publicKeyHash: list[idx].publicKeyHash } : {})),
        role: userObj.role || list[idx].role || 'creator',
        status: 'active',
        updatedAt: new Date().toISOString(),
        publicPostsCount: pubCount
      };
    } else {
      if (list.length >= MAX_PRIVILEGED_SLOTS) {
        return { ok: false, reason: 'FULL_10' };
      }
      list.push({
        slot: list.length + 1,
        uid: userObj.uid,
        handle: userObj.handle,
        folder: slug,
        file: fname,
        email: userObj.email || '',
        bio: userObj.bio || '',
        avatarUrl: userObj.avatarUrl || '',
        ...(userObj.publicKeyHash ? { publicKeyHash: userObj.publicKeyHash } : {}),
        role: userObj.role || 'creator',
        status: 'active',
        updatedAt: new Date().toISOString(),
        publicPostsCount: pubCount
      });
    }
    privileged10Index.accounts = list;
    saveStored10Index();
    return { ok: true, file: fname };
  }

  function getVaultKeyForUser(uid) {
    return 'hb_private_vault_' + String(uid || 'guest');
  }

  // Armazenamento Binário Local (IndexedDB) para arquivos pesados do próprio usuário (MP4, WebM, PNG, JPG, WebP)

  function ensureGeminiArchitectRegistered() {
    const list = getUsersList();
    let gemAcc = list.find(u => u.uid === GEMINI_ARCHITECT_UID || /^@?gemini_hb$/i.test(u.handle || ''));
    if (!gemAcc) {
      gemAcc = {
        uid: GEMINI_ARCHITECT_UID,
        handle: "@Gemini_HB",
        email: "gemini.arquiteto@brute-man.tv",
        bio: "Arquiteto de Sistemas & Engenheiro de IA \u00b7 Hub de Vers\u00f5es & Evolu\u00e7\u00e3o HB Studio.",
        avatarUrl: "../studiodata/contas/gemini_hb/midias/avatar_gemini_hb.png",
        pinHash: "af4216b537dbe50ab6bce3a5f75201f51894267495ac777423d8f18d11318db8",
        driveFolder: '',
        role: 'architect',
        isPrivateAccount: true,
        createdAt: "2026-12-06T00:33:00.000Z"
      };
      list.push(gemAcc);
      saveUsersList(list);
    }
    registerOrUpdateUserIn10Index(gemAcc, 2);
    const vKey = getVaultKeyForUser(GEMINI_ARCHITECT_UID);
    try {
      if (!localStorage.getItem(vKey)) {
        localStorage.setItem(vKey, JSON.stringify([GEMINI_SECOND_POST_SEED, GEMINI_HUB_POST_SEED]));
      }
    } catch (e) {}
    return gemAcc;
  }

  function ensureBrutoMasterAccountRegistered() {
    const list = getUsersList();
    let brutoAcc = list.find(u => u.uid === BRUTO_MASTER_UID || /^@?brute_man$/i.test(u.handle || ''));
    if (!brutoAcc) {
      brutoAcc = {
        uid: BRUTO_MASTER_UID,
        handle: '@Brute_Man',
        email: 'dhigoos@gmail.com',
        bio: 'Comandante BRUTE_MAN TV · Arsenal IA, Flow & Cinema Cyberpunk.',
        avatarUrl: '',
        pinHash: '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4',
        publicKeyHash: BRUTO_PRE_PUB_HASH,
        driveFolder: '',
        role: 'admin',
        isPrivateAccount: true,
        createdAt: '2026-09-15T02:28:00.000Z'
      };
      list.unshift(brutoAcc);
      saveUsersList(list);
    }
    // Garante que o cofre privativo de @Brute_Man tenha os 11 projetos iniciais caso ainda não exista
    const vaultKey = getVaultKeyForUser(BRUTO_MASTER_UID);
    try {
      const existingVault = localStorage.getItem(vaultKey);
      if (!existingVault) {
        const seeded = BRUTO_PRIVATE_SEED_ITEMS.map(it => ({
          ...it,
          authorId: BRUTO_MASTER_UID,
          authorHandle: '@Brute_Man',
          authorEmail: 'dhigoos@gmail.com',
          authorBio: brutoAcc.bio,
          visibility: 'private',
          medias: it.mediaUrl ? [{ id: 'm_' + it.id, url: it.mediaUrl, kind: 'primary', label: it.title }] : []
        }));
        localStorage.setItem(vaultKey, JSON.stringify(seeded));
      }
    } catch (e) {}
    return brutoAcc;
  }

  function getUsersList() {
    try {
      const arr = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveUsersList(list) {
    try { localStorage.setItem(USERS_DB_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function loadPrivateVaultForCurrentUser() {
    if (!currentUser || !currentUser.uid) {
      privateVaultItems = [];
      return;
    }
    if (currentUser.uid === BRUTO_MASTER_UID) {
      ensureBrutoMasterAccountRegistered();
    ensureGeminiArchitectRegistered();
    }
    try {
      const raw = localStorage.getItem(getVaultKeyForUser(currentUser.uid));
      const arr = raw ? JSON.parse(raw) : [];
      privateVaultItems = Array.isArray(arr) ? arr : [];
    } catch (e) {
      privateVaultItems = [];
    }
  }

  function savePrivateVaultForCurrentUser() {
    if (!currentUser || !currentUser.uid) return;
    try {
      localStorage.setItem(getVaultKeyForUser(currentUser.uid), JSON.stringify(privateVaultItems));
    } catch (e) {}
  }

  function savePublicFeedLocal() {
    try {
      localStorage.setItem(PUBLIC_FEED_STORAGE_KEY, JSON.stringify(publicPosts));
    } catch (e) {}
  }

  const MEDIA_REFS_KEY = 'hb_media_refs_db_v1';
  const BRUTO_DEFAULT_SHA256 = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';
  let accountStatusDirty = false;
  let lastRemoteFingerprint = '';
  let loginFailAttempts = 0;
  let loginLockUntil = 0;

  async function sha256Hex(text) {
    const clean = String(text || '');
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(clean));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return clean;
  }

  async function verifyAccountPin(acc, typedPin) {
    const p = String(typedPin || '').trim();
    if (!acc) return false;
    if (acc.pinHash) {
      if (!p) return false;
      const h = await sha256Hex(p);
      return h === acc.pinHash;
    }
    if (acc.pin) {
      return p === String(acc.pin);
    }
    if (acc.uid === BRUTO_MASTER_UID) {
      const h = await sha256Hex(p);
      return h === BRUTO_DEFAULT_SHA256;
    }
    return true;
  }

  function persistActiveSession(userObj, keepLogged = true) {
    try {
      localStorage.removeItem(ACTIVE_USER_KEY);
      sessionStorage.removeItem(ACTIVE_USER_KEY);
      if (userObj) {
        const store = keepLogged ? localStorage : sessionStorage;
        store.setItem(ACTIVE_USER_KEY, JSON.stringify(userObj));
      }
    } catch (e) {}
  }

  function markAccountStatusDirty(dirty = true) {
    accountStatusDirty = dirty;
    if (dirty) pendingSyncChangesCount++;
    else pendingSyncChangesCount = 0;

    const stBtn = el('pfBtnSaveStatus');
    const autoRow = el('pfAutoSyncRow');
    if (!stBtn || !currentUser) return;
    const cloudOn = hasCloudSyncConfigured();
    if (autoRow) {
      autoRow.style.display = cloudOn ? 'flex' : 'none';
      if (el('chkAutoCloudSync')) el('chkAutoCloudSync').checked = isAutoCloudSyncEnabled();
    }
    const fname = sanitizeHandleToFileName(currentUser.handle);
    if (cloudOn) {
      if (dirty) {
        stBtn.style.borderColor = '#ff9d3b';
        stBtn.style.color = '#ff9d3b';
        stBtn.style.background = 'rgba(255,157,59,.18)';
        stBtn.textContent = `🚀 Publicar Tudo (${pendingSyncChangesCount} alteração)`;
        clearTimeout(autoSyncTimerId);
        if (isAutoCloudSyncEnabled() && !isCloudSyncInFlight) {
          autoSyncTimerId = setTimeout(() => {
            if (accountStatusDirty && hasCloudSyncConfigured() && !isCloudSyncInFlight) {
              window.triggerSaveUserStatusSnapshot(true);
            }
          }, 5000);
        }
      } else {
        clearTimeout(autoSyncTimerId);
        stBtn.style.borderColor = '#22c55e';
        stBtn.style.color = '#22c55e';
        stBtn.style.background = 'rgba(34,197,94,.14)';
        stBtn.textContent = '🚀 Nuvem Em Dia (1-Clique)';
      }
    } else {
      if (dirty) {
        stBtn.style.borderColor = '#ff9d3b';
        stBtn.style.color = '#ff9d3b';
        stBtn.style.background = 'rgba(255,157,59,.18)';
        stBtn.textContent = `🚀 Conectar & Publicar (${pendingSyncChangesCount})`;
      } else {
        stBtn.style.borderColor = '#00f0ff';
        stBtn.style.color = '#00f0ff';
        stBtn.style.background = 'rgba(0,240,255,.12)';
        stBtn.textContent = `🚀 Publicar Tudo na Nuvem`;
      }
    }
  }

  window.addEventListener('beforeunload', (e) => {
    if (accountStatusDirty && currentUser && hasCloudSyncConfigured()) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  function loadCurrentUser() {
    ensureBrutoMasterAccountRegistered();
    try {
      const raw = localStorage.getItem(ACTIVE_USER_KEY) || sessionStorage.getItem(ACTIVE_USER_KEY);
      if (raw) currentUser = JSON.parse(raw);
    } catch (e) { currentUser = null; }
    loadPrivateVaultForCurrentUser();
    updateUserBadgeUI();
  }

  let draftAvatarDataUrl = '';

  function compressAvatarFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const size = 160;
          const c = document.createElement('canvas');
          c.width = size; c.height = size;
          const g = c.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          g.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(c.toDataURL('image/webp', 0.82));
        };
        img.onerror = () => resolve('');
        img.src = ev.target.result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  function renderAvatarPreviewBox(dataUrl, handleStr) {
    const box = el('usrAvatarPreview');
    if (!box) return;
    const resolved = resolveAvatarUrl(dataUrl);
    if (resolved) {
      box.innerHTML = `<img src="${resolved}" alt="Avatar" referrerpolicy="no-referrer">`;
    } else {
      const clean = String(handleStr || 'HB').replace(/^@/, '').trim();
      box.textContent = (clean.slice(0, 2) || 'HB').toUpperCase();
    }
  }

  window.applyUserAvatarUrlInput = function() {
    const raw = (el('usrAvatarUrlIn') ? el('usrAvatarUrlIn').value : '').trim();
    if (!raw) return setMsg('⚠️ Cole primeiro o link da imagem ou do Google Drive.');
    const isDrive = !!extractDriveId(raw);
    const isHttp = /^https?:\/\//i.test(raw) || raw.startsWith('./') || raw.startsWith('data:image/');
    if (!isDrive && !isHttp) {
      return setMsg('⚠️ Link inválido. Use uma URL http(s) ou link compartilhado do Google Drive.');
    }
    draftAvatarDataUrl = raw;
    renderAvatarPreviewBox(draftAvatarDataUrl, el('usrHandleIn') ? el('usrHandleIn').value : 'HB');
    if (currentUser) {
      currentUser.avatarUrl = draftAvatarDataUrl;
      currentUser.updatedAt = new Date().toISOString();
      const uList = getUsersList();
      const uIdx = uList.findIndex(u => u.uid === currentUser.uid);
      if (uIdx >= 0) { uList[uIdx] = currentUser; saveUsersList(uList); }
      registerOrUpdateUserIn10Index(currentUser, publicPosts.filter(p => p.authorId === currentUser.uid).length);
      try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(currentUser)); } catch (e) {}
      updateUserBadgeUI();
      markAccountStatusDirty(true);
      setMsg(isDrive
        ? '✅ Avatar vinculado ao Google Drive! Clique em "⚡ Salvar Status (.json)" para gravar no seu perfil público.'
        : '✅ Avatar online vinculado ao seu perfil!');
    } else {
      setMsg('🌐 Link de avatar carregado! Preencha seu @arroba, e-mail e PIN abaixo para salvar.');
    }
  };

  window.clearUserAvatarDraft = function() {
    draftAvatarDataUrl = '';
    if (el('usrAvatarUrlIn')) el('usrAvatarUrlIn').value = '';
    renderAvatarPreviewBox('', el('usrHandleIn') ? el('usrHandleIn').value : 'HB');
    if (currentUser) {
      currentUser.avatarUrl = '';
      currentUser.updatedAt = new Date().toISOString();
      const uList = getUsersList();
      const uIdx = uList.findIndex(u => u.uid === currentUser.uid);
      if (uIdx >= 0) { uList[uIdx] = currentUser; saveUsersList(uList); }
      registerOrUpdateUserIn10Index(currentUser, publicPosts.filter(p => p.authorId === currentUser.uid).length);
      try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(currentUser)); } catch (e) {}
      updateUserBadgeUI();
      markAccountStatusDirty(true);
      setMsg('🗑️ Avatar removido do perfil.');
    }
  };

  function isValidRealEmail(em) {
    return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(String(em || '').trim());
  }

  function updateUserBadgeUI() {
    const av = el('pfUserAvatar');
    const hd = el('pfUserHandle');
    const rl = el('pfUserRole');
    const emEl = el('pfUserEmailShow');
    const bioEl = el('pfUserBioShow');
    const bt = el('pfBtnAuth');
    const stBtn = el('pfBtnSaveStatus');
    if (!av || !hd) return;
    if (currentUser && currentUser.handle) {
      const clean = currentUser.handle.replace(/^@/, '');
      if (currentUser.avatarUrl) {
        av.innerHTML = `<img src="${resolveAvatarUrl(currentUser.avatarUrl)}" alt="@${clean}" referrerpolicy="no-referrer">`;
      } else {
        av.textContent = clean.slice(0, 2).toUpperCase();
      }
      hd.textContent = '@' + clean;
      rl.textContent = currentUser.uid === BRUTO_MASTER_UID
        ? '🔒 Conta Privativa Master (11+ projetos)'
        : '🔒 Estúdio Privativo Ativo';
      if (emEl) {
        if (currentUser.email) { emEl.textContent = '✉️ ' + currentUser.email; emEl.style.display = 'block'; }
        else { emEl.style.display = 'none'; }
      }
      if (bioEl) {
        if (currentUser.bio) { bioEl.textContent = currentUser.bio; bioEl.style.display = 'block'; }
        else { bioEl.style.display = 'none'; }
      }

      if (stBtn) {
        stBtn.style.display = 'block';
        markAccountStatusDirty(accountStatusDirty);
      }
      if (bt) bt.textContent = '⚙️ Editar Perfil / Sair';
    } else {

      if (stBtn) stBtn.style.display = 'none';
      if (el('pfAutoSyncRow')) el('pfAutoSyncRow').style.display = 'none';
      av.textContent = 'HB';
      hd.textContent = '@Visitante';
      rl.textContent = 'Navegando no Feed Público';
      if (emEl) emEl.style.display = 'none';
      if (bioEl) bioEl.style.display = 'none';
      if (bt) bt.textContent = '🔑 Entrar / Criar Conta';
    }
  }

  window.goToMyProfileFeed = function() {
    if (!currentUser) {
      window.openUserAuthModal(false);
      return;
    }
    const privTab = document.querySelector('#pfScopeTabs button[data-scope="PRIVATE_STUDIO"]');
    window.setPortalScope('PRIVATE_STUDIO', privTab);
    hydrateLocalBlobsForGrid();
    setMsg(`👤 Exibindo perfil e feed pessoal de ${currentUser.handle} (${privateVaultItems.length} item(ns)).`);
  };

  window.goToPublicFeed = function() {
    const pubTab = document.querySelector('#pfScopeTabs button[data-scope="PUBLIC"]');
    window.setPortalScope('PUBLIC', pubTab);
    setMsg('🌐 Exibindo o Feed Público Global.');
  };

  /* ===== v4.3.3 MOTOR UNIFICADO DE PUBLICAÇÃO NUVEM GITHUB (1 CLIQUE PC & MOBILE) ===== */
  const CLOUD_CFG_STORAGE_KEY = 'hb_github_cloud_cfg_v1';
  const DEFAULT_GH_REPO = 'bruto-man/brute_man_tv';
  const DEFAULT_GH_BRANCH = 'main';

  function loadStoredCloudConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_CFG_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          return {
            repo: String(p.repo || DEFAULT_GH_REPO).trim(),
            branch: String(p.branch || DEFAULT_GH_BRANCH).trim() || DEFAULT_GH_BRANCH,
            token: String(p.token || '').trim()
          };
        }
      }
    } catch (e) {}
    return { repo: DEFAULT_GH_REPO, branch: DEFAULT_GH_BRANCH, token: '' };
  }

  function saveStoredCloudConfig(cfg) {
    try {
      localStorage.setItem(CLOUD_CFG_STORAGE_KEY, JSON.stringify({
        repo: String(cfg.repo || DEFAULT_GH_REPO).trim(),
        branch: String(cfg.branch || DEFAULT_GH_BRANCH).trim() || DEFAULT_GH_BRANCH,
        token: String(cfg.token || '').trim()
      }));
    } catch (e) {}
  }

  function getActiveGitHubCloudConfig() {
    const base = loadStoredCloudConfig();
    if (currentUser) {
      if (currentUser.githubRepo) base.repo = String(currentUser.githubRepo).trim();
      if (currentUser.githubBranch) base.branch = String(currentUser.githubBranch).trim();
      if (currentUser.githubToken) base.token = String(currentUser.githubToken).trim();
    }
    return base;
  }

  function parseTargetReposList(repoStr) {
    const raw = String(repoStr || DEFAULT_GH_REPO);
    const list = raw.split(/[,;\n]+/).map(s => s.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '')).filter(Boolean);
    return list.length ? Array.from(new Set(list)) : [DEFAULT_GH_REPO];
  }

  function hasCloudSyncConfigured() {
    const cfg = getActiveGitHubCloudConfig();
    const repos = parseTargetReposList(cfg.repo);
    return !!(repos.length && cfg.token);
  }

  let resumePublishAfterQuickConnect = false;

  window.openQuickCloudModal = function(autoPublishAfter = true) {
    resumePublishAfterQuickConnect = !!autoPublishAfter;
    const cfg = getActiveGitHubCloudConfig();
    if (el('quickGhRepoIn')) el('quickGhRepoIn').value = cfg.repo || DEFAULT_GH_REPO;
    if (el('quickGhBranchIn')) el('quickGhBranchIn').value = cfg.branch || DEFAULT_GH_BRANCH;
    if (el('quickGhTokenIn')) el('quickGhTokenIn').value = cfg.token || '';
    if (el('hbQuickCloudModalBg')) el('hbQuickCloudModalBg').classList.add('open');
  };

  window.closeQuickCloudModal = function() {
    if (el('hbQuickCloudModalBg')) el('hbQuickCloudModalBg').classList.remove('open');
  };

  window.confirmQuickCloudAndPublish = async function() {
    const repo = (el('quickGhRepoIn') ? el('quickGhRepoIn').value : '').trim() || DEFAULT_GH_REPO;
    const branch = (el('quickGhBranchIn') ? el('quickGhBranchIn').value : '').trim() || DEFAULT_GH_BRANCH;
    const token = (el('quickGhTokenIn') ? el('quickGhTokenIn').value : '').trim();
    if (!token) {
      return setMsg('⚠️ Cole seu Token GitHub (github_pat_... ou ghp_...) para ativar o envio direto.');
    }
    saveStoredCloudConfig({ repo, branch, token });
    const uList = getUsersList();
    uList.forEach(u => {
      u.githubRepo = repo;
      u.githubBranch = branch;
      u.githubToken = token;
    });
    saveUsersList(uList);
    if (currentUser) {
      currentUser.githubRepo = repo;
      currentUser.githubBranch = branch;
      currentUser.githubToken = token;
      try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(currentUser)); } catch (e) {}
    }
    updateCloudConfigModalUI();
    window.closeQuickCloudModal();
    setMsg(`☁️ Token salvo para ${parseTargetReposList(repo).join(', ')}! Disparando envio completo...`);
    if (resumePublishAfterQuickConnect) {
      resumePublishAfterQuickConnect = false;
      await window.triggerSaveUserStatusSnapshot(false);
    }
  };

  if (el('quickPassfileIn')) {
    el('quickPassfileIn').onchange = async ev => {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (!f) return;
      window.closeQuickCloudModal();
      await window.loginWithPrivatePassfile(await f.text());
      if (hasCloudSyncConfigured() && resumePublishAfterQuickConnect) {
        resumePublishAfterQuickConnect = false;
        await window.triggerSaveUserStatusSnapshot(false);
      }
    };
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(String(str));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const clean = String(b64 || '').replace(/\s+/g, '');
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  async function ghApiGetFile(repo, branch, path, token) {
    const headers = { Accept: 'application/vnd.github+json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const r = await fetch(`https://api.github.com/repos/${repo}/contents/${path}?ref=${encodeURIComponent(branch)}&t=${Date.now()}`, { headers, cache: 'no-store' });
    if (!r.ok) return null;
    const meta = await r.json();
    return { sha: meta.sha, raw: base64ToUtf8(meta.content || '') };
  }

  const MAX_GITHUB_REPO_MB = 300;
  const WARN_GITHUB_REPO_MB = 240;
  const MAX_GITHUB_LOCAL_MEDIA_BYTES = 15 * 1024 * 1024; // Teto 15 MB por arquivo individual via navegador
  const AUTO_SYNC_PREF_KEY = 'hb_auto_cloud_sync_5s_v1';
  let pendingSyncChangesCount = 0;
  let autoSyncTimerId = null;
  let lastKnownRepoUsedMB = 0;

  function showSyncAnimOverlay(title, sub) {
    const ov = el('hbSyncAnimOverlay');
    const card = el('hbSyncAnimCard');
    const orb = el('hbSyncAnimOrb');
    if (!ov || !card) return;
    ov.dataset.closable = '0';
    card.classList.remove('done');
    if (orb) orb.textContent = '☁️';
    if (el('hbSyncAnimTitle')) { el('hbSyncAnimTitle').textContent = title || 'SINCRONIZANDO NOS BASTIDORES'; el('hbSyncAnimTitle').style.color = '#00f0ff'; }
    if (el('hbSyncAnimSub')) el('hbSyncAnimSub').textContent = sub || 'Processando pacotão em mão de duas vias...';
    if (el('hbSyncAnimMeta')) el('hbSyncAnimMeta').style.display = 'none';
    if (el('hbSyncAnimOkBtn')) el('hbSyncAnimOkBtn').style.display = 'none';
    ov.classList.add('open');
  }

  function updateSyncAnimOverlay(subText) {
    if (el('hbSyncAnimSub')) el('hbSyncAnimSub').textContent = subText;
  }

  function finishSyncAnimOverlay(ok, title, sub, metaHtml) {
    const ov = el('hbSyncAnimOverlay');
    const card = el('hbSyncAnimCard');
    const orb = el('hbSyncAnimOrb');
    if (!ov || !card) return;
    ov.dataset.closable = '1';
    if (ok) {
      card.classList.add('done');
      if (orb) orb.textContent = '✓';
      if (el('hbSyncAnimTitle')) { el('hbSyncAnimTitle').textContent = title || 'SINCRONIZADO NO AR!'; el('hbSyncAnimTitle').style.color = '#4ade80'; }
    } else {
      card.classList.remove('done');
      if (orb) orb.textContent = '⚠️';
      if (el('hbSyncAnimTitle')) { el('hbSyncAnimTitle').textContent = title || 'ATENÇÃO NA SINCRONIZAÇÃO'; el('hbSyncAnimTitle').style.color = '#ff9d3b'; }
    }
    if (el('hbSyncAnimSub')) el('hbSyncAnimSub').textContent = sub || '';
    if (el('hbSyncAnimMeta')) {
      if (metaHtml) { el('hbSyncAnimMeta').innerHTML = metaHtml; el('hbSyncAnimMeta').style.display = 'block'; }
      else { el('hbSyncAnimMeta').style.display = 'none'; }
    }
    if (el('hbSyncAnimOkBtn')) el('hbSyncAnimOkBtn').style.display = 'inline-block';
    if (ok) {
      setTimeout(() => {
        if (ov.classList.contains('open') && ov.dataset.closable === '1') {
          window.closeSyncAnimOverlay();
        }
      }, 3600);
    }
  }

  window.closeSyncAnimOverlay = function() {
    if (el('hbSyncAnimOverlay')) el('hbSyncAnimOverlay').classList.remove('open');
  };

  window.toggleAutoCloudSyncPref = function(enabled) {
    try { localStorage.setItem(AUTO_SYNC_PREF_KEY, enabled ? '1' : '0'); } catch (e) {}
    setMsg(enabled
      ? '⚡ Sync Auto (5s) ativado! Alterações públicas sobem automaticamente 5 segundos após salvar.'
      : 'Manual: alterações ficam aguardando seu clique em "🚀 Publicar na Nuvem".');
  };

  function isAutoCloudSyncEnabled() {
    try { return localStorage.getItem(AUTO_SYNC_PREF_KEY) === '1'; } catch (e) { return false; }
  }

  async function refreshGithubRepoStorageMeter() {
    const cfg = getActiveGitHubCloudConfig();
    const accCnt = Math.min(MAX_PRIVILEGED_SLOTS, (privileged10Index.accounts || []).length);
    const estJsonBytes = JSON.stringify(publicPosts || []).length + JSON.stringify(getMediaRefsList() || []).length;
    const estKB = Math.max(1.2, estJsonBytes / 1024);

    if (cfg.repo) {
      try {
        const headers = { Accept: 'application/vnd.github+json' };
        if (cfg.token) headers.Authorization = `Bearer ${cfg.token}`;
        const r = await fetch(`https://api.github.com/repos/${cfg.repo}?t=${Date.now()}`, { headers, cache: 'no-store' });
        if (r.ok) {
          const info = await r.json();
          const usedMB = Number(((info.size || 0) / 1024).toFixed(2));
          lastKnownRepoUsedMB = usedMB;
          const pct = Math.min(100, Math.round((usedMB / MAX_GITHUB_REPO_MB) * 100));
          if (el('hbRepoMeterText')) {
            el('hbRepoMeterText').textContent = `${usedMB.toFixed(1)} MB / ${MAX_GITHUB_REPO_MB} MB (${pct}%)`;
            el('hbRepoMeterText').style.color = usedMB >= MAX_GITHUB_REPO_MB ? '#fca5a5' : (usedMB >= WARN_GITHUB_REPO_MB ? '#ff9d3b' : '#4ade80');
          }
          if (el('hbRepoMeterFill')) {
            el('hbRepoMeterFill').style.width = Math.max(2, pct) + '%';
            el('hbRepoMeterFill').classList.remove('warn', 'full');
            if (usedMB >= MAX_GITHUB_REPO_MB) el('hbRepoMeterFill').classList.add('full');
            else if (usedMB >= WARN_GITHUB_REPO_MB) el('hbRepoMeterFill').classList.add('warn');
          }
          if (el('pfRepoSpaceBadge')) {
            el('pfRepoSpaceBadge').textContent = `● ${usedMB.toFixed(1)}/${MAX_GITHUB_REPO_MB} MB · ${accCnt}/10 Contas`;
          }
          return usedMB;
        }
      } catch (e) {}
    }

    if (el('hbRepoMeterText')) {
      el('hbRepoMeterText').textContent = `${estKB.toFixed(1)} KB índice / ${MAX_GITHUB_REPO_MB} MB (Leitura)`;
      el('hbRepoMeterText').style.color = '#4ade80';
    }
    if (el('hbRepoMeterFill')) {
      el('hbRepoMeterFill').style.width = '3%';
      el('hbRepoMeterFill').classList.remove('warn', 'full');
    }
    if (el('pfRepoSpaceBadge')) {
      el('pfRepoSpaceBadge').textContent = `● ${estKB.toFixed(0)} KB / ${MAX_GITHUB_REPO_MB} MB · ${accCnt}/10 Contas`;
    }
    return lastKnownRepoUsedMB;
  }

  window.switchCloudHubTab = function(tabKey, btnEl) {
    document.querySelectorAll('#cloudHubTabsBar .pf-ftab').forEach(b => b.classList.remove('act'));
    if (btnEl) btnEl.classList.add('act');
    ['triage', 'accounts', 'realtime', 'backup'].forEach(k => {
      if (el('chTab_' + k)) el('chTab_' + k).style.display = (k === tabKey) ? 'block' : 'none';
    });
    if (tabKey === 'accounts') {
      loadStored10Index();
      renderPrivileged10Grid();
    } else if (tabKey === 'realtime') {
      hydrateDriveAndFirestoreConfigUI();
    }
  };

  async function ghApiPutBinaryBase64(repo, branch, path, rawBase64, commitMsg, token, existingSha) {
    const res = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: commitMsg,
        content: rawBase64,
        branch,
        ...(existingSha ? { sha: existingSha } : {})
      })
    });
    if (!res.ok) {
      let errDetail = `HTTP ${res.status}`;
      try {
        const j = await res.json();
        if (j && j.message) errDetail = j.message;
      } catch (e) {}
      throw new Error(`${path}: ${errDetail}`);
    }
    return await res.json();
  }

  async function ghApiPutFile(repo, branch, path, textContent, commitMsg, token, existingSha) {
    return ghApiPutBinaryBase64(repo, branch, path, utf8ToBase64(textContent), commitMsg, token, existingSha);
  }

  function blobToPureBase64(blobObj) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => {
        const res = String(r.result || '');
        const comma = res.indexOf(',');
        resolve(comma >= 0 ? res.slice(comma + 1) : res);
      };
      r.onerror = () => reject(new Error('Falha ao ler arquivo local'));
      r.readAsDataURL(blobObj);
    });
  }

  async function getRawBlobFromIndexedDb(blobKey) {
    const db = await LocalBlobDB.open();
    if (!db) return null;
    return new Promise(res => {
      try {
        const req = db.transaction('blobs').objectStore('blobs').get(blobKey);
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
      } catch (e) { res(null); }
    });
  }

  async function pullUserAccountFromGithub(userObj) {
    if (!userObj) return false;
    const slug = sanitizeHandleToSlug(userObj.handle);
    const urls = [
      `../../studiodata/contas/${slug}/${slug}_user.json?t=${Date.now()}`,
      `../../studiodata/contas/${slug}/perfil.json?t=${Date.now()}`,
      `../../studiodata/contas/${slug}.json?t=${Date.now()}`
    ];
    let remoteData = null;
    for (const u of urls) {
      try {
        const r = await fetch(u, { cache: 'no-store' });
        if (r.ok) { remoteData = await r.json(); break; }
      } catch (e) {}
    }
    if (!remoteData || typeof remoteData !== 'object') return false;
    if (remoteData.avatarUrl) userObj.avatarUrl = remoteData.avatarUrl;
    if (remoteData.bio) userObj.bio = remoteData.bio;
    if (remoteData.email) userObj.email = remoteData.email;
    if (remoteData.driveFolder) userObj.driveFolder = remoteData.driveFolder;

    if (Array.isArray(remoteData.publicPosts) && remoteData.publicPosts.length) {
      remoteData.publicPosts.forEach(p => {
        if (!p || !p.primaryUrl) return;
        const postItem = {
          id: p.postId || ('pf_' + slug + '_' + Math.random().toString(36).slice(2, 6)),
          title: p.title || 'Post',
          date: p.date || '',
          category: p.category || 'Cenas',
          model: p.model || 'Flow',
          mediaUrl: p.primaryUrl,
          coverUrl: p.coverUrl || p.primaryUrl,
          medias: (p.onlineLinks || [p.primaryUrl]).map((link, mi) => ({ id: 'm_' + mi, url: link, kind: 'primary', label: p.title })),
          flowUrl: p.flowUrl || '',
          prompt: p.prompt || '',
          authorId: userObj.uid,
          authorHandle: userObj.handle,
          authorAvatar: userObj.avatarUrl || '',
          authorEmail: userObj.email || '',
          authorBio: userObj.bio || '',
          visibility: 'public',
          isLocalOnly: false
        };
        const vIdx = privateVaultItems.findIndex(x => x.id === postItem.id);
        if (vIdx >= 0) privateVaultItems[vIdx] = { ...privateVaultItems[vIdx], ...postItem };
        else privateVaultItems.unshift(postItem);

        const pIdx = publicPosts.findIndex(x => x.id === postItem.id);
        if (pIdx >= 0) publicPosts[pIdx] = postItem;
        else publicPosts.unshift(postItem);
      });
      savePrivateVaultForCurrentUser();
      savePublicFeedLocal();
    }
    return true;
  }

  function updateCloudConfigModalUI() {
    const cfg = getActiveGitHubCloudConfig();
    if (el('usrGhRepoIn')) el('usrGhRepoIn').value = cfg.repo || DEFAULT_GH_REPO;
    if (el('usrGhBranchIn')) el('usrGhBranchIn').value = cfg.branch || DEFAULT_GH_BRANCH;
    if (el('usrGhTokenIn')) el('usrGhTokenIn').value = cfg.token || '';
    const badge = el('usrCloudBadge');
    if (badge) {
      if (cfg.token && cfg.repo) {
        badge.textContent = '🟢 Nuvem Conectada (1-Clique Ativo)';
        badge.style.color = '#22c55e';
      } else {
        badge.textContent = '⚪ Sem Token (Exportação Manual)';
        badge.style.color = '#8e918f';
      }
    }
  }

  window.saveUserCloudConfig = function() {
    const repo = (el('usrGhRepoIn') ? el('usrGhRepoIn').value : '').trim() || DEFAULT_GH_REPO;
    const branch = (el('usrGhBranchIn') ? el('usrGhBranchIn').value : '').trim() || DEFAULT_GH_BRANCH;
    const token = (el('usrGhTokenIn') ? el('usrGhTokenIn').value : '').trim();
    saveStoredCloudConfig({ repo, branch, token });
    if (currentUser) {
      currentUser.githubRepo = repo;
      currentUser.githubBranch = branch;
      currentUser.githubToken = token;
      const uList = getUsersList();
      const uIdx = uList.findIndex(u => u.uid === currentUser.uid);
      if (uIdx >= 0) { uList[uIdx] = currentUser; saveUsersList(uList); }
      try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(currentUser)); } catch (e) {}
      markAccountStatusDirty(accountStatusDirty);
    }
    updateCloudConfigModalUI();
    setMsg(token
      ? `☁️ Nuvem GitHub conectada (${repo})! Agora publicar atualiza direto o Feed Público e a TV em 1 clique.`
      : '⚪ Token removido. Modo de exportação manual ativado.');
  };

  window.publishPayloadToGithubCloud = async function(accountStatusObj) {
    const rawCfg = getActiveGitHubCloudConfig();
    const targetRepos = parseTargetReposList(rawCfg.repo);
    const cfg = { ...rawCfg, repo: targetRepos[0] };
    if (!cfg.token || !cfg.repo) {
      throw new Error('NO_CLOUD_TOKEN');
    }
    const baseContasDir = 'studiodata/contas';
    const slug = sanitizeHandleToSlug(accountStatusObj.handle);
    const userFolder = `${baseContasDir}/${slug}`;
    const accFilename = `${slug}/${slug}_user.json`;

    // 1. Se o avatar estiver em Base64 local (`data:image/...`), sobe como arquivo real em `<slug>/midias/avatar.webp` e tira o Base64 do JSON!
    let finalAvatarUrl = String(accountStatusObj.avatarUrl || '').trim();
    if (finalAvatarUrl.startsWith('data:image/')) {
      const mData = finalAvatarUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
      if (mData) {
        const ext = mData[1].toLowerCase().includes('png') ? 'png' : (mData[1].toLowerCase().includes('webp') ? 'webp' : 'jpg');
        const pureB64 = mData[2];
        const approxBytes = Math.floor((pureB64.length * 3) / 4);
        if (approxBytes > MAX_GITHUB_LOCAL_MEDIA_BYTES) {
          throw new Error(`Avatar local ultrapassou 15 MB (${(approxBytes / 1048576).toFixed(2)} MB). Use uma imagem menor ou link do Google Drive.`);
        }
        const avRepoPath = `${userFolder}/midias/avatar.${ext}`;
        setMsg(`🖼️ Enviando avatar para ${avRepoPath} (Zero-Base64)...`);
        const existingAv = await ghApiGetFile(cfg.repo, cfg.branch, avRepoPath, cfg.token);
        await ghApiPutBinaryBase64(
          cfg.repo, cfg.branch, avRepoPath, pureB64,
          `feat(midia): atualiza avatar de ${accountStatusObj.handle}`,
          cfg.token,
          existingAv ? existingAv.sha : undefined
        );
        finalAvatarUrl = `../../studiodata/contas/${slug}/midias/avatar.${ext}`;
        if (currentUser && currentUser.uid === accountStatusObj.uid) {
          currentUser.avatarUrl = finalAvatarUrl;
          const uList = getUsersList();
          const uIdx = uList.findIndex(u => u.uid === currentUser.uid);
          if (uIdx >= 0) { uList[uIdx] = currentUser; saveUsersList(uList); }
          try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(currentUser)); } catch (e) {}
          updateUserBadgeUI();
        }
      }
    }

    // 2. Varre TODAS as mídias `local://` (capa e itens extras) dos posts públicos:
    //    - Se <= 2 MB: sobe automaticamente para `<slug>/midias/` e substitui pelo caminho relativo;
    //    - Se > 2 MB ou falhar: mantém o post ativo localmente e registra alerta claro ao usuário!
    const preparedPosts = [];
    const uploadWarnings = [];
    const candidateItems = (currentUser && currentUser.uid === accountStatusObj.uid)
      ? [...privateVaultItems.filter(it => it.visibility === 'public'), ...publicPosts.filter(it => it.authorId === currentUser.uid)]
      : [];
    const seenPostIds = new Set();

    async function uploadSingleLocalBlobIfEligible(localKey, postObj, suffixTag) {
      const blobObj = await getRawBlobFromIndexedDb(localKey);
      if (!blobObj) {
        uploadWarnings.push(`"${postObj.title}": arquivo local não encontrado neste navegador.`);
        return null;
      }
      if (blobObj.size > MAX_GITHUB_LOCAL_MEDIA_BYTES) {
        const mb = (blobObj.size / 1048576).toFixed(2);
        uploadWarnings.push(`"${postObj.title}" (${mb} MB) excede o limite de 15 MB do GitHub — mantido no seu espaço local; suba no Google Drive e cole o link.`);
        return null;
      }
      const extMatch = localKey.match(/\.([a-z0-9]{2,5})$/i);
      const ext = extMatch ? extMatch[1].toLowerCase() : 'webp';
      const cleanFile = `${postObj.id.replace(/[^a-z0-9_-]/gi, '_')}_${suffixTag}.${ext}`;
      const mediaRepoPath = `${userFolder}/midias/${cleanFile}`;
      setMsg(`📤 Subindo mídia local (${(blobObj.size / 1024).toFixed(0)} KB) para ${mediaRepoPath}...`);
      try {
        const b64Bin = await blobToPureBase64(blobObj);
        const existingMedia = await ghApiGetFile(cfg.repo, cfg.branch, mediaRepoPath, cfg.token);
        await ghApiPutBinaryBase64(
          cfg.repo, cfg.branch, mediaRepoPath, b64Bin,
          `feat(midia): adiciona ${cleanFile} de ${accountStatusObj.handle}`,
          cfg.token,
          existingMedia ? existingMedia.sha : undefined
        );
        return `../../studiodata/contas/${slug}/midias/${cleanFile}`;
      } catch (upErr) {
        uploadWarnings.push(`"${postObj.title}": falha no upload automático (${upErr && upErr.message ? upErr.message : 'erro de rede'}).`);
        return null;
      }
    }

    for (const rawIt of candidateItems) {
      if (!rawIt || seenPostIds.has(rawIt.id)) continue;
      seenPostIds.add(rawIt.id);
      let postHadWarning = false;

      // Processa array `medias` completo (principal + extras)
      const baseMedias = Array.isArray(rawIt.medias) && rawIt.medias.length
        ? rawIt.medias
        : (rawIt.mediaUrl ? [{ id: 'm_0', url: rawIt.mediaUrl, kind: 'primary', label: rawIt.title || 'Mídia' }] : []);

      const resolvedCloudMedias = [];
      for (let mi = 0; mi < baseMedias.length; mi++) {
        const m = baseMedias[mi];
        if (!m || !m.url) continue;
        const mUrl = String(m.url).trim();
        if (mUrl.startsWith('local://')) {
          const uploadedRel = await uploadSingleLocalBlobIfEligible(mUrl, rawIt, `m${mi + 1}`);
          if (uploadedRel) {
            m.url = uploadedRel;
            m.isLocal = false;
            resolvedCloudMedias.push({
              id: m.id || ('m_' + (mi + 1)),
              url: uploadedRel,
              kind: m.kind || 'primary',
              label: m.label || rawIt.title || 'Mídia',
              ...(m.blocked ? { blocked: true } : {})
            });
          } else {
            postHadWarning = true;
          }
        } else {
          resolvedCloudMedias.push({
            id: m.id || ('m_' + (mi + 1)),
            url: mUrl,
            kind: m.kind || 'primary',
            label: m.label || rawIt.title || 'Mídia',
            ...(m.blocked ? { blocked: true } : {})
          });
        }
      }

      let pUrl = String(rawIt.mediaUrl || '').trim();
      if (pUrl.startsWith('local://')) {
        const matched = resolvedCloudMedias[0];
        if (matched) {
          pUrl = matched.url;
        } else {
          const uploadedPrimary = await uploadSingleLocalBlobIfEligible(pUrl, rawIt, 'main');
          if (uploadedPrimary) {
            pUrl = uploadedPrimary;
            resolvedCloudMedias.unshift({ id: 'm_main', url: pUrl, kind: 'primary', label: rawIt.title || 'Mídia' });
          } else {
            postHadWarning = true;
          }
        }
      }

      let cUrl = String(rawIt.coverUrl || '').trim();
      if (cUrl.startsWith('local://')) {
        const uploadedCover = await uploadSingleLocalBlobIfEligible(cUrl, rawIt, 'cover');
        if (uploadedCover) {
          cUrl = uploadedCover;
        } else {
          cUrl = (!pUrl.startsWith('local://') && pUrl) ? pUrl : '';
          postHadWarning = true;
        }
      }
      if (!cUrl && pUrl && !pUrl.startsWith('local://')) cUrl = pUrl;

      if (resolvedCloudMedias.length > 0 && (!pUrl || pUrl.startsWith('local://'))) {
        pUrl = resolvedCloudMedias[0].url;
      }

      if (pUrl && !pUrl.startsWith('local://')) {
        rawIt.mediaUrl = pUrl;
        rawIt.coverUrl = cUrl || pUrl;
        rawIt.isLocalOnly = false;
        rawIt.hasPendingLocalUpload = postHadWarning;
        rawIt.syncWarning = postHadWarning ? '⚠️ Parte das mídias locais ultrapassou 15 MB ou falhou no upload.' : '';
      } else {
        rawIt.syncWarning = '⚠️ Upload automático não concluído (> 15 MB ou erro) — mantido no seu espaço local.';
        continue;
      }

      const onlineLinks = resolvedCloudMedias.map(m => m.url);
      preparedPosts.push({
        id: rawIt.id,
        postId: rawIt.id,
        title: rawIt.title,
        category: rawIt.category || 'Cenas',
        model: rawIt.model || 'Flow',
        mediaUrl: pUrl,
        primaryUrl: pUrl,
        coverUrl: cUrl || pUrl,
        onlineLinks: onlineLinks.length ? onlineLinks : [pUrl],
        medias: resolvedCloudMedias.length ? resolvedCloudMedias : [{ id: 'm_0', url: pUrl, kind: 'primary', label: rawIt.title || 'Mídia' }],
        ...(rawIt.siteBlocked ? { siteBlocked: true } : {}),
        ...(rawIt.studioState ? { studioState: rawIt.studioState } : {}),
        flowUrl: rawIt.flowUrl || '',
        prompt: rawIt.prompt || '',
        date: rawIt.date || '',
        visibility: 'public'
      });
    }

    if (uploadWarnings.length) {
      alert(
        `⚠️ AVISO DE UPLOAD AUTOMÁTICO (${uploadWarnings.length} item(ns)):\n\n` +
        uploadWarnings.map(w => `• ${w}`).join('\n') +
        `\n\nSeus posts continuam funcionando normalmente no seu espaço local. Os links online válidos foram publicados normalmente.`
      );
    }

    if (currentUser && currentUser.uid === accountStatusObj.uid) {
      savePrivateVaultForCurrentUser();
      savePublicFeedLocal();
    }

    const finalPostsList = preparedPosts.length
      ? preparedPosts
      : (accountStatusObj.publicPosts || []).filter(p => p && p.primaryUrl && !String(p.primaryUrl).startsWith('local://'));

    // Garantia absoluta: ZERO Base64 e ZERO segredos dentro do perfil.json!
    const safeAccountPayload = {
      schema: 'hb_conta_status_v1',
      slot: accountStatusObj.slot || 1,
      uid: accountStatusObj.uid,
      handle: accountStatusObj.handle,
      folder: slug,
      email: accountStatusObj.email || '',
      bio: accountStatusObj.bio || '',
      avatarUrl: finalAvatarUrl.startsWith('data:') ? '' : finalAvatarUrl,
      driveFolder: accountStatusObj.driveFolder || '',
      ...(accountStatusObj.publicKeyHash ? { publicKeyHash: accountStatusObj.publicKeyHash } : {}),
      updatedAt: new Date().toISOString(),
      publicPosts: finalPostsList
    };

    setMsg(`☁️ Lendo estado atual de ${cfg.repo}...`);
    const remoteIdxFile = await ghApiGetFile(cfg.repo, cfg.branch, `${baseContasDir}/_indice_10_contas.json`, cfg.token);
    let remoteIdx = { schema: 'hb_10_privilegiados_index_v1', maxSlots: MAX_PRIVILEGED_SLOTS, updatedAt: new Date().toISOString(), accounts: [] };
    if (remoteIdxFile) {
      try {
        const parsedIdx = JSON.parse(remoteIdxFile.raw);
        if (parsedIdx && Array.isArray(parsedIdx.accounts)) remoteIdx = parsedIdx;
      } catch (e) {}
    }

    // Valida publicKeyHash e incorpora registros remotos da conta antes de publicar (Mão de Duas Vias)
    const deletedSet = getDeletedPostIdsSet();
    const remoteAccFile = await ghApiGetFile(cfg.repo, cfg.branch, `${baseContasDir}/${accFilename}`, cfg.token);
    if (remoteAccFile) {
      try {
        const oldAcc = JSON.parse(remoteAccFile.raw);
        if (oldAcc.publicKeyHash && safeAccountPayload.publicKeyHash && oldAcc.publicKeyHash !== safeAccountPayload.publicKeyHash) {
          throw new Error(`Chave pública divergente para ${safeAccountPayload.handle}. Carregue sua Chave Privada original.`);
        }
        if (Array.isArray(oldAcc.publicPosts) && oldAcc.publicPosts.length) {
          const mergedMap = new Map(safeAccountPayload.publicPosts.map(p => [p.postId || p.id, p]));
          oldAcc.publicPosts.forEach(rp => {
            const rid = rp && (rp.postId || rp.id);
            if (!rid || deletedSet.has(String(rid))) return;
            const hydratedRemote = {
              ...rp,
              id: rid,
              postId: rid,
              mediaUrl: rp.mediaUrl || rp.primaryUrl,
              primaryUrl: rp.primaryUrl || rp.mediaUrl,
              coverUrl: rp.coverUrl || rp.primaryUrl || rp.mediaUrl,
              medias: Array.isArray(rp.medias) && rp.medias.length
                ? rp.medias
                : (rp.onlineLinks || [rp.primaryUrl]).filter(Boolean).map((u, mi) => ({ id: 'm_' + mi, url: u, kind: 'primary', label: rp.title || 'Mídia' })),
              authorId: oldAcc.uid || safeAccountPayload.uid,
              authorHandle: oldAcc.handle || safeAccountPayload.handle,
              authorAvatar: oldAcc.avatarUrl || safeAccountPayload.avatarUrl || '',
              authorEmail: oldAcc.email || safeAccountPayload.email || '',
              authorBio: oldAcc.bio || safeAccountPayload.bio || '',
              visibility: 'public'
            };
            const existingLoc = mergedMap.get(rid);
            const unified = mergePostRecords(existingLoc, hydratedRemote);
            const cleanMedias = (unified.medias || []).filter(m => m && m.url && !String(m.url).startsWith('local://'));
            const cleanOnline = cleanMedias.map(m => m.url);
            if (unified.mediaUrl && !String(unified.mediaUrl).startsWith('local://')) {
              mergedMap.set(rid, {
                id: rid,
                postId: rid,
                title: unified.title,
                category: unified.category || 'Cenas',
                model: unified.model || 'Flow',
                mediaUrl: unified.mediaUrl,
                primaryUrl: unified.mediaUrl,
                coverUrl: (unified.coverUrl && !String(unified.coverUrl).startsWith('local://')) ? unified.coverUrl : unified.mediaUrl,
                onlineLinks: cleanOnline.length ? cleanOnline : [unified.mediaUrl],
                medias: cleanMedias.length ? cleanMedias : [{ id: 'm_0', url: unified.mediaUrl, kind: 'primary', label: unified.title }],
                ...(unified.siteBlocked ? { siteBlocked: true } : {}),
                ...(unified.studioState ? { studioState: unified.studioState } : {}),
                flowUrl: unified.flowUrl || '',
                prompt: unified.prompt || '',
                date: unified.date || '',
                visibility: 'public'
              });
            }
            if (currentUser && currentUser.uid === safeAccountPayload.uid) {
              const vIdx = privateVaultItems.findIndex(v => v.id === rid);
              if (vIdx >= 0) privateVaultItems[vIdx] = mergePostRecords(privateVaultItems[vIdx], unified);
              else privateVaultItems.unshift(unified);
              const pIdx = publicPosts.findIndex(p => p.id === rid);
              if (pIdx >= 0) publicPosts[pIdx] = mergePostRecords(publicPosts[pIdx], unified);
              else publicPosts.unshift(unified);
            }
          });
          safeAccountPayload.publicPosts = Array.from(mergedMap.values());
          if (currentUser && currentUser.uid === safeAccountPayload.uid) {
            savePrivateVaultForCurrentUser();
            savePublicFeedLocal();
          }
        }
      } catch (e) {
        if (e.message && e.message.includes('Chave pública divergente')) throw e;
      }
    }

    // Atualiza ou insere a conta no índice mantendo todas as outras intactas (ex: @Gemini_HB)
    const nextAccounts = [...(remoteIdx.accounts || [])];
    const existingSlotIdx = nextAccounts.findIndex(a => a.file === accFilename || a.uid === safeAccountPayload.uid);
    const slotNumber = existingSlotIdx >= 0 ? nextAccounts[existingSlotIdx].slot : (nextAccounts.length + 1);
    safeAccountPayload.slot = slotNumber;

    const summaryEntry = {
      slot: slotNumber,
      uid: safeAccountPayload.uid,
      handle: safeAccountPayload.handle,
      folder: slug,
      file: accFilename,
      email: safeAccountPayload.email,
      bio: safeAccountPayload.bio,
      avatarUrl: safeAccountPayload.avatarUrl,
      ...(safeAccountPayload.publicKeyHash ? { publicKeyHash: safeAccountPayload.publicKeyHash } : {}),
      role: safeAccountPayload.uid === BRUTO_MASTER_UID ? 'admin' : (safeAccountPayload.uid === GEMINI_ARCHITECT_UID ? 'architect' : 'creator'),
      status: 'active',
      updatedAt: safeAccountPayload.updatedAt,
      publicPostsCount: safeAccountPayload.publicPosts.length
    };

    if (existingSlotIdx >= 0) {
      nextAccounts[existingSlotIdx] = summaryEntry;
    } else {
      if (nextAccounts.length >= MAX_PRIVILEGED_SLOTS) {
        throw new Error('Limite de 10 contas privilegiadas atingido no repositório.');
      }
      nextAccounts.push(summaryEntry);
    }

    const updatedIndexObj = {
      schema: 'hb_10_privilegiados_index_v1',
      maxSlots: MAX_PRIVILEGED_SLOTS,
      updatedAt: new Date().toISOString(),
      accounts: nextAccounts.slice(0, MAX_PRIVILEGED_SLOTS)
    };

    // Reconstrói feed_global.json consolidando todas as contas ativas do repositório
    const allConsolidatedPosts = [];
    for (const acc of updatedIndexObj.accounts) {
      if (acc.file === accFilename) {
        safeAccountPayload.publicPosts.forEach(p => {
          allConsolidatedPosts.push({
            ...p,
            authorSlot: acc.slot,
            authorId: safeAccountPayload.uid,
            authorHandle: safeAccountPayload.handle,
            authorAvatar: safeAccountPayload.avatarUrl,
            authorEmail: safeAccountPayload.email,
            authorBio: safeAccountPayload.bio
          });
        });
      } else {
        const otherFile = await ghApiGetFile(cfg.repo, cfg.branch, `${baseContasDir}/${acc.file}`, cfg.token);
        if (otherFile) {
          try {
            const otherData = JSON.parse(otherFile.raw);
            if (Array.isArray(otherData.publicPosts)) {
              otherData.publicPosts.forEach(p => {
                if (!p || !p.primaryUrl || String(p.primaryUrl).startsWith('local://')) return;
                allConsolidatedPosts.push({
                  ...p,
                  authorSlot: acc.slot,
                  authorId: otherData.uid || acc.uid,
                  authorHandle: otherData.handle || acc.handle,
                  authorAvatar: otherData.avatarUrl || acc.avatarUrl || '',
                  authorEmail: otherData.email || acc.email || '',
                  authorBio: otherData.bio || acc.bio || ''
                });
              });
            }
          } catch (e) {}
        }
      }
    }

    const remoteGlobalFile = await ghApiGetFile(cfg.repo, cfg.branch, `${baseContasDir}/feed_global.json`, cfg.token);
    const updatedGlobalFeedObj = {
      schema: 'hb_feed_global_consolidado_v1',
      generatedAt: new Date().toISOString(),
      totalAccounts: updatedIndexObj.accounts.length,
      totalPosts: allConsolidatedPosts.length,
      posts: allConsolidatedPosts
    };

    window.rebuildMediaCatalogFromAllSources(true);
    const cleanCatalogRefs = getMediaRefsList()
      .filter(r => r && r.url && !String(r.url).startsWith('local://') && !String(r.url).startsWith('data:'))
      .map(r => ({ id: r.id, label: r.label, url: r.url, provider: r.provider, tags: r.tags || [], updatedAt: r.updatedAt }));

    const currentRepoMB = await refreshGithubRepoStorageMeter();
    if (currentRepoMB >= MAX_GITHUB_REPO_MB) {
      throw new Error(`Teto do repositório atingido (${currentRepoMB.toFixed(1)} MB / ${MAX_GITHUB_REPO_MB} MB). Use links do Google Drive (15 TB).`);
    }

    const enrichedGlobalFeedObj = {
      schema: 'hb_github_realtime_db_v5',
      version: '5.0',
      generatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      storagePolicy: {
        maxRepoSpaceMB: MAX_GITHUB_REPO_MB,
        warnThresholdMB: WARN_GITHUB_REPO_MB,
        maxSingleUploadMB: 15,
        zeroBase64: true,
        backupsRetained: 5
      },
      totalAccounts: updatedIndexObj.accounts.length,
      totalPosts: allConsolidatedPosts.length,
      accounts: updatedIndexObj.accounts,
      posts: allConsolidatedPosts,
      mediaCatalog: cleanCatalogRefs
    };

    updateSyncAnimOverlay(`📤 Gravando pasta da conta ${accFilename}...`);
    setMsg(`🚀 Publicando ${accFilename} na nuvem...`);
    await ghApiPutFile(
      cfg.repo, cfg.branch, `${baseContasDir}/${accFilename}`,
      JSON.stringify(safeAccountPayload, null, 2),
      `feat(rede): publica ${accFilename} (${safeAccountPayload.publicPosts.length} post(s)) via HB Studio v5.0`,
      cfg.token,
      remoteAccFile ? remoteAccFile.sha : undefined
    );

    updateSyncAnimOverlay('🔄 Sincronizando Mão de Duas Vias no feed_global.json...');
    await ghApiPutFile(
      cfg.repo, cfg.branch, `${baseContasDir}/_indice_10_contas.json`,
      JSON.stringify(updatedIndexObj, null, 2),
      `chore(rede): atualiza _indice_10_contas.json (${updatedIndexObj.accounts.length}/10)`,
      cfg.token,
      remoteIdxFile ? remoteIdxFile.sha : undefined
    );

    await ghApiPutFile(
      cfg.repo, cfg.branch, `${baseContasDir}/feed_global.json`,
      JSON.stringify(enrichedGlobalFeedObj, null, 2),
      `chore(rede): consolida feed_global.json v5.0 (${allConsolidatedPosts.length} post(s))`,
      cfg.token,
      remoteGlobalFile ? remoteGlobalFile.sha : undefined
    );

    if (typeof getSocialInteractionsMap === 'function') {
      enrichedGlobalFeedObj.interactions = getSocialInteractionsMap();
    }

    // Replicação automática para repositórios extras (caso mais de 1 repo esteja configurado)
    if (targetRepos.length > 1) {
      for (let ri = 1; ri < targetRepos.length; ri++) {
        const extraRepo = targetRepos[ri];
        try {
          updateSyncAnimOverlay(`🌐 Replicando banco consolidado para ${extraRepo}...`);
          const exIdx = await ghApiGetFile(extraRepo, cfg.branch, `${baseContasDir}/_indice_10_contas.json`, cfg.token);
          await ghApiPutFile(
            extraRepo, cfg.branch, `${baseContasDir}/_indice_10_contas.json`,
            JSON.stringify(updatedIndexObj, null, 2),
            `chore(sync): replica _indice_10_contas.json (${updatedIndexObj.accounts.length}/10)`,
            cfg.token,
            exIdx ? exIdx.sha : undefined
          );
          const exGlob = await ghApiGetFile(extraRepo, cfg.branch, `${baseContasDir}/feed_global.json`, cfg.token);
          await ghApiPutFile(
            extraRepo, cfg.branch, `${baseContasDir}/feed_global.json`,
            JSON.stringify(enrichedGlobalFeedObj, null, 2),
            `chore(sync): replica feed_global.json (${allConsolidatedPosts.length} post(s))`,
            cfg.token,
            exGlob ? exGlob.sha : undefined
          );
        } catch (repErr) {}
      }
    }

    // Snapshot rotativo de segurança (backups/feed_global_YYYY-MM-DD.json)
    try {
      const todayTag = new Date().toISOString().slice(0, 10);
      const bkpPath = `${baseContasDir}/backups/feed_global_${todayTag}.json`;
      const existingBkp = await ghApiGetFile(cfg.repo, cfg.branch, bkpPath, cfg.token);
      await ghApiPutFile(
        cfg.repo, cfg.branch, bkpPath,
        JSON.stringify(enrichedGlobalFeedObj, null, 2),
        `backup(rede): snapshot diário ${todayTag}`,
        cfg.token,
        existingBkp ? existingBkp.sha : undefined
      );
    } catch (bkpErr) {}

    // Sincroniza também com Cloud Firestore se estiver ativado
    try {
      const fsCfg = getFirestoreConfig();
      if (fsCfg && fsCfg.projectId && fsCfg.apiKey) {
        for (const pItem of allConsolidatedPosts) {
          await pushPostToFirestore(pItem);
        }
      }
    } catch (fsErr) {}

    const updatedRepoMB = await refreshGithubRepoStorageMeter();

    privileged10Index = updatedIndexObj;
    saveStored10Index();
    remote10AccountsPosts = allConsolidatedPosts.map(p => ({
      id: p.id || p.postId || ('pf_' + Math.random().toString(36).slice(2, 7)),
      title: p.title || 'Post',
      date: p.date || '',
      category: p.category || 'Cenas',
      model: p.model || 'Flow',
      mediaUrl: p.mediaUrl || p.primaryUrl,
      coverUrl: p.coverUrl || p.primaryUrl,
      medias: Array.isArray(p.medias) && p.medias.length
        ? p.medias
        : (p.onlineLinks || [p.primaryUrl]).map((u, mi) => ({ id: 'm_' + mi, url: u, kind: 'primary', label: p.title })),
      flowUrl: p.flowUrl || '',
      prompt: p.prompt || '',
      ...(p.docMarkdown ? { docMarkdown: p.docMarkdown, docFileName: p.docFileName || 'HUB_VERSOES.md' } : {}),
      authorId: p.authorId,
      authorHandle: p.authorHandle,
      authorAvatar: p.authorAvatar || '',
      authorEmail: p.authorEmail || '',
      authorBio: p.authorBio || '',
      visibility: 'public'
    }));
    lastRemoteFingerprint = '';
    window.renderPortalGrid();
    return {
      accFilename,
      postsCount: safeAccountPayload.publicPosts.length,
      totalGlobal: allConsolidatedPosts.length,
      repoUsedMB: updatedRepoMB
    };
  };

  /* ===== v4.3 PAR DE CHAVES ASSIMÉTRICAS (CHAVE PÚBLICA + PASSFILE PRIVADO) ===== */
  const BRUTO_PRE_PUB_HASH = "d5152439c7dd75455cb84a4aabc4a21a58368e9b9546ce79b6a7c8512128c3bd";
  const GEMINI_PRE_PUB_HASH = "ed1fd9b3ea0a522b79f2c7ecf3bb657c72cadbc095f1ef1c5e88d7fa1b8de300";

  function generatePrivateTokenHex(handle) {
    const rnd = new Uint8Array(24);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(rnd);
    } else {
      for (let i = 0; i < rnd.length; i++) rnd[i] = Math.floor(Math.random() * 256);
    }
    const hex = Array.from(rnd).map(b => b.toString(16).padStart(2, '0')).join('');
    const slug = sanitizeHandleToSlug(handle);
    return `hb_priv_${slug}_${hex}`;
  }

  async function ensureUserKeyPair(userObj) {
    if (!userObj) return null;
    if (!userObj.privateToken) {
      userObj.privateToken = generatePrivateTokenHex(userObj.handle);
    }
    userObj.publicKeyHash = await sha256Hex(userObj.privateToken);
    return {
      privateToken: userObj.privateToken,
      publicKeyHash: userObj.publicKeyHash
    };
  }

  function buildPrivatePassfileObject(userObj) {
    const fname = sanitizeHandleToFileName(userObj.handle);
    const slotObj = (privileged10Index.accounts || []).find(a => a.file === fname || a.uid === userObj.uid);
    return {
      schema: 'hb_chave_privada_passfile_v1',
      warning: 'ARQUIVO CONFIDENCIAL DO CRIADOR — NÃO SUBIR NO GITHUB PÚBLICO!',
      slot: slotObj ? slotObj.slot : 1,
      uid: userObj.uid,
      handle: userObj.handle,
      email: userObj.email || '',
      bio: userObj.bio || '',
      avatarUrl: userObj.avatarUrl || '',
      driveFolder: userObj.driveFolder || '',
      role: userObj.role || 'creator',
      privateToken: userObj.privateToken,
      publicKeyHash: userObj.publicKeyHash,
      ...(getActiveGitHubCloudConfig().token ? {
        githubRepo: getActiveGitHubCloudConfig().repo,
        githubBranch: getActiveGitHubCloudConfig().branch,
        githubToken: getActiveGitHubCloudConfig().token
      } : {}),
      issuedAt: new Date().toISOString()
    };
  }

  window.downloadCurrentUserPrivateKey = async function() {
    if (!currentUser) return setMsg('⚠️ Entre na sua conta primeiro.');
    await ensureUserKeyPair(currentUser);
    const list = getUsersList();
    const idx = list.findIndex(u => u.uid === currentUser.uid);
    if (idx >= 0) { list[idx] = currentUser; saveUsersList(list); }
    try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(currentUser)); } catch (e) {}
    const passObj = buildPrivatePassfileObject(currentUser);
    const baseName = sanitizeHandleToSlug(currentUser.handle);
    const blob = new Blob([JSON.stringify(passObj, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${baseName}_CHAVE_PRIVADA.json`;
    a.click();
    setMsg(`🗝️ Chave Privada (${baseName}_CHAVE_PRIVADA.json) baixada! Guarde somente com você.`);
  };

  window.loginWithPrivatePassfile = async function(rawText) {
    let pf;
    try { pf = JSON.parse(rawText); } catch (e) {
      return setMsg('❌ Arquivo JSON inválido.');
    }
    if (!pf || pf.schema !== 'hb_chave_privada_passfile_v1' || !pf.privateToken || !pf.handle) {
      return setMsg('⚠️ Este arquivo não é uma Chave Privada válida (hb_chave_privada_passfile_v1).');
    }
    const computedHash = await sha256Hex(String(pf.privateToken).trim());
    loadStored10Index();
    const cleanHandle = pf.handle.startsWith('@') ? pf.handle : ('@' + pf.handle);
    const fname = sanitizeHandleToFileName(cleanHandle);
    const remoteSlot = (privileged10Index.accounts || []).find(a =>
      a.file === fname || a.uid === pf.uid || String(a.handle || '').toLowerCase() === cleanHandle.toLowerCase()
    );
    if (remoteSlot && remoteSlot.publicKeyHash && remoteSlot.publicKeyHash !== computedHash) {
      return setMsg('🔒 Chave Privada rejeitada: o hash não corresponde à Chave Pública registrada para ' + cleanHandle + '!');
    }

    const list = getUsersList();
    let acc = list.find(u => u.uid === pf.uid || String(u.handle || '').toLowerCase() === cleanHandle.toLowerCase());
    if (!acc) {
      acc = {
        uid: pf.uid || ('usr_' + Date.now().toString(36)),
        handle: cleanHandle,
        email: pf.email || '',
        bio: pf.bio || '',
        avatarUrl: pf.avatarUrl || '',
        driveFolder: pf.driveFolder || '',
        role: pf.role || (/^@?brute_man$/i.test(cleanHandle) ? 'admin' : 'creator'),
        isPrivateAccount: true,
        privateToken: String(pf.privateToken).trim(),
        publicKeyHash: computedHash,
        createdAt: pf.issuedAt || new Date().toISOString()
      };
      list.unshift(acc);
    } else {
      acc.privateToken = String(pf.privateToken).trim();
      acc.publicKeyHash = computedHash;
      if (pf.email) acc.email = pf.email;
      if (pf.bio) acc.bio = pf.bio;
      if (pf.avatarUrl) acc.avatarUrl = pf.avatarUrl;
      if (pf.driveFolder) acc.driveFolder = pf.driveFolder;
    }
    if (pf.githubToken) {
      acc.githubRepo = pf.githubRepo || DEFAULT_GH_REPO;
      acc.githubBranch = pf.githubBranch || DEFAULT_GH_BRANCH;
      acc.githubToken = String(pf.githubToken).trim();
      saveStoredCloudConfig({ repo: acc.githubRepo, branch: acc.githubBranch, token: acc.githubToken });
    }
    saveUsersList(list);
    currentUser = acc;
    loadPrivateVaultForCurrentUser();
    setMsg(`🔄 Sincronizando perfil e postagens de ${currentUser.handle} com o GitHub...`);
    await pullUserAccountFromGithub(currentUser);
    saveUsersList(getUsersList().map(u => u.uid === currentUser.uid ? currentUser : u));
    registerOrUpdateUserIn10Index(currentUser, publicPosts.filter(p => p.authorId === currentUser.uid).length);
    try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(currentUser)); } catch (e) {}
    updateUserBadgeUI();
    window.closeUserAuthModal();
    window.goToMyProfileFeed();
    setMsg(`🗝️ Conta ${currentUser.handle} desbloqueada e sincronizada com a pasta studiodata/contas/${sanitizeHandleToSlug(currentUser.handle)}/!`);
  };

  window.openUserAuthModal = function(fromPendingPost = false) {
    if (!fromPendingPost) pendingPostObject = null;
    if (el('usrPendingPostNotice')) {
      el('usrPendingPostNotice').style.display = pendingPostObject ? 'block' : 'none';
    }
    el('usrHandleIn').value = currentUser ? currentUser.handle : '';
    el('usrEmailIn').value = currentUser ? (currentUser.email || '') : '';
    el('usrBioIn').value = currentUser ? (currentUser.bio || '') : '';
    el('usrPinIn').value = '';
    el('usrDriveIn').value = currentUser ? (currentUser.driveFolder || '') : '';
    draftAvatarDataUrl = currentUser ? (currentUser.avatarUrl || '') : '';
    if (el('usrAvatarUrlIn')) el('usrAvatarUrlIn').value = (draftAvatarDataUrl && !draftAvatarDataUrl.startsWith('data:')) ? draftAvatarDataUrl : '';
    renderAvatarPreviewBox(draftAvatarDataUrl, el('usrHandleIn').value);
    updateCloudConfigModalUI();
    const kBtn = el('btnExportMyPrivateKey');
    const kTxt = el('usrKeyStatusText');
    if (kBtn) kBtn.style.display = currentUser ? 'inline-block' : 'none';
    const delAccBtn = el('btnDeleteOwnAccountModal');
    if (delAccBtn) delAccBtn.style.display = currentUser ? 'inline-block' : 'none';
    if (kTxt) {
      kTxt.innerHTML = currentUser
        ? `Conta ativa: <b>${currentUser.handle}</b> · Hash Público: <code>${(currentUser.publicKeyHash || 'pendente').slice(0, 14)}…</code>`
        : 'Carregue seu arquivo <b>&lt;usuario&gt;_CHAVE_PRIVADA.json</b> para destravar sua conta em qualquer aparelho.';
    }
    el('pfUserModalBg').classList.add('open');
  };

  if (el('usrPassfileIn')) {
    el('usrPassfileIn').onchange = async ev => {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (!f) return;
      await window.loginWithPrivatePassfile(await f.text());
    };
  }

  if (el('usrAvatarFileIn')) {
    el('usrAvatarFileIn').onchange = async ev => {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (!f) return;
      setMsg('🖼️ Processando foto de avatar (160×160)...');
      const dataUrl = await compressAvatarFile(f);
      if (!dataUrl) {
        return setMsg('⚠️ Não foi possível processar esta imagem. Tente JPG, PNG ou WebP.');
      }
      draftAvatarDataUrl = dataUrl;
      renderAvatarPreviewBox(draftAvatarDataUrl, el('usrHandleIn') ? el('usrHandleIn').value : 'HB');
      if (currentUser) {
        currentUser.avatarUrl = draftAvatarDataUrl;
        currentUser.updatedAt = new Date().toISOString();
        const uList = getUsersList();
        const uIdx = uList.findIndex(u => u.uid === currentUser.uid);
        if (uIdx >= 0) { uList[uIdx] = currentUser; saveUsersList(uList); }
        registerOrUpdateUserIn10Index(currentUser, publicPosts.filter(p => p.authorId === currentUser.uid).length);
        try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(currentUser)); } catch (e) {}
        updateUserBadgeUI();
        markAccountStatusDirty(true);
        setMsg('✅ Avatar atualizado! Clique em "Entrar / Salvar Perfil" ou "⚡ Salvar Status (.json)" para exportar.');
      } else {
        setMsg('📷 Avatar carregado! Preencha seu @arroba, e-mail e PIN abaixo e clique em "Entrar / Salvar Perfil".');
      }
    };
  }

  window.closeUserAuthModal = function() {
    el('pfUserModalBg').classList.remove('open');
  };

  window.submitUserAuth = async function() {
    if (Date.now() < loginLockUntil) {
      const secs = Math.ceil((loginLockUntil - Date.now()) / 1000);
      return setMsg(`⏳ Aguarde ${secs}s antes de tentar novamente.`);
    }
    let handle = (el('usrHandleIn').value || '').trim();
    if (!handle) return setMsg('⚠️ Digite seu nome de usuário (@arroba).');
    if (!handle.startsWith('@')) handle = '@' + handle;
    const pin = (el('usrPinIn').value || '').trim();
    const keepLogged = el('usrKeepLoggedIn') ? !!el('usrKeepLoggedIn').checked : true;
    const list = getUsersList();
    let existing = list.find(u => u.handle.toLowerCase() === handle.toLowerCase());

    if (existing) {
      const isAlreadySameUser = currentUser && currentUser.uid === existing.uid;
      if (!isAlreadySameUser) {
        const validPin = await verifyAccountPin(existing, pin);
        if (!validPin) {
          loginFailAttempts++;
          if (loginFailAttempts >= 4) {
            loginLockUntil = Date.now() + 20000;
            loginFailAttempts = 0;
          }
          return setMsg('🔒 Acesso bloqueado: senha/PIN incorreto para ' + existing.handle + '.');
        }
      }
      loginFailAttempts = 0;
      const typedEmail = (el('usrEmailIn').value || '').trim().toLowerCase();
      if (typedEmail) {
        if (!isValidRealEmail(typedEmail)) return setMsg('⚠️ E-mail inválido.');
        existing.email = typedEmail;
      }
      const typedBio = (el('usrBioIn').value || '').trim().slice(0, 140);
      if (typedBio || isAlreadySameUser) existing.bio = typedBio;
      const typedAvUrl = (el('usrAvatarUrlIn') ? el('usrAvatarUrlIn').value : '').trim();
      if (typedAvUrl) draftAvatarDataUrl = typedAvUrl;
      if (draftAvatarDataUrl || isAlreadySameUser) existing.avatarUrl = draftAvatarDataUrl;
      if (pin) {
        existing.pinHash = await sha256Hex(pin);
        delete existing.pin;
      }
      const typedDrive = (el('usrDriveIn').value || '').trim();
      if (typedDrive) existing.driveFolder = typedDrive;
      existing.updatedAt = new Date().toISOString();
      saveUsersList(list);
      currentUser = existing;
    } else {
      const email = (el('usrEmailIn').value || '').trim().toLowerCase();
      if (!email || !isValidRealEmail(email)) {
        return setMsg('⚠️ Informe um e-mail verdadeiro válido para criar sua conta.');
      }
      if (!pin || pin.length < 4) {
        return setMsg('⚠️ Defina uma senha/PIN de pelo menos 4 caracteres para proteger sua conta.');
      }
      const bio = (el('usrBioIn').value || '').trim().slice(0, 140);
      const driveFolder = (el('usrDriveIn').value || '').trim();
      loadStored10Index();
      const isBrute = /^@?brute_man$/i.test(handle);
      const occupied = (privileged10Index.accounts || []).length;
      if (!isBrute && occupied >= MAX_PRIVILEGED_SLOTS) {
        alert('🔒 OS 10 PRIVILEGIADOS COMPLETO!\n\nTodas as 10 vagas iniciais já foram preenchidas.');
        return setMsg('🔒 Limite de 10 contas privilegiadas atingido.');
      }
      const pinHash = await sha256Hex(pin);
      currentUser = {
        uid: isBrute ? BRUTO_MASTER_UID : ('usr_' + Date.now().toString(36)),
        handle,
        email,
        bio,
        avatarUrl: ((el('usrAvatarUrlIn') ? el('usrAvatarUrlIn').value : '').trim() || draftAvatarDataUrl),
        pinHash,
        driveFolder,
        role: isBrute ? 'admin' : 'creator',
        isPrivateAccount: true,
        createdAt: new Date().toISOString()
      };
      const slotRes = registerOrUpdateUserIn10Index(currentUser, 0);
      if (!slotRes.ok) {
        return setMsg('🔒 Limite de 10 contas privilegiadas atingido.');
      }
      list.unshift(currentUser);
      saveUsersList(list);
    }

    registerOrUpdateUserIn10Index(currentUser, publicPosts.filter(p => p.authorId === currentUser.uid).length);
    loadPrivateVaultForCurrentUser();
    [privateVaultItems, publicPosts].forEach(arr => {
      arr.forEach(it => {
        if (it.authorId === currentUser.uid) {
          it.authorHandle = currentUser.handle;
          it.authorAvatar = currentUser.avatarUrl || '';
          it.authorEmail = currentUser.email || '';
          it.authorBio = currentUser.bio || '';
        }
      });
    });
    savePrivateVaultForCurrentUser();
    savePublicFeedLocal();
    persistActiveSession(currentUser, keepLogged);
    updateUserBadgeUI();
    window.closeUserAuthModal();

    if (pendingPostObject) {
      const pObj = pendingPostObject;
      pendingPostObject = null;
      finalizeAndCommitPost(pObj);
      return;
    }
    const privTab = document.querySelector('#pfScopeTabs button[data-scope="PRIVATE_STUDIO"]');
    window.setPortalScope('PRIVATE_STUDIO', privTab);
    hydrateLocalBlobsForGrid();
    setMsg(`✅ Sessão de ${currentUser.handle} ativada (${keepLogged ? 'conectado' : 'apenas nesta aba'})!`);
  };

  function isOwnPrivilegedAccount(acc) {
    if (!currentUser || !acc) return false;
    if (acc.uid && currentUser.uid && acc.uid === currentUser.uid) return true;
    const h1 = String(acc.handle || '').trim().toLowerCase().replace(/^@/, '');
    const h2 = String(currentUser.handle || '').trim().toLowerCase().replace(/^@/, '');
    return !!(h1 && h2 && h1 === h2);
  }

  window.deleteOwnPrivilegedAccount = function(targetUid) {
    if (!currentUser) {
      return setMsg('⚠️ Entre na sua conta primeiro para poder excluí-la.');
    }
    const uidToDelete = targetUid || currentUser.uid;
    if (uidToDelete !== currentUser.uid) {
      return setMsg('🔒 Bloqueado: você só pode excluir a sua própria conta autenticada.');
    }
    const handle = currentUser.handle;
    const fname = sanitizeHandleToFileName(handle);
    const ok = confirm(
      `⚠️ EXCLUIR CONTA PERMANENTEMENTE?\n\n` +
      `Conta: ${handle} (${fname})\n\n` +
      `Isso vai:\n` +
      `• Remover sua vaga de Os 10 Privilegiados (liberando o slot);\n` +
      `• Apagar seu cofre privativo, posts locais e chave deste navegador;\n` +
      `• Baixar o _indice_10_contas.json e feed_global.json atualizados sem a sua conta (para sincronizar no GitHub se ela já estava publicada).\n\n` +
      `Deseja confirmar a exclusão de ${handle}?`
    );
    if (!ok) return;

    // 1. Remove from local users DB
    const nextUsers = getUsersList().filter(u =>
      u.uid !== uidToDelete && String(u.handle || '').toLowerCase() !== handle.toLowerCase()
    );
    saveUsersList(nextUsers);

    // 2. Remove private vault & cached account status
    try {
      localStorage.removeItem(getVaultKeyForUser(uidToDelete));
      localStorage.removeItem('hb_account_status_' + fname);
    } catch (e) {}

    // 3. Remove public posts authored by this user from local feeds
    publicPosts = publicPosts.filter(p =>
      p.authorId !== uidToDelete && String(p.authorHandle || '').toLowerCase() !== handle.toLowerCase()
    );
    remote10AccountsPosts = remote10AccountsPosts.filter(p =>
      p.authorId !== uidToDelete && String(p.authorHandle || '').toLowerCase() !== handle.toLowerCase()
    );
    savePublicFeedLocal();

    // 4. Remove from _indice_10_contas.json and renumber slots cleanly
    loadStored10Index();
    const remainingAccs = (privileged10Index.accounts || [])
      .filter(a => a.uid !== uidToDelete && a.file !== fname && String(a.handle || '').toLowerCase() !== handle.toLowerCase())
      .map((a, idx) => ({ ...a, slot: idx + 1 }));

    privileged10Index = {
      schema: 'hb_10_privilegiados_index_v1',
      maxSlots: MAX_PRIVILEGED_SLOTS,
      updatedAt: new Date().toISOString(),
      accounts: remainingAccs
    };
    saveStored10Index();

    // 5. Export updated _indice_10_contas.json & feed_global.json so GitHub stays in sync if needed
    try {
      const idxBlob = new Blob([JSON.stringify(privileged10Index, null, 2)], { type: 'application/json' });
      const aIdx = document.createElement('a');
      aIdx.href = URL.createObjectURL(idxBlob);
      aIdx.download = '_indice_10_contas.json';
      aIdx.click();

      const globalSnapshot = {
        schema: 'hb_feed_global_consolidado_v1',
        generatedAt: new Date().toISOString(),
        totalAccounts: remainingAccs.length,
        totalPosts: remote10AccountsPosts.length,
        posts: remote10AccountsPosts
      };
      setTimeout(() => {
        const gBlob = new Blob([JSON.stringify(globalSnapshot, null, 2)], { type: 'application/json' });
        const aGlob = document.createElement('a');
        aGlob.href = URL.createObjectURL(gBlob);
        aGlob.download = 'feed_global.json';
        aGlob.click();
      }, 300);
    } catch (e) {}

    // 6. Log out cleanly to @Visitante
    currentUser = null;
    privateVaultItems = [];
    accountStatusDirty = false;
    persistActiveSession(null);
    updateUserBadgeUI();
    window.closeUserAuthModal();
    if (typeof window.closePrivileged10Modal === 'function') window.closePrivileged10Modal();
    const pubTab = document.querySelector('#pfScopeTabs button[data-scope="PUBLIC"]');
    window.setPortalScope('PUBLIC', pubTab);
    window.renderPortalGrid();
    setMsg(`🗑️ Conta ${handle} excluída e vaga liberada (${remainingAccs.length}/${MAX_PRIVILEGED_SLOTS} ocupadas)!`);
  };

  window.quickSwitchLabAccount = function(which) {
    ensureBrutoMasterAccountRegistered();
    ensureGeminiArchitectRegistered();
    const list = getUsersList();
    const targetAcc = which === 'GEMINI'
      ? list.find(u => u.uid === GEMINI_ARCHITECT_UID || /^@?gemini_hb$/i.test(u.handle || ''))
      : list.find(u => u.uid === BRUTO_MASTER_UID || /^@?brute_man$/i.test(u.handle || ''));
    if (!targetAcc) return;
    const sharedCloud = loadStoredCloudConfig();
    if (sharedCloud.token && !targetAcc.githubToken) {
      targetAcc.githubRepo = sharedCloud.repo;
      targetAcc.githubBranch = sharedCloud.branch;
      targetAcc.githubToken = sharedCloud.token;
    }
    currentUser = targetAcc;
    loadPrivateVaultForCurrentUser();
    persistActiveSession(currentUser, true);
    updateUserBadgeUI();
    window.renderPortalGrid();
    hydrateLocalBlobsForGrid();
    setMsg(`⚡ Conta ativa alternada para ${currentUser.handle} (Cofre e Publicação 1-Clique liberados)!`);
  };

  window.logoutUserProfile = function() {
    currentUser = null;
    privateVaultItems = [];
    accountStatusDirty = false;
    persistActiveSession(null);
    updateUserBadgeUI();
    window.closeUserAuthModal();
    const pubTab = document.querySelector('#pfScopeTabs button[data-scope="PUBLIC"]');
    window.setPortalScope('PUBLIC', pubTab);
    setMsg('🔓 Saiu da conta privativa. Exibindo apenas o Feed Público.');
  };


  /* ===== v5.2.6 MOTOR DE UNIFICAÇÃO BIDIRECIONAL (LOCAL <-> NUVEM) ===== */
  const DELETED_POSTS_KEY = 'hb_deleted_post_ids_v1';
  function getDeletedPostIdsSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(DELETED_POSTS_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) { return new Set(); }
  }
  function markPostIdDeleted(postId) {
    if (!postId) return;
    const s = getDeletedPostIdsSet();
    s.add(String(postId));
    try { localStorage.setItem(DELETED_POSTS_KEY, JSON.stringify(Array.from(s).slice(-300))); } catch (e) {}
  }
  function unmarkPostIdDeleted(postId) {
    if (!postId) return;
    const s = getDeletedPostIdsSet();
    if (s.delete(String(postId))) {
      try { localStorage.setItem(DELETED_POSTS_KEY, JSON.stringify(Array.from(s))); } catch (e) {}
    }
  }

  function mergePostRecords(localPost, remotePost) {
    if (!localPost) return JSON.parse(JSON.stringify(remotePost));
    if (!remotePost) return JSON.parse(JSON.stringify(localPost));

    // Une todas as mídias de ambos os registros sem duplicar URLs e sem perder itens
    const mediaMap = new Map();
    const ingestMediaList = (postObj) => {
      if (!postObj) return;
      const list = Array.isArray(postObj.medias) && postObj.medias.length
        ? postObj.medias
        : (postObj.mediaUrl ? [{ id: 'm_' + (postObj.id || '0'), url: postObj.mediaUrl, kind: 'primary', label: postObj.title || 'Mídia' }] : []);
      list.forEach((m, idx) => {
        if (!m || !m.url) return;
        const u = String(m.url).trim();
        if (!u) return;
        if (!mediaMap.has(u)) {
          mediaMap.set(u, {
            id: m.id || ('m_' + idx + '_' + Math.random().toString(36).slice(2, 5)),
            url: u,
            kind: m.kind || 'primary',
            label: m.label || postObj.title || 'Mídia',
            ...(m.blocked ? { blocked: true } : {}),
            ...(m.isLocal ? { isLocal: true } : {})
          });
        } else if (m.blocked === false) {
          const prev = mediaMap.get(u);
          delete prev.blocked;
          mediaMap.set(u, prev);
        }
      });
    };
    ingestMediaList(remotePost);
    ingestMediaList(localPost);

    const unifiedMedias = Array.from(mediaMap.values());
    const onlineMedias = unifiedMedias.filter(m => m.url && !m.url.startsWith('local://'));
    const localMedias = unifiedMedias.filter(m => m.url && m.url.startsWith('local://'));

    const pickPrimary = () => {
      const rMain = String(remotePost.mediaUrl || remotePost.primaryUrl || '').trim();
      const lMain = String(localPost.mediaUrl || localPost.primaryUrl || '').trim();
      if (lMain && !lMain.startsWith('local://')) return lMain;
      if (rMain && !rMain.startsWith('local://')) return rMain;
      if (onlineMedias[0]) return onlineMedias[0].url;
      return lMain || rMain || '';
    };
    const primaryUrl = pickPrimary();

    // Preserva capa personalizada capturada/enviada em qualquer um dos lados
    const lCov = String(localPost.coverUrl || '').trim();
    const rCov = String(remotePost.coverUrl || '').trim();
    const lMainRaw = String(localPost.mediaUrl || '').trim();
    const rMainRaw = String(remotePost.mediaUrl || '').trim();
    let unifiedCover = '';
    if (lCov && lCov !== lMainRaw) unifiedCover = lCov;
    else if (rCov && rCov !== rMainRaw) unifiedCover = rCov;
    else unifiedCover = lCov || rCov || primaryUrl;

    const sbCheck = resolveSmartBoxUrl(primaryUrl);
    const resolvedBlocked = (localPost.siteBlocked === false || remotePost.siteBlocked === false)
      ? false
      : !!(sbCheck.blocked && (localPost.siteBlocked || remotePost.siteBlocked));

    const isNewerDocSeed = !!(localPost.docMarkdown && remotePost.docMarkdown && localPost.docMarkdown.length > remotePost.docMarkdown.length);
    return {
      ...remotePost,
      ...localPost,
      id: localPost.id || remotePost.id,
      title: (isNewerDocSeed || (localPost.title && localPost.title.length >= (remotePost.title || '').length)) ? localPost.title : (remotePost.title || localPost.title),
      date: localPost.date || remotePost.date || '',
      category: localPost.category || remotePost.category || 'Cenas',
      model: localPost.model || remotePost.model || 'Flow',
      mediaUrl: primaryUrl,
      coverUrl: unifiedCover,
      medias: unifiedMedias,
      flowUrl: localPost.flowUrl || remotePost.flowUrl || '',
      prompt: (localPost.prompt && localPost.prompt.length >= (remotePost.prompt || '').length) ? localPost.prompt : (remotePost.prompt || localPost.prompt || ''),
      siteBlocked: resolvedBlocked,
      visibility: (localPost.visibility === 'public' || remotePost.visibility === 'public') ? 'public' : 'private',
      isLocalOnly: onlineMedias.length === 0 && localMedias.length > 0,
      hasPendingLocalUpload: localMedias.length > 0,
      ...(localPost.studioState || remotePost.studioState ? { studioState: localPost.studioState || remotePost.studioState } : {}),
      ...(localPost.docMarkdown || remotePost.docMarkdown ? { docMarkdown: localPost.docMarkdown || remotePost.docMarkdown, docFileName: localPost.docFileName || remotePost.docFileName || 'HUB_VERSOES.md' } : {}),
      authorId: remotePost.authorId || localPost.authorId,
      authorHandle: remotePost.authorHandle || localPost.authorHandle,
      authorAvatar: remotePost.authorAvatar || localPost.authorAvatar || '',
      authorEmail: remotePost.authorEmail || localPost.authorEmail || '',
      authorBio: remotePost.authorBio || localPost.authorBio || ''
    };
  }

  async function fetchContasJsonUnified(relPath) {
    const cfg = getActiveGitHubCloudConfig();
    const repo = cfg.repo || DEFAULT_GH_REPO;
    const branch = cfg.branch || DEFAULT_GH_BRANCH;
    const candidates = [
      `../../studiodata/contas/${relPath}?t=${Date.now()}`,
      `https://raw.githubusercontent.com/${repo}/${encodeURIComponent(branch)}/studiodata/contas/${relPath}?t=${Date.now()}`
    ];
    for (const u of candidates) {
      try {
        const r = await fetch(u, { cache: 'no-store' });
        if (r.ok) return await r.json();
      } catch (e) {}
    }
    return null;
  }

  window.unifyLocalAndCloudNow = async function() {
    setMsg('🔄 Unificando registros Local ↔ Nuvem...');
    await window.syncAll10AccountsStatus(false);
    if (!currentUser) {
      currentUser = ensureBrutoMasterAccountRegistered();
      loadPrivateVaultForCurrentUser();
      updateUserBadgeUI();
    }
    if (hasCloudSyncConfigured()) {
      await window.triggerSaveUserStatusSnapshot(false);
    } else {
      window.rebuildMediaCatalogFromAllSources(true);
      window.renderPortalGrid();
      window.openQuickCloudModal(true);
    }
  };

  async function initPortalData() {
    loadCurrentUser();
    let loadedPub = [];
    try {
      const local = localStorage.getItem(PUBLIC_FEED_STORAGE_KEY);
      if (local) {
        const arr = JSON.parse(local);
        if (Array.isArray(arr)) loadedPub = arr;
      }
    } catch (e) {}
    if (!loadedPub.length) {
      try {
        const r = await fetch('../../studiodata/portal_flow_bruto.json?v=' + Date.now(), { cache: 'no-store' });
        if (r.ok) {
          const arr = await r.json();
          if (Array.isArray(arr) && arr.length) {
            // Carrega apenas itens explicitamente marcados como públicos (nunca os 11 projetos privados)
            loadedPub = arr.filter(x => x && x.visibility === 'public');
          }
        }
      } catch (e) {}
    }
    publicPosts = loadedPub.map(it => ({
      ...it,
      visibility: 'public',
      medias: Array.isArray(it.medias) && it.medias.length
        ? it.medias
        : (it.mediaUrl ? [{ id: 'm_' + it.id, url: it.mediaUrl, kind: 'primary', label: it.title }] : [])
    }));
    [GEMINI_SECOND_POST_SEED, GEMINI_HUB_POST_SEED].forEach(seedItem => {
      const gIdx = publicPosts.findIndex(p => p.id === seedItem.id);
      if (gIdx >= 0) {
        publicPosts[gIdx] = JSON.parse(JSON.stringify(seedItem));
      } else {
        publicPosts.unshift(JSON.parse(JSON.stringify(seedItem)));
      }
    });
    window.renderPortalGrid();
    hydrateLocalBlobsForGrid();
  }

  let isCloudSyncInFlight = false;

  window.triggerSaveUserStatusSnapshot = async function(isAutoTrigger = false) {
    if (isCloudSyncInFlight) {
      return;
    }
    if (!currentUser) {
      if (isAutoTrigger) return;
      window.openUserAuthModal();
      return setMsg('⚠️ Entre ou crie sua conta entre os 10 Privilegiados primeiro.');
    }
    isCloudSyncInFlight = true;
    clearTimeout(autoSyncTimerId);

    const stBtn = el('pfBtnSaveStatus');
    if (stBtn) { stBtn.disabled = true; stBtn.textContent = '⏳ Sincronizando...'; }

    try {
      const hadToken = !!currentUser.privateToken;
      const keyPair = await ensureUserKeyPair(currentUser);
      const uList = getUsersList();
      const uIdx = uList.findIndex(u => u.uid === currentUser.uid);
      if (uIdx >= 0) { uList[uIdx] = currentUser; saveUsersList(uList); }
      try { localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(currentUser)); } catch (e) {}

      const fname = sanitizeHandleToFileName(currentUser.handle);
      const isOwnPublicItem = it => (
        it &&
        it.visibility === 'public' &&
        it.authorId === currentUser.uid &&
        !(currentUser.uid !== GEMINI_ARCHITECT_UID && (it.id === GEMINI_HUB_POST_SEED.id || it.id === GEMINI_SECOND_POST_SEED.id))
      );
      const myPublicItems = [
        ...privateVaultItems.filter(isOwnPublicItem),
        ...publicPosts.filter(isOwnPublicItem)
      ];
      const seenIds = new Set();
      const cleanPublicPosts = [];
      let skippedLocalOfflineCount = 0;

      for (const it of myPublicItems) {
        if (seenIds.has(it.id)) continue;
        const onlineLinks = (it.medias || []).filter(m => m.url && !m.url.startsWith('local://')).map(m => m.url);
        const primary = (it.mediaUrl && !it.mediaUrl.startsWith('local://')) ? it.mediaUrl : (onlineLinks[0] || '');
        if (!primary) {
          if ((it.mediaUrl || '').startsWith('local://') || (it.medias || []).some(m => (m.url || '').startsWith('local://'))) {
            skippedLocalOfflineCount++;
            it.syncWarning = '⚠️ Mídia local aguardando upload automático (conecte Token GitHub ou use Drive).';
          }
          continue;
        }
        seenIds.add(it.id);
        const cleanMediasArr = (it.medias || [])
          .filter(m => m && m.url && !String(m.url).startsWith('local://'))
          .map(m => ({
            id: m.id || ('m_' + Math.random().toString(36).slice(2, 6)),
            url: m.url,
            kind: m.kind || 'primary',
            label: m.label || it.title || 'Mídia',
            ...(m.blocked ? { blocked: true } : {})
          }));
        cleanPublicPosts.push({
          postId: it.id,
          title: it.title,
          category: it.category || 'Cenas',
          model: it.model || 'Flow',
          primaryUrl: primary,
          coverUrl: (it.coverUrl && !String(it.coverUrl).startsWith('local://')) ? it.coverUrl : primary,
          onlineLinks: onlineLinks.length ? onlineLinks : [primary],
          medias: cleanMediasArr.length ? cleanMediasArr : [{ id: 'm_0', url: primary, kind: 'primary', label: it.title || 'Mídia' }],
          ...(it.siteBlocked ? { siteBlocked: true } : {}),
          flowUrl: it.flowUrl || '',
          prompt: it.prompt || '',
          date: it.date || '',
          visibility: 'public'
        });
      }

      registerOrUpdateUserIn10Index(currentUser, cleanPublicPosts.length);
      const slotObj = (privileged10Index.accounts || []).find(a => a.file === fname);

      const statusPayload = {
        schema: 'hb_conta_status_v1',
        slot: slotObj ? slotObj.slot : 1,
        uid: currentUser.uid,
        handle: currentUser.handle,
        email: currentUser.email || '',
        bio: currentUser.bio || '',
        avatarUrl: (currentUser.avatarUrl && !String(currentUser.avatarUrl).startsWith('data:')) ? currentUser.avatarUrl : '',
        driveFolder: currentUser.driveFolder || '',
        publicKeyHash: keyPair.publicKeyHash,
        updatedAt: new Date().toISOString(),
        publicPosts: cleanPublicPosts
      };

      lastGeneratedStatusPayload = statusPayload;
      lastGeneratedStatusFilename = fname;

      try {
        localStorage.setItem('hb_account_status_' + fname, JSON.stringify(statusPayload));
        window.dispatchEvent(new CustomEvent('hb:account-status-saved', { detail: statusPayload }));
      } catch (e) {}

      if (hasCloudSyncConfigured()) {
        showSyncAnimOverlay('SINCRONIZANDO NOS BASTIDORES', `Coletando pendências de ${currentUser.handle} e preparando envio...`);
        try {
          const res = await window.publishPayloadToGithubCloud(statusPayload);
          // Zera pendências sem rearmar o timer de 5s
          accountStatusDirty = false;
          pendingSyncChangesCount = 0;
          try { if (typeof BroadcastChannel !== 'undefined') { const bc = new BroadcastChannel('hb_brute_cast'); bc.postMessage({ type: 'HB_ACCOUNT_STATUS_SAVED', handle: currentUser.handle, publicPostsCount: res.postsCount }); bc.close(); } } catch (e) {}
          finishSyncAnimOverlay(
            true,
            'SINCRONIZADO NO AR!',
            `Conta ${currentUser.handle} atualizada na Rede Social e na BRUTE_MAN TV™ sem sair do Estúdio.`,
            `<div>📦 ${res.postsCount} post(s) da conta · 🌐 ${res.totalGlobal} post(s) no Feed Global</div><div>🗄️ Espaço do Banco: ${(res.repoUsedMB || lastKnownRepoUsedMB).toFixed(1)} MB / ${MAX_GITHUB_REPO_MB} MB</div>`
          );
          setMsg(`✅ Publicado na Nuvem (${res.accFilename})! Feed Público e BRUTE_MAN TV atualizados (${res.totalGlobal} post(s) no ar).`);
          return;
        } catch (err) {
          // Mantém pendências ativas para nova tentativa sem loop automático
          accountStatusDirty = true;
          finishSyncAnimOverlay(
            false,
            'AVISO NA SINCRONIZAÇÃO',
            (err && err.message ? err.message : 'Falha de rede — dados mantidos com segurança no seu navegador.')
          );
          setMsg(`⚠️ Falha na nuvem (${err && err.message ? err.message : 'erro'}). Nenhuma descarga automática disparada.`);
          return;
        }
      }

      // Abre conexão rápida 1-passo para já subir direto na nuvem sem precisar baixar .json manual
      setMsg(`🔑 Conecte seu Token GitHub para enviar "${fname}" direto para os repositórios.`);
      if (!isAutoTrigger) {
        window.openQuickCloudModal(true);
      }
    } finally {
      isCloudSyncInFlight = false;
      if (stBtn) {
        stBtn.disabled = false;
        const fname = currentUser ? sanitizeHandleToFileName(currentUser.handle) : 'usuario_user.json';
        if (hasCloudSyncConfigured()) {
          stBtn.style.borderColor = accountStatusDirty ? '#ff9d3b' : '#22c55e';
          stBtn.style.color = accountStatusDirty ? '#ff9d3b' : '#22c55e';
          stBtn.style.background = accountStatusDirty ? 'rgba(255,157,59,.18)' : 'rgba(34,197,94,.14)';
          stBtn.textContent = accountStatusDirty
            ? `🚀 Publicar Tudo (${Math.max(1, pendingSyncChangesCount)})`
            : '🚀 Nuvem Em Dia (1-Clique)';
        } else {
          stBtn.style.borderColor = accountStatusDirty ? '#ff9d3b' : '#00f0ff';
          stBtn.style.color = accountStatusDirty ? '#ff9d3b' : '#00f0ff';
          stBtn.textContent = accountStatusDirty
            ? `🚀 Conectar & Publicar (${Math.max(1, pendingSyncChangesCount)})`
            : `🚀 Publicar Tudo na Nuvem`;
        }
      }
    }
  };

  window.closeStatusSnapModal = function() {
    if (el('pfStatusSnapModalBg')) el('pfStatusSnapModalBg').classList.remove('open');
  };

  window.downloadLastStatusJsonFile = function() {
    if (!lastGeneratedStatusPayload) return;
    const blob = new Blob([JSON.stringify(lastGeneratedStatusPayload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = String(lastGeneratedStatusFilename || 'usuario_user.json').split('/').pop();
    a.click();
  };

  window.copyLastStatusJsonText = async function() {
    if (!lastGeneratedStatusPayload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(lastGeneratedStatusPayload, null, 2));
      setMsg(`📋 JSON de "${lastGeneratedStatusFilename}" copiado!`);
    } catch (e) {}
  };

  window.copyUpdatedIndexJsonText = async function() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(privileged10Index, null, 2));
      setMsg('📋 _indice_10_contas.json copiado!');
    } catch (e) {}
  };

  window.downloadUpdated10IndexJson = function() {
    const blob = new Blob([JSON.stringify(privileged10Index, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '_indice_10_contas.json';
    a.click();
    setMsg('📥 _indice_10_contas.json baixado!');
  };

  window.syncAll10AccountsStatus = async function(manualToast = false) {
    loadStored10Index();
    try {
      const remoteIdx = await fetchContasJsonUnified('_indice_10_contas.json');
      if (remoteIdx) {
        if (remoteIdx && Array.isArray(remoteIdx.accounts)) {
          const merged = [...remoteIdx.accounts];
          (privileged10Index.accounts || []).forEach(locAcc => {
            if (!merged.some(m => m.file === locAcc.file || m.uid === locAcc.uid)) {
              if (merged.length < MAX_PRIVILEGED_SLOTS) {
                merged.push({ ...locAcc, slot: merged.length + 1 });
              }
            }
          });
          privileged10Index = {
            schema: 'hb_10_privilegiados_index_v1',
            maxSlots: MAX_PRIVILEGED_SLOTS,
            updatedAt: remoteIdx.updatedAt || new Date().toISOString(),
            accounts: merged.slice(0, MAX_PRIVILEGED_SLOTS)
          };
          saveStored10Index();
        }
      }
    } catch (e) {}

    const accList = privileged10Index.accounts || [];
    const results = await Promise.allSettled(
      accList.map(async acc => {
        const slug = sanitizeHandleToSlug(acc.folder || acc.handle);
        const candidates = [
          acc.file,
          `${slug}/${slug}_user.json`,
          `${slug}/perfil.json`,
          `${slug}.json`
        ].filter((v, idx, arr) => v && arr.indexOf(v) === idx);
        for (const relPath of candidates) {
          const jData = await fetchContasJsonUnified(relPath);
          if (jData) return jData;
        }
        return null;
      })
    );

    const fetchedPosts = [];
    results.forEach((res, idx) => {
      const data = res.status === 'fulfilled' ? res.value : null;
      if (!data) return;
      if (accList[idx]) {
        accList[idx].handle = data.handle || accList[idx].handle;
        accList[idx].email = data.email || accList[idx].email;
        accList[idx].bio = data.bio || accList[idx].bio;
        accList[idx].avatarUrl = data.avatarUrl || accList[idx].avatarUrl;
        accList[idx].updatedAt = data.updatedAt || accList[idx].updatedAt;
        accList[idx].publicPostsCount = Array.isArray(data.publicPosts) ? data.publicPosts.length : 0;
      }
      if (Array.isArray(data.publicPosts)) {
        data.publicPosts.forEach(p => {
          if (!p || !p.primaryUrl) return;
          const hydratedMedias = Array.isArray(p.medias) && p.medias.length
            ? p.medias
            : (p.onlineLinks || [p.primaryUrl]).map((u, mi) => ({ id: 'm_' + mi, url: u, kind: 'primary', label: p.title }));
          fetchedPosts.push({
            id: p.postId || ('pf_' + idx + '_' + Math.random().toString(36).slice(2, 6)),
            title: p.title || 'Post',
            date: p.date || '',
            category: p.category || 'Cenas',
            model: p.model || 'Flow',
            mediaUrl: p.primaryUrl,
            coverUrl: p.coverUrl || p.primaryUrl,
            ...(p.siteBlocked ? { siteBlocked: true } : {}),
            medias: hydratedMedias,
            flowUrl: p.flowUrl || '',
            prompt: p.prompt || '',
            ...(p.docMarkdown ? { docMarkdown: p.docMarkdown, docFileName: p.docFileName || 'HUB_VERSOES.md' } : {}),
            authorId: data.uid || accList[idx].uid,
            authorHandle: data.handle || accList[idx].handle,
            authorAvatar: data.avatarUrl || '',
            authorEmail: data.email || '',
            authorBio: data.bio || '',
            visibility: 'public'
          });
        });
      }
    });

    // Fallback rápido: se nenhuma conta individual respondeu (ou para complementar), lê feed_global.json consolidado
    if (!fetchedPosts.length) {
      try {
        const rGlob = await fetch('../../studiodata/contas/feed_global.json?t=' + Date.now(), { cache: 'no-store' });
        if (rGlob.ok) {
          const gData = await rGlob.json();
          if (gData && Array.isArray(gData.posts)) {
            gData.posts.forEach((p, idx) => {
              if (!p || !p.primaryUrl) return;
              const hydratedMedias = Array.isArray(p.medias) && p.medias.length
                ? p.medias
                : (p.onlineLinks || [p.primaryUrl]).map((u, mi) => ({ id: 'm_' + mi, url: u, kind: 'primary', label: p.title }));
              fetchedPosts.push({
                id: p.postId || ('pf_g_' + idx),
                title: p.title || 'Post',
                date: p.date || '',
                category: p.category || 'Cenas',
                model: p.model || 'Flow',
                mediaUrl: p.primaryUrl,
                coverUrl: p.coverUrl || p.primaryUrl,
                ...(p.siteBlocked ? { siteBlocked: true } : {}),
                medias: hydratedMedias,
                flowUrl: p.flowUrl || '',
                prompt: p.prompt || '',
                ...(p.docMarkdown ? { docMarkdown: p.docMarkdown, docFileName: p.docFileName || 'HUB_VERSOES.md' } : {}),
                authorId: p.authorId,
                authorHandle: p.authorHandle,
                authorAvatar: p.authorAvatar || '',
                authorEmail: p.authorEmail || '',
                authorBio: p.authorBio || '',
                visibility: 'public'
              });
            });
          }
        }
      } catch (e) {}
    }

    // Puxa também o catalogo_referencias.json remoto se existir e mescla no localStorage
    try {
      const rCat = await fetch('../../studiodata/contas/catalogo_referencias.json?t=' + Date.now(), { cache: 'no-store' });
      if (rCat.ok) {
        const cData = await rCat.json();
        if (cData && Array.isArray(cData.references)) {
          cData.references.forEach(ref => {
            if (ref && ref.url) {
              window.registerMediaReference(ref.label, ref.url, ref.provider, ref.tags || [], {
                authorHandle: ref.authorHandle,
                postId: ref.postId,
                postTitle: ref.postTitle,
                visibility: ref.visibility
              });
            }
          });
        }
      }
    } catch (e) {}

    // Leitura prioritária do banco consolidado v5.0 (`feed_global.json`) para mão de duas vias em tempo real
    try {
      const gV5 = await fetchContasJsonUnified('feed_global.json');
      if (gV5) {
        if (gV5 && Array.isArray(gV5.accounts) && gV5.accounts.length) {
          privileged10Index.accounts = gV5.accounts.slice(0, MAX_PRIVILEGED_SLOTS);
        }
        if (gV5 && Array.isArray(gV5.posts) && gV5.posts.length) {
          const mapById = new Map(fetchedPosts.map(x => [x.id, x]));
          gV5.posts.forEach((p, idx) => {
            const pid = p.id || p.postId || ('pf_g5_' + idx);
            const pUrl = p.mediaUrl || p.primaryUrl;
            if (!pUrl) return;
            mapById.set(pid, {
              id: pid,
              title: p.title || 'Post',
              date: p.date || '',
              category: p.category || 'Cenas',
              model: p.model || 'Flow',
              mediaUrl: pUrl,
              coverUrl: p.coverUrl || pUrl,
              ...(p.siteBlocked ? { siteBlocked: true } : {}),
              ...(p.studioState ? { studioState: p.studioState } : {}),
              medias: Array.isArray(p.medias) && p.medias.length
                ? p.medias
                : (p.onlineLinks || [pUrl]).map((u, mi) => ({ id: 'm_' + mi, url: u, kind: 'primary', label: p.title })),
              flowUrl: p.flowUrl || '',
              prompt: p.prompt || '',
              ...(p.docMarkdown ? { docMarkdown: p.docMarkdown, docFileName: p.docFileName || 'HUB_VERSOES.md' } : {}),
              authorId: p.authorId,
              authorHandle: p.authorHandle,
              authorAvatar: p.authorAvatar || '',
              authorEmail: p.authorEmail || '',
              authorBio: p.authorBio || '',
              visibility: 'public'
            });
          });
          fetchedPosts.length = 0;
          mapById.forEach(v => fetchedPosts.push(v));
        }
        if (gV5 && Array.isArray(gV5.mediaCatalog)) {
          gV5.mediaCatalog.forEach(ref => {
            if (ref && ref.url) window.registerMediaReference(ref.label, ref.url, ref.provider, ref.tags || []);
          });
        }
      }
    } catch (e) {}

    saveStored10Index();
    refreshGithubRepoStorageMeter();
    remote10AccountsPosts = fetchedPosts;
    // Unificação Bidirecional: incorpora posts remotos no cache local preservando mídias/capas locais e respeitando exclusões
    if (fetchedPosts.length) {
      const deletedSet = getDeletedPostIdsSet();
      const pubMap = new Map(publicPosts.map(x => [x.id, x]));
      fetchedPosts.forEach(fp => {
        if (!fp || !fp.id || deletedSet.has(String(fp.id))) return;
        const unified = mergePostRecords(pubMap.get(fp.id), fp);
        pubMap.set(fp.id, unified);
        if (currentUser && unified.authorId === currentUser.uid) {
          const vIdx = privateVaultItems.findIndex(v => v.id === unified.id);
          if (vIdx >= 0) privateVaultItems[vIdx] = mergePostRecords(privateVaultItems[vIdx], unified);
          else privateVaultItems.unshift(unified);
        }
      });
      publicPosts = Array.from(pubMap.values());
      savePublicFeedLocal();
      if (currentUser) savePrivateVaultForCurrentUser();
    }
    window.rebuildMediaCatalogFromAllSources(true);
    window.renderPortalGrid();
    if (el('pfRefsModalBg') && el('pfRefsModalBg').classList.contains('open')) {
      renderPrivileged10Grid();
    }
    if (manualToast) {
      setMsg(`🔄 Status das ${accList.length}/${MAX_PRIVILEGED_SLOTS} contas sincronizado (${fetchedPosts.length} post(s) remoto(s) carregado(s))!`);
    }
  };

  function renderPrivileged10Grid() {
    const grid = el('pfSlotsGrid');
    const line = el('pfSlotsSummaryLine');
    if (!grid) return;
    const accs = privileged10Index.accounts || [];
    if (line) {
      line.textContent = `VAGAS OCUPADAS: ${accs.length} / ${MAX_PRIVILEGED_SLOTS} PRIVILEGIADOS (${MAX_PRIVILEGED_SLOTS - accs.length} vaga(s) disponível(is))`;
    }
    const cards = [];
    for (let i = 0; i < MAX_PRIVILEGED_SLOTS; i++) {
      const slotNum = i + 1;
      const a = accs[i];
      if (a) {
        const clean = String(a.handle || 'user').replace(/^@/, '');
        const dtStr = a.updatedAt ? new Date(a.updatedAt).toLocaleString('pt-BR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }) : '';
        const isMine = isOwnPrivilegedAccount(a);
        cards.push(`<div class="pf-slot-card filled" style="${isMine ? 'border-color:rgba(0,240,255,.55);box-shadow:0 0 0 1px rgba(0,240,255,.18) inset' : ''}">
          <span class="pf-slot-num">#${String(slotNum).padStart(2,'0')}</span>
          <div class="pf-avatar" style="width:28px;height:28px;font-size:10px">${a.avatarUrl ? `<img src="${resolveAvatarUrl(a.avatarUrl)}" alt="" referrerpolicy="no-referrer">` : clean.slice(0,2).toUpperCase()}</div>
          <div style="min-width:0;flex:1">
            <div style="display:flex;align-items:center;gap:5px">
              <span style="font:700 11px 'JetBrains Mono',monospace;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">@${clean}</span>
              ${isMine ? `<span style="font:700 8px 'JetBrains Mono',monospace;background:rgba(0,240,255,.16);color:#00f0ff;border:1px solid rgba(0,240,255,.4);border-radius:999px;padding:1px 5px">VOCÊ</span>` : ''}
            </div>
            <div style="font-size:9px;color:#00f0ff">${a.file} · ${a.publicPostsCount || 0} post(s)</div>
            <div style="font-size:8.5px;color:#8e918f">${dtStr ? 'Sync: ' + dtStr : 'Ativo'}</div>
            ${isMine ? `<button type="button" class="mini-tag" style="margin-top:5px;padding:3px 7px;font-size:9px;background:#3a1216;border-color:#ff4d5e;color:#ff9aa4" onclick="event.stopPropagation();deleteOwnPrivilegedAccount('${a.uid}')" title="Excluir permanentemente sua própria conta e liberar esta vaga">🗑️ Excluir Minha Conta</button>` : ''}
          </div>
        </div>`);
      } else {
        cards.push(`<div class="pf-slot-card empty">
          <span class="pf-slot-num">#${String(slotNum).padStart(2,'0')}</span>
          <div style="font:700 10px 'JetBrains Mono',monospace;color:#8e918f">VAGA LIVRE · PRIVILEGIADO</div>
        </div>`);
      }
    }
    grid.innerHTML = cards.join('');
  }

  window.openPrivileged10Modal = function() {
    window.openMediaRefsDrawer('accounts');
  };

  window.closePrivileged10Modal = function() {
    if (el('pfRefsModalBg')) el('pfRefsModalBg').classList.remove('open');
  };


  function syncGlobalSocialFeedTrigger() {
    const globalPosts = publicPosts.map(it => ({
      postId: it.id,
      authorId: it.authorId,
      authorHandle: it.authorHandle,
      authorAvatar: it.authorAvatar || '',
      authorEmail: it.authorEmail || '',
      title: it.title,
      category: it.category || 'Cenas',
      model: it.model || 'Flow',
      primaryUrl: it.mediaUrl || '',
      onlineLinks: (it.medias || []).filter(m => m.url && !m.url.startsWith('local://')).map(m => m.url),
      flowUrl: it.flowUrl || '',
      prompt: it.prompt || '',
      date: it.date || '',
      visibility: 'public'
    }));
    const payload = {
      schema: 'hb_global_social_feed_v1',
      updatedAt: new Date().toISOString(),
      totalGlobalPosts: globalPosts.length,
      posts: globalPosts
    };
    try {
      localStorage.setItem(GLOBAL_FEED_KEY, JSON.stringify(payload));
      window.dispatchEvent(new CustomEvent('hb:global-feed-updated', { detail: payload }));
    } catch (e) {}
    return payload;
  }

  window.exportGlobalSocialFeedJson = function() {
    const allPub = getActiveSourceList().filter(it => it && it.visibility === 'public' && it.mediaUrl && !String(it.mediaUrl).startsWith('local://'));
    window.rebuildMediaCatalogFromAllSources(true);
    const cleanRefs = getMediaRefsList()
      .filter(r => r && r.url && !String(r.url).startsWith('local://') && !String(r.url).startsWith('data:'))
      .map(r => ({ id: r.id, label: r.label, url: r.url, provider: r.provider, tags: r.tags || [], updatedAt: r.updatedAt }));
    const payload = {
      schema: 'hb_github_realtime_db_v5',
      version: '5.4.0',
      generatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      storagePolicy: { maxRepoSpaceMB: MAX_GITHUB_REPO_MB, warnThresholdMB: WARN_GITHUB_REPO_MB, maxSingleUploadMB: 15, zeroBase64: true },
      totalAccounts: (privileged10Index.accounts || []).length,
      totalPosts: allPub.length,
      accounts: privileged10Index.accounts || [],
      posts: allPub.map(it => ({
        id: it.id, postId: it.id, title: it.title, category: it.category || 'Cenas', model: it.model || 'Flow',
        mediaUrl: it.mediaUrl, primaryUrl: it.mediaUrl, coverUrl: (it.coverUrl && !String(it.coverUrl).startsWith('local://')) ? it.coverUrl : it.mediaUrl,
        onlineLinks: (it.medias || []).filter(m => m.url && !String(m.url).startsWith('local://')).map(m => m.url),
        medias: (it.medias || []).filter(m => m.url && !String(m.url).startsWith('local://')),
        flowUrl: it.flowUrl || '', prompt: it.prompt || '', date: it.date || '',
        authorId: it.authorId, authorHandle: it.authorHandle, authorAvatar: it.authorAvatar || '', visibility: 'public'
      })),
      mediaCatalog: cleanRefs,
      interactions: typeof getSocialInteractionsMap === 'function' ? getSocialInteractionsMap() : {}
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'feed_global.json';
    a.click();
    setMsg(`🌐 Banco unificado v5.4 (feed_global.json) exportado com ${allPub.length} post(s)!`);
  };


  window.downloadPortalJson = function() {
    const listToExport = (portalScope === 'PRIVATE_STUDIO' && currentUser) ? privateVaultItems : publicPosts;
    const cleanExport = listToExport.map(it => ({
      ...it,
      medias: (it.medias || []).filter(m => m.url && !m.url.startsWith('local://'))
    }));
    const blob = new Blob([JSON.stringify(cleanExport, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (portalScope === 'PRIVATE_STUDIO' && currentUser)
      ? `cofre_privativo_${currentUser.handle.replace(/^@/,'')}.json`
      : 'portal_flow_bruto.json';
    a.click();
    setMsg('📥 Arquivo JSON exportado sem Base64!');
  };

  if (el('inPortalJson')) {
    el('inPortalJson').onchange = async e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (!currentUser) {
        setMsg('⚠️ Entre na sua conta antes de importar um arquivo JSON.');
        return;
      }
      try {
        const arr = JSON.parse(await f.text());
        if (Array.isArray(arr)) {
          arr.forEach(it => {
            const item = {
              ...it,
              id: it.id || ('pf_' + Date.now() + '_' + Math.random().toString(36).slice(2,5)),
              authorId: currentUser.uid,
              authorHandle: currentUser.handle,
              visibility: it.visibility === 'public' ? 'public' : 'private'
            };
            const idx = privateVaultItems.findIndex(x => x.id === item.id);
            if (idx >= 0) privateVaultItems[idx] = item;
            else privateVaultItems.unshift(item);
          });
          savePrivateVaultForCurrentUser();
          window.renderPortalGrid();
          setMsg(`📂 ${arr.length} item(ns) importado(s) para o cofre privativo de ${currentUser.handle}!`);
        }
      } catch (err) { setMsg('⚠️ Erro ao ler arquivo JSON.'); }
    };
  }


  if (el('inApproveAccountJson')) {
    el('inApproveAccountJson').onchange = async ev => {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (!f) return;
      let parsed;
      try { parsed = JSON.parse(await f.text()); } catch (e) {
        return setMsg('❌ Arquivo JSON inválido.');
      }
      if (!parsed || parsed.schema !== 'hb_conta_status_v1' || !parsed.handle) {
        return setMsg('⚠️ Selecione um arquivo válido de conta (<usuario>.json).');
      }
      if (parsed.privateToken || parsed.githubToken) {
        return setMsg('🚨 BLOQUEADO: Este arquivo contém segredos privados! Nunca importe uma Chave Privada aqui.');
      }
      if (hasCloudSyncConfigured()) {
        try {
          const res = await window.publishPayloadToGithubCloud(parsed);
          renderPrivileged10Grid();
          setMsg(`✅ Conta ${parsed.handle} (${res.accFilename}) aprovada e publicada direto no GitHub!`);
        } catch (err) {
          setMsg(`⚠️ Erro ao publicar conta aprovada: ${err.message}`);
        }
      } else {
        const reg = registerOrUpdateUserIn10Index({
          uid: parsed.uid || ('usr_' + Date.now().toString(36)),
          handle: parsed.handle,
          email: parsed.email || '',
          bio: parsed.bio || '',
          avatarUrl: parsed.avatarUrl || '',
          publicKeyHash: parsed.publicKeyHash || ''
        }, Array.isArray(parsed.publicPosts) ? parsed.publicPosts.length : 0);
        if (!reg.ok) return setMsg('🔒 Limite de 10 contas privilegiadas atingido.');
        renderPrivileged10Grid();
        window.downloadUpdated10IndexJson();
        setMsg(`✅ Conta ${parsed.handle} adicionada ao índice local! Conecte a Nuvem GitHub no seu Perfil para publicar em 1 clique.`);
      }
    };
  }



  window.setTriageFilterMode = function(mode) {
    triageFilterMode = mode || 'ALL';
    inlineEditingRefIdx = -1;
    window.openMediaRefsDrawer('triage');
  };

  window.toggleInlineEditRef = function(idx) {
    inlineEditingRefIdx = (inlineEditingRefIdx === idx) ? -1 : idx;
    window.openMediaRefsDrawer('triage');
  };

  window.saveInlineEditRef = function(idx) {
    const refs = getMediaRefsList();
    const r = refs[idx];
    if (!r) return;
    const oldUrl = r.url;
    const newLbl = (el('edRefLbl_' + idx) ? el('edRefLbl_' + idx).value : r.label).trim() || r.label;
    let newUrl = (el('edRefUrl_' + idx) ? el('edRefUrl_' + idx).value : r.url).trim() || r.url;
    if (!/^https?:\/\//i.test(newUrl) && !newUrl.startsWith('local://') && !newUrl.startsWith('../')) {
      newUrl = 'https://' + newUrl;
    }
    const newTags = (el('edRefTag_' + idx) ? el('edRefTag_' + idx).value : '')
      .split(',').map(s => s.trim()).filter(Boolean);

    r.label = newLbl;
    r.url = newUrl;
    r.provider = inferRefProvider(newUrl);
    r.tags = newTags;
    r.updatedAt = new Date().toISOString();
    saveMediaRefsList(refs);

    // Propaga alteração de URL caso tenha sido editada
    if (oldUrl && oldUrl !== newUrl) {
      [privateVaultItems, publicPosts].forEach(arr => {
        arr.forEach(it => {
          if (it.mediaUrl === oldUrl) it.mediaUrl = newUrl;
          if (it.coverUrl === oldUrl) it.coverUrl = newUrl;
          if (Array.isArray(it.medias)) {
            it.medias.forEach(m => { if (m && m.url === oldUrl) { m.url = newUrl; m.isLocal = newUrl.startsWith('local://'); } });
          }
        });
      });
      savePrivateVaultForCurrentUser();
      savePublicFeedLocal();
    }
    inlineEditingRefIdx = -1;
    markAccountStatusDirty(true);
    window.renderPortalGrid();
    window.openMediaRefsDrawer('triage');
    setMsg(`✅ Registro "${newLbl}" atualizado no banco!`);
  };

  // --- NanoBanana / Prompt Catalog ---

  // --- Google Drive OAuth & Explorador de Pastas (v5.3) ---
  let gdriveAccessToken = '';
  let gdriveSelectTarget = 'catalog';

  function getGDriveClientId() {
    try { return (localStorage.getItem(GDRIVE_OAUTH_KEY) || '').trim(); } catch (e) { return ''; }
  }

  function hydrateDriveAndFirestoreConfigUI() {
    if (el('gdriveClientIdIn')) el('gdriveClientIdIn').value = getGDriveClientId();
    const gBadge = el('gdriveAuthStatusBadge');
    if (gBadge) {
      gBadge.textContent = gdriveAccessToken ? '🟢 Drive Conectado' : (getGDriveClientId() ? '🟡 Client ID Salvo (Clique Conectar)' : '⚪ Desconectado');
      gBadge.style.color = gdriveAccessToken ? '#4ade80' : '#ff9d3b';
    }
    const fsCfg = getFirestoreConfig();
    if (el('fbProjectIdIn')) el('fbProjectIdIn').value = fsCfg.projectId || '';
    if (el('fbApiKeyIn')) el('fbApiKeyIn').value = fsCfg.apiKey || '';
    const fBadge = el('firestoreStatusBadge');
    if (fBadge) {
      fBadge.textContent = (fsCfg.projectId && fsCfg.apiKey) ? `🟢 Firestore Ativo (${fsCfg.projectId})` : '⚪ Modo Local + GitHub';
      fBadge.style.color = (fsCfg.projectId && fsCfg.apiKey) ? '#4ade80' : '#94a3b8';
    }
  }

  function loadGoogleIdentityScript() {
    if (window.google && window.google.accounts && window.google.accounts.oauth2) return Promise.resolve(true);
    return new Promise(res => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = () => res(true);
      s.onerror = () => res(false);
      document.head.appendChild(s);
    });
  }

  window.connectGoogleDriveOAuth = async function() {
    const cid = (el('gdriveClientIdIn') ? el('gdriveClientIdIn').value : getGDriveClientId()).trim();
    if (!cid) return setMsg('⚠️ Cole seu Google OAuth Client ID (...apps.googleusercontent.com) primeiro.');
    try { localStorage.setItem(GDRIVE_OAUTH_KEY, cid); } catch (e) {}
    setMsg('🔑 Carregando autenticação Google Drive...');
    const loaded = await loadGoogleIdentityScript();
    if (!loaded || !(window.google && window.google.accounts)) {
      return setMsg('⚠️ Não foi possível carregar Google Identity Services. Verifique sua conexão.');
    }
    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: cid,
        scope: 'https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.file',
        callback: (resp) => {
          if (resp && resp.access_token) {
            gdriveAccessToken = resp.access_token;
            hydrateDriveAndFirestoreConfigUI();
            setMsg('✅ Google Drive conectado! Abrindo suas pastas...');
            window.openGoogleDriveExplorer(gdriveSelectTarget || 'catalog');
          } else {
            setMsg('⚠️ Autorização Google Drive não concluída.');
          }
        }
      });
      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (err) {
      setMsg(`⚠️ Erro OAuth Drive: ${err.message || 'verifique origens autorizadas (localhost:8001)'}`);
    }
  };

  window.openGoogleDriveExplorer = async function(targetMode = 'catalog') {
    gdriveSelectTarget = targetMode;
    if (!gdriveAccessToken) {
      const cid = getGDriveClientId();
      if (cid) {
        await window.connectGoogleDriveOAuth();
        return;
      }
      window.openMediaRefsDrawer('realtime');
      return setMsg('🔑 Cole seu Google OAuth Client ID na aba "🔥 Drive & Realtime DB" e clique em Conectar Drive.');
    }
    if (el('pfDriveExplorerBg')) el('pfDriveExplorerBg').classList.add('open');
    await window.browseDriveFolder('root', 'Raiz do Meu Drive');
  };

  window.closeGoogleDriveExplorer = function() {
    if (el('pfDriveExplorerBg')) el('pfDriveExplorerBg').classList.remove('open');
  };

  window.browseDriveFolder = async function(folderId = 'root', folderName = 'Raiz') {
    if (!gdriveAccessToken) return;
    if (el('gdriveBreadcrumbs')) el('gdriveBreadcrumbs').textContent = `📁 ${folderName}`;
    const body = el('gdriveExplorerBody');
    if (body) body.innerHTML = `<div style="grid-column:1/-1;padding:18px;text-align:center;color:#00f0ff;font:700 11px 'JetBrains Mono',monospace">⏳ Listando pastas e mídias no Google Drive...</div>`;
    try {
      const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
      const fields = encodeURIComponent('files(id,name,mimeType,thumbnailLink,webViewLink,size)');
      const r = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=folder,name&pageSize=60`, {
        headers: { Authorization: `Bearer ${gdriveAccessToken}` }
      });
      if (r.status === 401) {
        gdriveAccessToken = '';
        hydrateDriveAndFirestoreConfigUI();
        window.closeGoogleDriveExplorer();
        return setMsg('⚠️ Sessão do Drive expirou. Clique em "🔑 Conectar Drive" novamente.');
      }
      const data = await r.json();
      renderDriveExplorerFiles(data.files || []);
    } catch (e) {
      if (body) body.innerHTML = '<div style="grid-column:1/-1;color:#fca5a5;padding:12px">Erro ao listar arquivos do Google Drive.</div>';
    }
  };

  window.searchDriveFilesByName = async function() {
    if (!gdriveAccessToken) return;
    const term = (el('gdriveSearchIn') ? el('gdriveSearchIn').value : '').trim();
    if (!term) return window.browseDriveFolder('root', 'Raiz do Meu Drive');
    if (el('gdriveBreadcrumbs')) el('gdriveBreadcrumbs').textContent = `🔍 Busca: "${term}"`;
    const body = el('gdriveExplorerBody');
    if (body) body.innerHTML = '<div style="grid-column:1/-1;padding:18px;text-align:center;color:#00f0ff">⏳ Pesquisando no Drive...</div>';
    try {
      const safeTerm = term.replace(/'/g, "\'");
      const q = encodeURIComponent(`name contains '${safeTerm}' and trashed = false`);
      const fields = encodeURIComponent('files(id,name,mimeType,thumbnailLink,webViewLink,size)');
      const r = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=60`, {
        headers: { Authorization: `Bearer ${gdriveAccessToken}` }
      });
      const data = await r.json();
      renderDriveExplorerFiles(data.files || []);
    } catch (e) {}
  };

  function renderDriveExplorerFiles(files) {
    const body = el('gdriveExplorerBody');
    if (!body) return;
    if (!files.length) {
      body.innerHTML = '<div style="grid-column:1/-1;padding:18px;text-align:center;color:#8e918f">Pasta vazia ou nenhum arquivo encontrado.</div>';
      return;
    }
    body.innerHTML = files.map(f => {
      const isFolder = f.mimeType === 'application/vnd.google-apps.folder';
      const isVid = /^video\//i.test(f.mimeType || '');
      const mbTxt = f.size ? ` · ${(Number(f.size) / 1048576).toFixed(1)} MB` : '';
      const safeName = String(f.name || '').replace(/'/g, "\'").replace(/"/g, '&quot;');
      const thumbUrl = f.thumbnailLink || (isFolder ? '' : `https://drive.google.com/thumbnail?id=${f.id}&sz=w400`);
      if (isFolder) {
        return `<div class="drive-item-card" onclick="browseDriveFolder('${f.id}','${safeName}')">
          <div style="height:74px;display:flex;align-items:center;justify-content:center;font-size:32px;background:#081220;border-radius:7px">📁</div>
          <div style="font:700 10.5px 'JetBrains Mono',monospace;color:#ff9d3b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${safeName}">${f.name}</div>
          <div style="font-size:9px;color:#8e918f">Abrir pasta →</div>
        </div>`;
      }
      return `<div class="drive-item-card" onclick="pickDriveFileIntoApp('${f.id}','${safeName}','${f.mimeType || ''}')">
        <div style="height:74px;overflow:hidden;border-radius:7px;background:#060911;display:flex;align-items:center;justify-content:center">
          ${thumbUrl ? `<img src="${thumbUrl}" style="width:100%;height:100%;object-fit:cover" referrerpolicy="no-referrer" onerror="this.style.display='none'">` : `<span style="font-size:26px">${isVid ? '🎞️' : '🖼️'}</span>`}
        </div>
        <div style="font:700 10px 'JetBrains Mono',monospace;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${safeName}">${f.name}</div>
        <div style="font-size:8.5px;color:#4ade80">${isVid ? '🎞️ Vídeo' : '🖼️ Mídia'}${mbTxt}</div>
      </div>`;
    }).join('');
  }

  window.pickDriveFileIntoApp = function(fileId, fileName, mimeType) {
    const viewUrl = `https://drive.google.com/file/d/${fileId}/view?usp=sharing`;
    window.registerMediaReference(fileName, viewUrl, 'gdrive_15tb', ['google_drive']);
    window.closeGoogleDriveExplorer();
    if (gdriveSelectTarget === 'post_modal') {
      if (el('pfAddMediaUrlIn')) el('pfAddMediaUrlIn').value = viewUrl;
      window.addOnlineMediaToDraft();
      if (el('pfEdTitle') && !el('pfEdTitle').value.trim()) {
        el('pfEdTitle').value = fileName.replace(/\.[^.]+$/, '');
      }
    } else {
      if (el('refLabelIn')) el('refLabelIn').value = fileName.replace(/\.[^.]+$/, '');
      if (el('refUrlIn')) el('refUrlIn').value = viewUrl;
      window.openMediaRefsDrawer('triage');
      setMsg(`✅ "${fileName}" vinculado do Google Drive!`);
    }
  };

  // --- Cloud Firestore Realtime Bridge ("Chega de JSON") ---
  function getFirestoreConfig() {
    try {
      const raw = localStorage.getItem(FIRESTORE_CFG_KEY);
      if (raw) return JSON.parse(raw) || {};
    } catch (e) {}
    return {};
  }

  window.saveFirestoreConfig = function() {
    const projectId = (el('fbProjectIdIn') ? el('fbProjectIdIn').value : '').trim();
    const apiKey = (el('fbApiKeyIn') ? el('fbApiKeyIn').value : '').trim();
    try { localStorage.setItem(FIRESTORE_CFG_KEY, JSON.stringify({ projectId, apiKey })); } catch (e) {}
    hydrateDriveAndFirestoreConfigUI();
    if (projectId && apiKey) {
      window.syncFirestoreRealtimeNow(true);
    } else {
      setMsg('⚪ Configuração Firestore limpa.');
    }
  };

  function toFirestoreFields(obj) {
    return {
      fields: {
        payloadJson: { stringValue: JSON.stringify(obj) },
        updatedAt: { stringValue: new Date().toISOString() }
      }
    };
  }

  async function pushPostToFirestore(postObj) {
    const cfg = getFirestoreConfig();
    if (!cfg.projectId || !cfg.apiKey || !postObj || !postObj.id) return;
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/hb_posts/${encodeURIComponent(postObj.id)}?key=${encodeURIComponent(cfg.apiKey)}`;
      await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toFirestoreFields(postObj))
      });
    } catch (e) {}
  }

  async function pushPostInteractionToFirestore(postId, entry) {
    const cfg = getFirestoreConfig();
    if (!cfg.projectId || !cfg.apiKey || !postId) return;
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/hb_interactions/${encodeURIComponent(postId)}?key=${encodeURIComponent(cfg.apiKey)}`;
      await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toFirestoreFields(entry))
      });
    } catch (e) {}
  }

  window.migrateAllPostsToFirestore = async function() {
    const cfg = getFirestoreConfig();
    if (!cfg.projectId || !cfg.apiKey) {
      return setMsg('⚠️ Preencha Project ID e Web API Key do Firebase primeiro.');
    }
    const all = getActiveSourceList();
    setMsg(`🔥 Migrando ${all.length} post(s) para o Cloud Firestore...`);
    for (const it of all) {
      await pushPostToFirestore(it);
    }
    setMsg(`✅ ${all.length} post(s) sincronizados no Cloud Firestore!`);
  };

  window.syncFirestoreRealtimeNow = async function(toast = false) {
    const cfg = getFirestoreConfig();
    if (!cfg.projectId || !cfg.apiKey) return;
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/hb_posts?pageSize=100&key=${encodeURIComponent(cfg.apiKey)}`;
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) return;
      const data = await r.json();
      const docs = Array.isArray(data.documents) ? data.documents : [];
      if (docs.length) {
        const deletedSet = getDeletedPostIdsSet();
        const pubMap = new Map(publicPosts.map(x => [x.id, x]));
        docs.forEach(d => {
          const rawStr = d && d.fields && d.fields.payloadJson && d.fields.payloadJson.stringValue;
          if (!rawStr) return;
          try {
            const parsed = JSON.parse(rawStr);
            if (parsed && parsed.id && !deletedSet.has(String(parsed.id))) {
              pubMap.set(parsed.id, mergePostRecords(pubMap.get(parsed.id), parsed));
            }
          } catch (e) {}
        });
        publicPosts = Array.from(pubMap.values());
        savePublicFeedLocal();
        window.renderPortalGrid();
      }
      if (toast) setMsg(`🔥 Firestore sincronizado (${docs.length} registro(s) vivo(s))!`);
    } catch (e) {}
  };


  async function deletePostFromFirestore(postId) {
    const cfg = getFirestoreConfig();
    if (!cfg.projectId || !cfg.apiKey || !postId) return;
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/hb_posts/${encodeURIComponent(postId)}?key=${encodeURIComponent(cfg.apiKey)}`;
      await fetch(url, { method: 'DELETE' });
    } catch (e) {}
  }

  async function pushTvQueueToFirestore(castPayload) {
    const cfg = getFirestoreConfig();
    if (!cfg.projectId || !cfg.apiKey || !castPayload) return;
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/hb_tv_queue/latest_cast?key=${encodeURIComponent(cfg.apiKey)}`;
      await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toFirestoreFields({ ...castPayload, sentAt: new Date().toISOString() }))
      });
    } catch (e) {}
  }

  async function pullFirestoreInteractionsSilent() {
    const cfg = getFirestoreConfig();
    if (!cfg.projectId || !cfg.apiKey) return 0;
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/hb_interactions?pageSize=100&key=${encodeURIComponent(cfg.apiKey)}`;
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) return 0;
      const data = await r.json();
      const docs = Array.isArray(data.documents) ? data.documents : [];
      if (!docs.length || typeof getSocialInteractionsMap !== 'function') return 0;
      const map = getSocialInteractionsMap();
      docs.forEach(d => {
        const docId = String(d.name || '').split('/').pop();
        const rawStr = d && d.fields && d.fields.payloadJson && d.fields.payloadJson.stringValue;
        if (!docId || !rawStr) return;
        try {
          const rem = JSON.parse(rawStr);
          const loc = map[docId] || { bruto: 0, fire: 0, votedBruto: false, votedFire: false, comments: [] };
          const cMap = new Map();
          [...(loc.comments || []), ...(rem.comments || [])].forEach(c => {
            if (c && (c.id || c.text)) cMap.set(c.id || (c.author + ':' + c.text), c);
          });
          map[docId] = {
            bruto: Math.max(Number(loc.bruto || 0), Number(rem.bruto || 0)),
            fire: Math.max(Number(loc.fire || 0), Number(rem.fire || 0)),
            votedBruto: !!loc.votedBruto,
            votedFire: !!loc.votedFire,
            comments: Array.from(cMap.values())
          };
        } catch (e) {}
      });
      saveSocialInteractionsMap(map);
      return docs.length;
    } catch (e) { return 0; }
  }

  // Envoltório para sincronizar posts + interações no Firestore em uma única chamada
  const _origSyncFirestorePosts = window.syncFirestoreRealtimeNow;
  window.syncFirestoreRealtimeNow = async function(toast = false) {
    await _origSyncFirestorePosts(false);
    const interCount = await pullFirestoreInteractionsSilent();
    if (typeof window.renderPortalGrid === 'function') window.renderPortalGrid();
    if (toast) {
      setMsg(`🔥 Firestore Realtime sincronizado (Posts + ${interCount} interação(ões) ao vivo)!`);
    }
  };

  setInterval(() => {
    const cfg = getFirestoreConfig();
    if (cfg.projectId && cfg.apiKey) window.syncFirestoreRealtimeNow(false);
  }, 20000);

  window.uploadBlobToGoogleDrive = async function(blob, fileName, mimeType = 'image/png') {
    if (!gdriveAccessToken) {
      window.openMediaRefsDrawer('realtime');
      setMsg('🔑 Conecte o Google Drive na aba "🔥 Drive & Realtime DB" para salvar direto nas suas pastas.');
      return null;
    }
    try {
      setMsg(`☁️ Enviando "${fileName}" direto para o seu Google Drive...`);
      const metadata = { name: fileName, mimeType };
      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', blob);
      const r = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', {
        method: 'POST',
        headers: { Authorization: `Bearer ${gdriveAccessToken}` },
        body: form
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const info = await r.json();
      const shareUrl = `https://drive.google.com/file/d/${info.id}/view?usp=sharing`;
      window.registerMediaReference(fileName.replace(/\.[^.]+$/, ''), shareUrl, 'gdrive_15tb', ['hb_studio_upload', 'google_drive']);
      setMsg(`✅ "${fileName}" salvo no Google Drive e catalogado! Link pronto.`);
      return { id: info.id, url: shareUrl, name: info.name };
    } catch (err) {
      setMsg(`⚠️ Falha ao enviar para o Drive (${err.message || 'verifique permissão'}).`);
      return null;
    }
  };
