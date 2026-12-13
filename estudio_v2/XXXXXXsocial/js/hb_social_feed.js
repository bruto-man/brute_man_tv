/* =====================================================================
 * HB STUDIO + BruteMan_Tv SOCIAL · MÓDULO 4: REDE SOCIAL & REVISTA (hb_social.js)
 * Responsabilidade: Navegação, Grade (16:9 / 1:1 / Shorts), Carrossel,
 *   Modal Multi-Mídia, Reações/Comentários, Deep Links, Revista Digital
 *   Viva e Bootstrap Assíncrono Seguro.
 * ===================================================================== */


  window.setStudioVer = function(v) {
    const isV2 = (v === 'v2');
    const isV1Classic = (v === 'v1_classic');
    const isBench = (!isV2 && !isV1Classic);
    document.body.classList.toggle('mode-portal', isV2);
    document.body.classList.toggle('mode-v1classic', isV1Classic);
    if (el('btnVer2')) el('btnVer2').className = isV2 ? 'act-flow' : '';
    if (el('btnVer1')) el('btnVer1').className = isBench ? 'act' : '';
    if (el('btnVer1Classic')) el('btnVer1Classic').className = isV1Classic ? 'act' : '';
    if (typeof window.toggleTopHudDrawer === 'function') {
      window.toggleTopHudDrawer(false);
    }
    if (isV1Classic) {
      const fr = el('estudioV1Frame');
      const pop = el('estudioV1PopoutLink');
      const qs = window.location.search || '';
      const targetUrl = '../estudio_v1/index.html' + qs;
      if (pop) pop.href = targetUrl;
      if (fr && (!fr.dataset.loaded || fr.dataset.loaded !== targetUrl)) {
        fr.src = targetUrl;
        fr.dataset.loaded = targetUrl;
      }
      setMsg('🏛️ Estúdio Clássico v1.0 aberto em Modo Flutuante!');
    } else if (isV2) {
      window.renderPortalGrid();
      hydrateLocalBlobsForGrid();
      setMsg('🌐 Rede Social da TV ativa — explore o Feed Público ou abra seu Perfil Pessoal.');
    } else {
      window.upd();
      setMsg('⚡ Bancada Estúdio ativa — crie sua cena e clique em "Enviar ao Feed".');
    }
  };

  window.openStudioCreatorBench = function(presetTitle = '', presetPrompt = '') {
    const qs = new URLSearchParams();
    if (presetTitle) qs.set('titulo', presetTitle);
    const suffix = qs.toString() ? ('?' + qs.toString()) : '';
    window.location.href = '../estudio/index.html' + suffix;
  };

  window.setPortalCat = function(cat, btnEl) {
    portalCat = cat;
    document.querySelectorAll('.pf-nav-btn').forEach(b => b.classList.remove('act'));
    if (btnEl) btnEl.classList.add('act');
    window.renderPortalGrid();
  };

  const PF_SIDE_COLLAPSED_KEY = 'hb_pf_side_collapsed_v1';
  const PF_GRID_COLS_KEY = 'hb_pf_grid_cols_v1';
  let portalGridCols = 3;

  window.togglePortalSidebar = function(forceState) {
    const view = el('portalFlowView');
    const btn = el('btnTogglePfSide');
    if (!view) return;
    const willCollapse = typeof forceState === 'boolean' ? forceState : !view.classList.contains('pf-side-collapsed');
    view.classList.toggle('pf-side-collapsed', willCollapse);
    if (btn) {
      btn.textContent = willCollapse ? '☰' : '✕';
      btn.title = willCollapse ? 'Expandir Menu Lateral' : 'Ocultar Menu Lateral';
    }
    try { localStorage.setItem(PF_SIDE_COLLAPSED_KEY, willCollapse ? '1' : '0'); } catch (e) {}
  };

  window.setPortalGridCols = function(cols) {
    const isShorts = String(cols) === 'shorts';
    const c = isShorts ? 'shorts' : ([1, 2, 3, 4].includes(Number(cols)) ? Number(cols) : 3);
    portalGridCols = c;
    const grid = el('pfGrid');
    if (grid) {
      grid.classList.remove('cols-1', 'cols-2', 'cols-3', 'cols-4', 'cols-shorts');
      grid.classList.add('cols-' + c);
    }
    document.querySelectorAll('#pfGridLayoutBar .pf-lay-btn').forEach(b => {
      b.classList.toggle('act', String(b.dataset.cols) === String(c));
    });
    try { localStorage.setItem(PF_GRID_COLS_KEY, String(c)); } catch (e) {}
  };

  window.toggleTopHudDrawer = function(forceOpen) {
    const drw = el('hudDrawer');
    const bolt = el('btnHudBolt');
    if (!drw) return;
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : drw.classList.contains('closed');
    drw.classList.toggle('closed', !willOpen);
    if (bolt) {
      bolt.title = willOpen ? 'Fechar Configs do Banner' : 'Abrir Configs do Banner, Estúdio e Skins';
    }
  };

  function runIntroHudPulse5s() {
    const bMenu = el('btnTogglePfSide');
    const bBolt = el('btnHudBolt');
    const hint = el('hudQuickHint');
    if (bMenu) bMenu.classList.add('intro-pulse-hint');
    if (bBolt) bBolt.classList.add('intro-pulse-hint');
    if (hint) hint.classList.add('show');
    setTimeout(() => {
      if (bMenu) bMenu.classList.remove('intro-pulse-hint');
      if (bBolt) bBolt.classList.remove('intro-pulse-hint');
      if (hint) hint.classList.remove('show');
    }, 5000);
  }

  function restorePortalViewPrefs() {
    try {
      const rawCols = localStorage.getItem(PF_GRID_COLS_KEY) || '3';
      const savedCols = rawCols === 'shorts' ? 'shorts' : parseInt(rawCols, 10);
      window.setPortalGridCols(savedCols === 'shorts' || [1, 2, 3, 4].includes(savedCols) ? savedCols : 3);
      // Sempre inicia com o Menu Lateral ABERTO e as opções do Banner FECHADAS
      window.togglePortalSidebar(false);
      window.toggleTopHudDrawer(false);
      runIntroHudPulse5s();
    } catch (e) {}
  }

  window.setPortalScope = function(sc, btnEl) {
    portalScope = sc;
    document.querySelectorAll('.pf-ftab').forEach(b => {
      b.classList.remove('act', 'act-priv');
      if (b.dataset.scope === sc) {
        b.classList.add(sc === 'PRIVATE_STUDIO' ? 'act-priv' : 'act');
      }
    });
    window.renderPortalGrid();
  };



  function getActiveSourceList() {
    if (portalScope === 'PRIVATE_STUDIO') {
      return privateVaultItems;
    }
    const deletedSet = getDeletedPostIdsSet();
    const mergedMap = new Map();
    publicPosts.forEach(lp => {
      if (lp && lp.id && !deletedSet.has(String(lp.id))) mergedMap.set(lp.id, lp);
    });
    remote10AccountsPosts.forEach(rp => {
      if (rp && rp.id && !deletedSet.has(String(rp.id))) {
        mergedMap.set(rp.id, mergePostRecords(mergedMap.get(rp.id), rp));
      }
    });
    return Array.from(mergedMap.values());
  }


  const cardCarouselIndex = {};
  window.cycleCardMedia = function(ev, postId, delta, exactIdx) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const it = findItemByIdAnyPool(postId);
    if (!it) return;
    const pool = [];
    if (it.mediaUrl) pool.push(it.mediaUrl);
    if (Array.isArray(it.medias)) {
      it.medias.forEach(m => { if (m && m.url && !pool.includes(m.url)) pool.push(m.url); });
    }
    if (pool.length <= 1) return;
    const cur = cardCarouselIndex[postId] || 0;
    const next = typeof exactIdx === 'number'
      ? Math.max(0, Math.min(pool.length - 1, exactIdx))
      : (cur + delta + pool.length) % pool.length;
    cardCarouselIndex[postId] = next;
    window.renderPortalGrid();
  };

  window.renderPortalGrid = function() {
    const grid = el('pfGrid');
    if (!grid) return;

    if (portalScope === 'PRIVATE_STUDIO' && !currentUser) {
      try {
        const gRaw = JSON.parse(localStorage.getItem(getVaultKeyForUser('guest')) || '[]');
        const mRaw = JSON.parse(localStorage.getItem(getVaultKeyForUser(BRUTO_MASTER_UID)) || '[]');
        const mapV = new Map();
        [...(Array.isArray(gRaw) ? gRaw : []), ...(Array.isArray(mRaw) ? mRaw : [])].forEach(x => { if (x && x.id) mapV.set(x.id, x); });
        privateVaultItems = Array.from(mapV.values());
      } catch (e) {}
    }

    const q = (el('pfSearch') ? el('pfSearch').value : '').trim().toLowerCase();
    const isPostLocalOnly = (it) => {
      if (it.isLocalOnly) return true;
      if ((it.mediaUrl || '').startsWith('local://')) return true;
      return Array.isArray(it.medias) && it.medias.length > 0 && it.medias.every(m => (m.url || '').startsWith('local://'));
    };

    const sourceList = getActiveSourceList();
    const list = sourceList.filter(it => {
      if (portalCat !== 'ALL' && (it.category || '') !== portalCat) return false;
      if (q) {
        const hay = `${it.title||''} ${it.authorHandle||''} ${it.prompt||''} ${it.model||''} ${it.category||''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (el('pfCountBadge')) {
      const ownerLabel = currentUser ? currentUser.handle : '@Visitante';
      el('pfCountBadge').textContent = portalScope === 'PRIVATE_STUDIO'
        ? `${list.length} item(ns) no cofre de ${ownerLabel}`
        : `${list.length} post(s) público(s)`;
    }

    const emptyStateHtml = !list.length ? `<div style="grid-column:1/-1;background:#12141a;border:1px dashed rgba(255,255,255,.16);border-radius:14px;padding:28px 16px;text-align:center;color:#9aa0a6">
      <div style="font:700 13px 'JetBrains Mono',monospace;color:#fff;margin-bottom:6px">Nenhum post encontrado nesta visualização</div>
      <div style="font-size:11px;margin-bottom:12px">Use o botão <b>+ Postar</b> ou <b>⚡ Bancada</b> no menu lateral para criar um novo conteúdo.</div>
      <button type="button" class="g-btn" style="width:auto;padding:7px 14px;font-size:11px" onclick="openNewPortalModal()">+ Criar Primeiro Post</button>
    </div>` : '';

    const cardsHtml = list.map(it => {
      const mediasArr = Array.isArray(it.medias) ? it.medias : [];
      const allCardMediaUrls = [];
      if ((it.mediaUrl || '').trim()) allCardMediaUrls.push((it.mediaUrl || '').trim());
      mediasArr.forEach(m => { if (m && m.url && !allCardMediaUrls.includes(String(m.url).trim())) allCardMediaUrls.push(String(m.url).trim()); });
      const carIdx = allCardMediaUrls.length > 1 ? ((cardCarouselIndex[it.id] || 0) % allCardMediaUrls.length) : 0;
      const activeCardUrl = allCardMediaUrls[carIdx] || '';
      const thumb = (carIdx === 0 && (it.coverUrl || '').trim())
        ? resolvePortalThumb(it)
        : (activeCardUrl
            ? (activeCardUrl.startsWith('local://') ? (blobUrlCache[activeCardUrl] || '') : (resolveSmartBoxUrl(activeCardUrl).thumb || ''))
            : resolvePortalThumb(it));
      const hasMedia = allCardMediaUrls.length > 0;
      const isLocal = isPostLocalOnly(it);
      const isPriv = it.visibility !== 'public';
      const editable = canEditPost(it);
      const authorTag = it.authorHandle || '@Criador';
      const primaryRawUrl = activeCardUrl;
      const sbInfo = resolveSmartBoxUrl(primaryRawUrl, it.category === 'Vídeos' ? 'video' : '');
      const isSiteBlocked = !!(it.siteBlocked || sbInfo.blocked || (mediasArr[0] && mediasArr[0].blocked));
      const isWebShare = sbInfo.kind === 'web';
      const isCardVid = isUrlVideoLike(primaryRawUrl, it.category === 'Vídeos' ? 'video' : '');
      const isCardBlobVid = isCardVid && thumb && (thumb.startsWith('blob:') || /\.(mp4|webm|ogg|mov)($|\?)/i.test(thumb));

      let thumbHtml = '';
      const isRichDocCard = ['pdf', 'pdf_local', 'office', 'ebook', 'text_local', 'audio_embed'].includes(sbInfo.kind);
      if (isWebShare || isRichDocCard) {
        const edCls = isRichDocCard ? 'book' : (sbInfo.editorialType || 'news');
        const edBadge = isRichDocCard ? (sbInfo.route || '📘 BIBLIOTECA') : (sbInfo.editorialLabel || (isSiteBlocked ? '📰 PORTAL / LINK' : '🔗 SHARE ONLINE'));
        const iconGlyph = sbInfo.kind === 'audio_embed' ? '🎧' : (sbInfo.kind === 'pdf' || sbInfo.kind === 'pdf_local' ? '📕' : (sbInfo.kind === 'ebook' ? '📖' : (sbInfo.kind === 'office' ? '📊' : (sbInfo.kind === 'text_local' ? '📝' : (edCls === 'shop' ? '🛍️' : '📰')))));
        thumbHtml = `<div class="pf-editorial-box ${edCls}">
          ${sbInfo.favicon ? `<img class="pf-share-fav" src="${sbInfo.favicon}" alt="" onerror="this.style.display='none'">` : `<span style="font-size:28px">${iconGlyph}</span>`}
          <div style="font:800 11px 'JetBrains Mono',monospace;color:#f8fafc;max-width:92%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${sbInfo.domain || sbInfo.provider || 'CONTEÚDO'}</div>
          <div class="pf-editorial-badge">${edBadge}</div>
        </div>`;
      } else {
        const cardPlaceholder = `<div style="width:100%;height:100%;display:${(thumb && !isCardBlobVid) || isCardBlobVid ? 'none' : 'flex'};flex-direction:column;align-items:center;justify-content:center;color:#67e8f9;background:linear-gradient(145deg,#091526,#040812);font:700 11px 'JetBrains Mono',monospace;padding:12px;text-align:center">
              <span style="font-size:24px;margin-bottom:4px">${sbInfo.kind === 'audio' ? '🔊' : (isCardVid ? '🎞️' : '🎬')}</span>
              <span>${hasMedia ? (sbInfo.kind === 'audio' ? 'ÁUDIO VINCULADO' : (isCardVid ? 'VÍDEO VINCULADO' : 'MÍDIA VINCULADA')) : 'CLIQUE PARA EDITAR / LINKAR'}</span>
            </div>`;
        thumbHtml = isCardBlobVid
          ? `<video src="${thumb}" muted loop playsinline preload="metadata" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"></video>${cardPlaceholder}`
          : (thumb
            ? `<img class="pf-smart-fit-img" src="${thumb}" alt="${(it.title||'').replace(/"/g,'')}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';">${cardPlaceholder}`
            : cardPlaceholder);
      }

      const ribbonHtml = it.syncWarning
        ? `<div class="pf-blocked-ribbon"><span>${it.syncWarning}</span><span>LOCAL ATIVO</span></div>`
        : (isSiteBlocked
          ? `<div class="pf-local-ribbon" style="border-color:rgba(56,189,248,.4);color:#7dd3fc;background:linear-gradient(90deg,rgba(14,165,233,.18),rgba(2,132,199,.08))"><span>${sbInfo.editorialLabel || '🌐 PORTAL EXTERNO'}</span><span>CARTÃO EDITORIAL</span></div>`
          : (isLocal
            ? `<div class="pf-local-ribbon"><span>💾 REGISTRO LOCAL DE ${authorTag.toUpperCase()}</span><span>SÓ NESTE APARELHO</span></div>`
            : (isPriv ? `<div class="pf-priv-ribbon"><span>🔒 PRIVADO · CONTA ${authorTag.toUpperCase()}</span><span>NÃO PÚBLICO</span></div>` : '')));

      return `<article class="pf-card" style="${isSiteBlocked ? 'border-color:rgba(239,68,68,.55)' : (isLocal ? 'border-color:rgba(255,157,59,.45)' : (isPriv ? 'border-color:rgba(168,85,247,.42)' : ''))}">
        <div class="pf-thumb" onclick="openPortalItemModal('${it.id}')" title="Abrir detalhes, editar ou alterar visibilidade">
          ${thumbHtml}
          <span class="pf-badge">${sbInfo.editorialLabel || it.model || sbInfo.provider || 'FLOW'}</span>
          <span class="pf-cat">${it.category || 'Cenas'}</span>
          ${it.docMarkdown ? `<span class="pf-media-count" style="left:8px;right:auto;background:rgba(0,240,255,.92);color:#041019">📘 Hub & Relatório</span>` : (it.studioState ? `<span class="pf-media-count" style="left:8px;right:auto;background:rgba(34,197,94,.88);color:#041108">🎛️ Editável</span>` : '')}
          ${allCardMediaUrls.length > 1 ? `<span class="pf-media-count">🎞️ ${carIdx + 1}/${allCardMediaUrls.length}</span>` : ''}
          ${allCardMediaUrls.length > 1 ? `
            <div class="pf-carousel-controls">
              <button type="button" class="pf-car-btn" onclick="cycleCardMedia(event,'${it.id}',-1)" title="Mídia anterior">‹</button>
              <button type="button" class="pf-car-btn" onclick="cycleCardMedia(event,'${it.id}',1)" title="Próxima mídia">›</button>
            </div>
            <div class="pf-car-dots">
              ${allCardMediaUrls.map((_, di) => `<button type="button" class="pf-car-dot ${di === carIdx ? 'act' : ''}" onclick="cycleCardMedia(event,'${it.id}',0,${di})" title="Mídia ${di+1}"></button>`).join('')}
            </div>
          ` : ''}
        </div>
        ${ribbonHtml}
        <div class="pf-body">
          <div class="pf-author-row">
            <span class="pf-card-author">
              <span class="pf-card-av">${it.authorAvatar ? `<img src="${resolveAvatarUrl(it.authorAvatar)}" alt="" referrerpolicy="no-referrer">` : authorTag.replace(/^@/,'').slice(0,2).toUpperCase()}</span>
              <span class="pf-author-tag">${authorTag}</span>
            </span>
            ${isLocal
              ? `<span class="pf-local-pill">💾 Local</span>`
              : (isPriv ? `<span class="pf-priv-pill">🔒 Privado</span>` : `<span class="pf-global-pill">🌐 Público</span>`)}
          </div>
          <div class="pf-title" title="${(it.title||'').replace(/"/g,'')}">${it.title || 'Sem título'}</div>
          <div class="pf-prompt">${it.prompt || ''}</div>
          <div class="pf-actions">
            ${editable ? `<button type="button" onclick="openPortalItemModal('${it.id}')" title="Editar post, acrescentar mídias ou mudar visibilidade">✏️ Editar</button>` : ''}
            <button type="button" class="cast" onclick="castPortalItemById('${it.id}')" title="Transmitir no Telão da BRUTE_MAN TV">📺 TV</button>
            <button type="button" class="remix" onclick="remixPortalItemById('${it.id}')" title="${it.studioState ? 'Reabrir projeto editável completo na Bancada' : 'Carregar mídia e prompt na Bancada'}">${it.studioState ? '✏️ Bancada' : '⚡ Palco'}</button>
            ${it.flowUrl ? `<a href="${it.flowUrl}" target="_blank" rel="noopener" title="Abrir no Google Flow">Flow ↗</a>` : ''}
          </div>
          ${renderCardSocialBarHtml(it.id)}
        </div>
      </article>`;
    }).join('');

    grid.innerHTML = emptyStateHtml + cardsHtml;
  };

  function findItemByIdAnyPool(id) {
    return privateVaultItems.find(x => x.id === id)
      || publicPosts.find(x => x.id === id)
      || remote10AccountsPosts.find(x => x.id === id)
      || null;
  }

  function renderDraftGallery() {
    const strip = el('pfGalleryStrip');
    const cnt = el('pfGalleryCount');
    if (cnt) cnt.textContent = draftMedias.length;
    if (!strip) return;
    if (!draftMedias.length) {
      strip.innerHTML = `<div style="font-size:10px;color:#8e918f;padding:6px">Nenhuma mídia adicionada ainda. Use os campos abaixo para colar um link online ou subir qualquer imagem/vídeo do seu aparelho.</div>`;
      return;
    }
    strip.innerHTML = draftMedias.map((m, idx) => {
      const rawGThumb = resolvePortalThumb({ mediaUrl: m.url });
      const isVid = isUrlVideoLike(m.url, m.kind);
      const isBlobVid = isVid && rawGThumb && (rawGThumb.startsWith('blob:') || /\.(mp4|webm|ogg|mov)($|\?)/i.test(rawGThumb));
      const hasImgThumb = !!(rawGThumb && !isBlobVid);
      const fallbackTag = `<div style="width:100%;height:100%;display:${hasImgThumb || isBlobVid ? 'none' : 'flex'};align-items:center;justify-content:center;font:700 10px 'JetBrains Mono',monospace;color:#00f0ff;background:#0a1526">${isVid ? '🎞️ VÍDEO' : '☁️ MÍDIA'}</div>`;
      let mediaTag = '';
      if (isBlobVid) {
        mediaTag = `<video src="${rawGThumb}" muted playsinline preload="metadata" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"></video>`;
      } else if (hasImgThumb) {
        mediaTag = `<img src="${rawGThumb}" alt="" referrerpolicy="no-referrer" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';">`;
      }
      return `<div class="pf-gitem ${idx === activeGalleryIdx ? 'act' : ''}" onclick="selectDraftMedia(${idx})" title="${(m.label || 'Mídia ' + (idx+1)).replace(/"/g,'')}">
        ${mediaTag}${fallbackTag}
        ${modalIsReadOnly ? '' : `<button type="button" class="pf-gitem-del" onclick="event.stopPropagation();removeDraftMedia(${idx})" title="Remover esta mídia">✕</button>`}
      </div>`;
    }).join('');
  }

  window.selectDraftMedia = async function(idx) {
    activeGalleryIdx = idx;
    const m = draftMedias[idx];
    if (!m) return;
    el('pfEdMedia').value = m.url;
    if (m.url.startsWith('local://') && !blobUrlCache[m.url]) {
      await LocalBlobDB.getBlobUrl(m.url);
    }
    renderDraftGallery();
    renderModalPreviewForUrl(m.url, m.blocked);
  };

  window.removeDraftMedia = function(idx) {
    draftMedias.splice(idx, 1);
    activeGalleryIdx = Math.max(0, Math.min(activeGalleryIdx, draftMedias.length - 1));
    const nextUrl = draftMedias[activeGalleryIdx] ? draftMedias[activeGalleryIdx].url : '';
    el('pfEdMedia').value = nextUrl;
    renderDraftGallery();
    renderModalPreviewForUrl(nextUrl);
  };

  window.toggleDraftSiteBlocked = function(forceBlocked) {
    const m = draftMedias[activeGalleryIdx];
    const curUrl = (el('pfEdMedia') ? el('pfEdMedia').value : '').trim() || (m && m.url) || '';
    if (!curUrl) return;
    const nextState = typeof forceBlocked === 'boolean' ? forceBlocked : !(m && m.blocked);
    if (m) m.blocked = nextState;
    if (editingPortalId) {
      const it = findItemByIdAnyPool(editingPortalId);
      if (it) it.siteBlocked = nextState;
    }
    renderDraftGallery();
    renderModalPreviewForUrl(curUrl, nextState);
    if (nextState) {
      setMsg('🚫 Marcado como SITE BLOQUEADO no post — será exibido como Share Externo com aviso.');
    } else {
      setMsg('🔄 Tentando carregar incorporação online...');
    }
  };

  window.addOnlineMediaToDraft = function() {
    let url = (el('pfAddMediaUrlIn').value || '').trim();
    if (!url) return setMsg('⚠️ Cole qualquer link online (YouTube, Drive, site, vídeo ou imagem).');
    if (!/^https?:\/\//i.test(url) && !url.startsWith('local://') && !url.startsWith('data:')) {
      url = 'https://' + url;
    }
    const sb = resolveSmartBoxUrl(url);
    draftMedias.push({
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      url,
      kind: sb.kind === 'video' || extractYoutubeId(url) || extractVimeoId(url) || extractDailymotionId(url) ? 'video' : sb.kind,
      label: sb.domain || ('Link Online ' + (draftMedias.length + 1)),
      blocked: !!sb.blocked,
      isLocal: false
    });
    el('pfAddMediaUrlIn').value = '';
    if (sb.kind === 'video' && el('pfEdCat')) el('pfEdCat').value = 'Vídeos';
    window.selectDraftMedia(draftMedias.length - 1);
    if (sb.blocked) {
      setMsg(`🚫 SITE BLOQUEADO (${sb.domain}): registrado como Share Externo no post!`);
    } else {
      setMsg(`✅ Link online (${sb.provider || 'SmartBox'}) carregado no post!`);
    }
  };

  if (el('pfAddLocalFilesIn')) {
    el('pfAddLocalFilesIn').setAttribute('accept', 'image/*,video/*,audio/*,.mp4,.webm,.mov,.mkv,.avi,.m4v,.gif,.webp,.png,.jpg,.jpeg,.jfif,.mp3,.wav,.m4a,.ogg,.pdf,.epub,.md,.txt');
    el('pfAddLocalFilesIn').onchange = async function(e) {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      for (const f of files) {
        const isVid = /^video\//i.test(f.type) || /\.(mp4|webm|mov|mkv|avi|m4v|ogg)$/i.test(f.name);
        const isAud = /^audio\//i.test(f.type) || /\.(mp3|wav|m4a|aac|opus|flac)$/i.test(f.name);
        const isPdf = /pdf/i.test(f.type) || /\.pdf$/i.test(f.name);
        const isBook = /\.(epub|mobi|azw3)$/i.test(f.name);
        const isTxt = /\.(md|markdown|txt)$/i.test(f.name);
        const tag = isVid ? 'vid' : (isAud ? 'aud' : (isPdf ? 'pdf' : (isBook ? 'book' : (isTxt ? 'doc' : 'img'))));
        const kind = isVid ? 'video' : (isAud ? 'audio' : (isPdf ? 'pdf' : (isBook ? 'ebook' : (isTxt ? 'textdoc' : 'image'))));
        const safeExt = (f.name.split('.').pop() || (isVid ? 'mp4' : 'png')).toLowerCase();
        const blobKey = `local://blob_${Date.now()}_${Math.random().toString(36).slice(2, 6)}_${tag}.${safeExt}`;
        const ok = await LocalBlobDB.putBlob(blobKey, f);
        if (ok) {
          blobUrlCache[blobKey] = URL.createObjectURL(f);
          draftMedias.push({
            id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
            url: blobKey,
            kind,
            label: f.name,
            isLocal: true
          });
          if (isVid && el('pfEdCat')) el('pfEdCat').value = 'Vídeos';
          registerMediaReference(f.name, blobKey, 'indexeddb_local', ['local_upload', kind]);
        }
      }
      e.target.value = '';
      if (draftMedias.length) {
        await window.selectDraftMedia(draftMedias.length - 1);
        setMsg(`✅ ${files.length} arquivo(s) carregado(s) no Cofre Local! Suporte ativo para Vídeo, Imagem, Áudio, PDF, E-book e Texto.`);
      }
    };
  }

  const modalStageState = { scaleMode: 'fit', handActive: false, tx: 0, ty: 0 };

  function applyModalStageTransform() {
    const tr = el('pfStageTransform');
    const shield = el('pfHandShield');
    if (tr) {
      let sc = 1;
      tr.classList.remove('mode-real');
      if (modalStageState.scaleMode === '50') sc = 0.5;
      else if (modalStageState.scaleMode === '150') sc = 1.5;
      else if (modalStageState.scaleMode === 'real') { sc = 1; tr.classList.add('mode-real'); }
      tr.style.transform = `translate3d(${modalStageState.tx}px, ${modalStageState.ty}px, 0) scale(${sc})`;
    }
    if (shield) shield.classList.toggle('active', !!modalStageState.handActive);
    document.querySelectorAll('#pfModalScaleBar .pf-scale-btn[data-scale]').forEach(b => {
      b.classList.toggle('act', b.dataset.scale === modalStageState.scaleMode);
    });
    const hBtn = el('btnModalHandPan');
    if (hBtn) {
      hBtn.classList.toggle('hand-on', !!modalStageState.handActive);
      hBtn.textContent = modalStageState.handActive ? '✋ Mãozinha ON' : '✋ Mãozinha';
    }
  }

  window.setModalStageScale = function(mode) {
    modalStageState.scaleMode = mode || 'fit';
    if (mode === 'fit' || mode === '50') {
      modalStageState.tx = 0; modalStageState.ty = 0;
    }
    if (mode === '150' || mode === 'real') {
      modalStageState.handActive = true;
    }
    applyModalStageTransform();
  };

  window.toggleModalHandPan = function(forceOn) {
    modalStageState.handActive = typeof forceOn === 'boolean' ? forceOn : !modalStageState.handActive;
    applyModalStageTransform();
    setMsg(modalStageState.handActive
      ? '✋ Mãozinha ativa: arraste ou role para enquadrar (duplo clique centraliza).'
      : '▶ Modo Player ativo: cliques vão direto para o conteúdo.');
  };

  function bindModalHandPanEvents() {
    const shield = el('pfHandShield');
    const tr = el('pfStageTransform');
    if (!shield || shield.dataset.bound === '1') return;
    shield.dataset.bound = '1';
    let dragging = false, sx = 0, sy = 0, bx = 0, by = 0;

    shield.addEventListener('pointerdown', e => {
      if (!modalStageState.handActive) return;
      e.preventDefault();
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      bx = modalStageState.tx; by = modalStageState.ty;
      shield.classList.add('dragging');
      if (tr) tr.classList.add('is-dragging');
      try { shield.setPointerCapture(e.pointerId); } catch (err) {}
    });
    shield.addEventListener('pointermove', e => {
      if (!dragging) return;
      modalStageState.tx = Math.round(bx + (e.clientX - sx));
      modalStageState.ty = Math.round(by + (e.clientY - sy));
      applyModalStageTransform();
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      shield.classList.remove('dragging');
      if (tr) tr.classList.remove('is-dragging');
    };
    shield.addEventListener('pointerup', endDrag);
    shield.addEventListener('pointercancel', endDrag);
    shield.addEventListener('dblclick', () => {
      modalStageState.tx = 0; modalStageState.ty = 0;
      modalStageState.scaleMode = 'fit';
      applyModalStageTransform();
    });
    shield.addEventListener('wheel', e => {
      if (!modalStageState.handActive) return;
      e.preventDefault();
      modalStageState.ty = Math.round(modalStageState.ty - e.deltaY * 0.45);
      applyModalStageTransform();
    }, { passive: false });
  }

  function attachHlsStreamToVideo(videoEl, m3u8Url) {
    if (!videoEl || !m3u8Url) return;
    if (videoEl.canPlayType && videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = m3u8Url;
      return;
    }
    const bootHls = () => {
      if (window.Hls && window.Hls.isSupported()) {
        const hls = new window.Hls();
        hls.loadSource(m3u8Url);
        hls.attachMedia(videoEl);
      } else {
        videoEl.src = m3u8Url;
      }
    };
    if (window.Hls) { bootHls(); return; }
    const sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js';
    sc.onload = bootHls;
    document.head.appendChild(sc);
  }

  function renderModalPreviewForUrl(url, forceBlocked) {
    const emb = resolvePortalEmbed(url);
    const box = el('pfModalPreview');
    if (!box) return;
    modalStageState.scaleMode = 'fit';
    modalStageState.handActive = false;
    modalStageState.tx = 0;
    modalStageState.ty = 0;

    if (el('pfModalRouteTag')) {
      el('pfModalRouteTag').textContent = emb.route || 'SMARTBOX UNIVERSAL';
    }

    const activeMediaObj = draftMedias[activeGalleryIdx];
    const isBlocked = typeof forceBlocked === 'boolean'
      ? forceBlocked
      : !!(emb.blocked || (activeMediaObj && activeMediaObj.blocked));

    const wrapStage = (innerHtml, ambThumb = '') => {
      const ambHtml = ambThumb ? `<div class="pf-stage-ambilight" style="background-image:url('${ambThumb.replace(/'/g, "\'")}')"></div>` : '';
      box.innerHTML = `${ambHtml}<div class="pf-stage-viewport"><div id="pfStageTransform" class="pf-stage-transform">${innerHtml}</div><div id="pfHandShield" class="pf-hand-shield" title="Arraste ou role para enquadrar · Duplo clique centraliza"></div></div>`;
      bindModalHandPanEvents();
      applyModalStageTransform();
    };

    if (emb.kind === 'iframe') {
      wrapStage(`<iframe src="${emb.src}" style="width:100%;height:100%;border:0" allow="autoplay; fullscreen; encrypted-media" referrerpolicy="no-referrer-when-downgrade"></iframe>`, emb.thumb || '');
    } else if (emb.kind === 'hls' && emb.src) {
      const vidId = 'pfHlsVid_' + Date.now();
      wrapStage(`<video id="${vidId}" controls autoplay muted playsinline style="width:100%;height:100%;object-fit:contain"></video>`);
      setTimeout(() => attachHlsStreamToVideo(el(vidId), emb.src), 30);
    } else if (emb.kind === 'video' && emb.src) {
      wrapStage(`<video src="${emb.src}" controls autoplay loop muted playsinline style="width:100%;height:100%;object-fit:contain" onerror="toggleDraftSiteBlocked(true)"></video>`);
    } else if (emb.kind === 'audio_embed' && emb.src) {
      wrapStage(`<iframe src="${emb.src}" style="width:100%;height:100%;border:0;border-radius:10px" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`, emb.thumb || '');
    } else if (emb.kind === 'audio' && emb.src) {
      wrapStage(`<div class="pf-editorial-box book">
        <span style="font-size:36px">🎧</span>
        <div class="pf-editorial-badge">${emb.route || 'ESTÚDIO DE SOM'}</div>
        <div style="font:700 12px 'JetBrains Mono',monospace;color:#00f0ff">${emb.domain || emb.provider || 'ÁUDIO'}</div>
        <audio src="${emb.src}" controls autoplay style="width:90%;max-width:440px;margin-top:6px"></audio>
      </div>`);
    } else if (emb.kind === 'pdf' || emb.kind === 'office') {
      wrapStage(`<div style="position:relative;width:100%;height:100%;display:flex;flex-direction:column">
        <iframe src="${emb.src}" style="width:100%;flex:1;border:0;background:#111827" referrerpolicy="no-referrer"></iframe>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 10px;background:#070c14;border-top:1px solid rgba(0,240,255,.25);font:700 10px 'JetBrains Mono',monospace">
          <span style="color:#c084fc">${emb.route} · ${emb.domain}</span>
          <a href="${emb.rawUrl || emb.src}" target="_blank" rel="noopener" class="mini-tag" style="text-decoration:none;border-color:#00f0ff;color:#00f0ff">↗ Abrir Tela Cheia</a>
        </div>
      </div>`);
    } else if (emb.kind === 'pdf_local' && emb.src) {
      wrapStage(`<object data="${emb.src}" type="application/pdf" style="width:100%;height:100%"><iframe src="${emb.src}" style="width:100%;height:100%;border:0"></iframe></object>`);
    } else if (emb.kind === 'text_local' && emb.src) {
      const boxId = 'pfLocReader_' + Date.now();
      wrapStage(`<div id="${boxId}" class="pf-local-reader">⏳ Carregando documento local...</div>`);
      fetch(emb.src).then(r => r.text()).then(txt => {
        const rBox = el(boxId);
        if (rBox) rBox.innerHTML = renderLightweightMarkdownHtml(txt);
      }).catch(() => {});
    } else if (emb.kind === 'ebook') {
      wrapStage(`<div class="pf-editorial-box book">
        <span style="font-size:38px">📖</span>
        <div class="pf-editorial-badge">BIBLIOTECA · E-BOOK DIGITAL</div>
        <div style="font:800 13px 'JetBrains Mono',monospace;color:#f8fafc">${emb.domain || 'E-book'}</div>
        <div style="font-size:11px;color:#cbd5e1;max-width:440px">E-book catalogado na SmartBox Universal. Abra no leitor ou faça download direto.</div>
        <a href="${emb.rawUrl || emb.src}" target="_blank" rel="noopener" class="g-btn" style="width:auto;padding:7px 14px;text-decoration:none">📖 Abrir / Baixar E-book</a>
      </div>`);
    } else if (emb.kind === 'image' && emb.src) {
      wrapStage(`<img class="pf-smart-fit-img" src="${emb.src}" style="width:100%;height:100%;object-fit:contain" referrerpolicy="no-referrer" onerror="toggleDraftSiteBlocked(true)">`, emb.src);
    } else if (emb.kind === 'web' && emb.src) {
      if (isBlocked) {
        const edCls = emb.editorialType || 'news';
        const ctaText = edCls === 'shop' ? '🛍️ Ver Oferta na Loja ↗' : (edCls === 'news' ? '📰 Ler Matéria na Fonte ↗' : '↗ Abrir Conteúdo Online');
        wrapStage(`<div class="pf-editorial-box ${edCls}">
          <div style="display:flex;align-items:center;gap:10px">
            ${emb.favicon ? `<img class="pf-share-fav" src="${emb.favicon}" alt="" onerror="this.style.display='none'">` : ''}
            <div style="text-align:left">
              <div class="pf-editorial-badge">${emb.editorialLabel || '🌐 PORTAL EXTERNO'}</div>
              <div style="font:800 13px 'JetBrains Mono',monospace;color:#f8fafc;margin-top:3px">${emb.domain}</div>
            </div>
          </div>
          <div style="font-size:11px;color:#cbd5e1;max-width:460px;line-height:1.45">
            Cartão Editorial SmartBox: este portal protege incorporação externa, mas permanece catalogado e acessível em 1 clique.
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px">
            <a href="${emb.src}" target="_blank" rel="noopener" class="g-btn" style="width:auto;padding:7px 14px;text-decoration:none">${ctaText}</a>
            <button type="button" class="mini-tag" style="padding:7px 12px" onclick="toggleDraftSiteBlocked(false)">🔄 Tentar Incorporar Aqui</button>
          </div>
        </div>`);
      } else {
        const probeId = 'pfWebFrame_' + Date.now();
        wrapStage(`<div style="position:relative;width:100%;height:100%;display:flex;flex-direction:column">
          <iframe id="${probeId}" src="${emb.src}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" style="width:100%;flex:1;border:0;background:#fff" referrerpolicy="no-referrer"></iframe>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 10px;background:#070c14;border-top:1px solid rgba(0,240,255,.25);font:700 10px 'JetBrains Mono',monospace">
            <span style="color:#00f0ff">🌐 ${emb.domain}</span>
            <div style="display:flex;gap:6px">
              <button type="button" class="mini-tag" style="border-color:#ff9d3b;color:#ffd88e" onclick="toggleDraftSiteBlocked(true)" title="Alternar para Cartão Editorial limpo">📰 Modo Editorial</button>
              <a href="${emb.src}" target="_blank" rel="noopener" class="mini-tag" style="text-decoration:none;border-color:#00f0ff;color:#00f0ff">↗ Abrir Aba</a>
            </div>
          </div>
        </div>`);
        setTimeout(() => {
          const fr = el(probeId);
          if (!fr) return;
          try {
            const href = fr.contentWindow && fr.contentWindow.location && fr.contentWindow.location.href;
            if (href && href.startsWith('chrome-error://')) {
              window.toggleDraftSiteBlocked(true);
            }
          } catch (crossErr) {}
        }, 2500);
      }
    } else {
      box.innerHTML = `<div style="text-align:center;padding:20px;color:#8e918f;font-size:12px">Cole qualquer link (Drive/Pasta, YouTube/Playlist, Loom, Spotify, PDF, Canva, Looker, Notícia) ou suba um arquivo local abaixo.</div>`;
    }
  }

  window.castPortalItemById = async function(id) {
    const it = findItemByIdAnyPool(id);
    if (!it) return;
    let url = (it.mediaUrl || it.coverUrl || '').trim();
    if (!url && Array.isArray(it.medias) && it.medias.length) url = it.medias[0].url;
    if (!url) {
      window.openPortalItemModal(id);
      return setMsg('⚠️ Adicione primeiro uma mídia (Drive, vídeo ou arquivo local) para transmitir no telão!');
    }
    if (url.startsWith('local://')) {
      const bUrl = await LocalBlobDB.getBlobUrl(url);
      if (bUrl) url = bUrl;
    } else {
      const gid = extractDriveId(url);
      if (gid && /\/videos\/d\//i.test(url)) {
        url = `https://drive.google.com/file/d/${gid}/preview`;
      } else if (!/^(https?:|data:|blob:|<iframe)/i.test(url)) {
        try { url = new URL(url, window.location.href).href; } catch (e) {}
      }
    }
    let capaUrl = resolvePortalThumb(it);
    if (capaUrl && !/^(https?:|data:|blob:)/i.test(capaUrl)) {
      try { capaUrl = new URL(capaUrl, window.location.href).href; } catch (e) {}
    }
    const payload = {
      type: 'HB_PORTAL_CAST',
      url,
      title: it.title || 'PORTAL FLOW BRUTO',
      desc: it.prompt || '',
      capa: capaUrl,
      loop: true,
      duracaoMax: 15,
      ...(it.docMarkdown ? { docMarkdown: it.docMarkdown, docFileName: it.docFileName || 'HUB_VERSOES.md' } : {}),
      minimizeStudio: true
    };
    if (typeof pushTvQueueToFirestore === 'function' && url && !url.startsWith('blob:')) { pushTvQueueToFirestore(payload); }
    let sent = false;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('hb_brute_cast');
        bc.postMessage(payload);
        bc.close();
        sent = true;
      }
    } catch (e) {}
    try {
      localStorage.setItem('hb_last_portal_cast', JSON.stringify({ ...payload, _ts: Date.now() }));
      sent = true;
    } catch (e) {}
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(payload, '*');
      sent = true;
    }
    if (window.opener) {
      window.opener.postMessage(payload, '*');
      sent = true;
    }
    if (sent) {
      setMsg(`📺 Transmitindo "${it.title}" direto no Telão da BRUTE_MAN TV!`);
    } else {
      window.open(url, '_blank', 'noopener');
      setMsg('📺 Mídia aberta em nova aba.');
    }
  };

  window.remixPortalItemById = async function(id) {
    if (id) {
      window.location.href = '../estudio/index.html?remix=' + encodeURIComponent(id);
      return;
    }
    const it = findItemByIdAnyPool(id);
    if (!it) return;
    const restoredFull = !!(it.studioState && applyStudioStateToBench(it.studioState));
    if (!restoredFull) {
      el('txtMain').value = (it.title || 'BRUTE_MAN TV').replace(/_(set|out|nov|dez)\..*/i, '').toUpperCase();
      if (it.prompt) el('aiImgPrompt').value = it.prompt;
      if (it.flowUrl && el('flowPromptBox')) el('flowPromptBox').value = it.prompt || '';
    }
    let rawMedia = (it.mediaUrl || '').trim();
    if (!rawMedia && Array.isArray(it.medias) && it.medias.length) {
      rawMedia = (it.medias[0].url || '').trim();
    }
    const firstMediaObj = Array.isArray(it.medias) && it.medias.length ? it.medias[0] : null;
    const isVid = isUrlVideoLike(rawMedia, (firstMediaObj && firstMediaObj.kind) || (it.category === 'Vídeos' ? 'video' : ''));

    window.setStudioVer('v1');
    if (rawMedia) {
      await window.loadMediaUrlIntoStage(rawMedia, {
        kind: isVid ? 'video' : 'image',
        startSec: 0,
        labelMsg: isVid
          ? `🎬 Vídeo "${it.title}" carregado na Bancada (faixa 1s–15s)! Edite, aplique FX e envie ao Feed ou TV.`
          : `🖼️ Imagem "${it.title}" carregada na Bancada!`
      });
    } else {
      window.saveSnap();
      window.upd();
      setMsg(restoredFull
        ? `✏️ Projeto "${it.title}" reaberto na Bancada com textos, fonte, skin e filtros restaurados!`
        : `⚡ Projeto "${it.title}" carregado na Bancada!`);
    }
  };

  window.openPortalItemModal = async function(id) {
    const it = findItemByIdAnyPool(id);
    if (!it) return;
    editingPortalId = id;
    const editable = canEditPost(it);
    modalIsReadOnly = !editable;
    el('pfModalHeader').textContent = editable ? `✏️ EDITAR: ${it.title}` : `🎬 ${it.title}`;
    el('pfModalAuthorMeta').textContent = `Por ${it.authorHandle || '@Criador'}${it.authorEmail ? ' (' + it.authorEmail + ')' : ''}${it.authorBio ? ' — ' + it.authorBio : ''} · ${it.date || ''}`;
    el('pfEdTitle').value = it.title || '';
    el('pfEdCat').value = it.category || 'Cenas';
    el('pfEdModel').value = it.model || 'Google Flow';
    el('pfEdCover').value = it.coverUrl || '';
    syncModalCoverThumbPreview();
    el('pfEdMedia').value = it.mediaUrl || '';
    el('pfEdFlow').value = it.flowUrl || '';
    el('pfEdPrompt').value = it.prompt || '';
    if (el('pfEdVisibility')) el('pfEdVisibility').value = it.visibility === 'public' ? 'public' : 'private';
    el('pfBtnDel').style.display = editable ? 'inline-block' : 'none';
    el('pfBtnSavePost').style.display = editable ? 'inline-block' : 'none';

    if (el('pfOwnerEditorFields')) el('pfOwnerEditorFields').style.display = editable ? 'block' : 'none';
    if (el('pfReadOnlyInfoBox')) {
      el('pfReadOnlyInfoBox').style.display = editable ? 'none' : 'block';
      if (!editable) {
        if (el('pfRoCategoryBadge')) el('pfRoCategoryBadge').textContent = `${(it.category || 'Cenas').toUpperCase()} · ${(it.model || 'FLOW').toUpperCase()}`;
        if (el('pfRoPromptText')) el('pfRoPromptText').textContent = it.prompt || 'Sem descrição adicional.';
        if (el('pfRoFlowLink')) {
          if (it.flowUrl) {
            el('pfRoFlowLink').href = it.flowUrl;
            el('pfRoFlowLink').style.display = 'inline-block';
          } else {
            el('pfRoFlowLink').style.display = 'none';
          }
        }
      }
    }

    draftMedias = Array.isArray(it.medias) && it.medias.length
      ? JSON.parse(JSON.stringify(it.medias))
      : (it.mediaUrl ? [{ id: 'm_' + it.id, url: it.mediaUrl, kind: 'primary', label: it.title }] : []);
    activeGalleryIdx = 0;
    for (const m of draftMedias) {
      if (m.url && m.url.startsWith('local://') && !blobUrlCache[m.url]) {
        await LocalBlobDB.getBlobUrl(m.url);
      }
    }
    pendingStudioState = it.studioState ? JSON.parse(JSON.stringify(it.studioState)) : null;
    updateModalStudioBadgeUI(pendingStudioState);
    activeModalDocItem = null;
    if (el('pfModalDocBox')) el('pfModalDocBox').style.display = 'none';
    activeModalDocItem = it.docMarkdown ? it : null;
    if (el('pfModalDocBox') && el('pfModalDocContent')) {
      if (it.docMarkdown) {
        el('pfModalDocBox').style.display = 'block';
        el('pfModalDocContent').innerHTML = renderLightweightMarkdownHtml(it.docMarkdown);
      } else {
        el('pfModalDocBox').style.display = 'none';
        el('pfModalDocContent').innerHTML = '';
      }
    }
    renderDraftGallery();
    renderModalPreviewForUrl(draftMedias[0] ? draftMedias[0].url : (it.mediaUrl || it.coverUrl));
    renderModalSocialSection(id);
    el('pfModalBg').classList.add('open');
  };

  window.openNewPortalModal = function(keepStagePayload = false) {
    if (el('pfModalSocialSection')) el('pfModalSocialSection').style.display = 'none';
    editingPortalId = null;
    modalIsReadOnly = false;
    if (el('pfOwnerEditorFields')) el('pfOwnerEditorFields').style.display = 'block';
    if (el('pfReadOnlyInfoBox')) el('pfReadOnlyInfoBox').style.display = 'none';
    if (!keepStagePayload) {
      draftMedias = [];
      pendingStudioState = null;
    }
    activeGalleryIdx = 0;
    updateModalStudioBadgeUI(pendingStudioState);
    const author = currentUser ? `${currentUser.handle}${currentUser.email ? ' (' + currentUser.email + ')' : ''}` : '@Visitante';
    el('pfModalHeader').textContent = portalScope === 'PRIVATE_STUDIO' ? '🔒 NOVO PROJETO PRIVATIVO' : '✨ NOVO POST NO FEED PÚBLICO';
    el('pfModalAuthorMeta').textContent = `Criando como ${author}`;
    el('pfEdTitle').value = '';
    el('pfEdCat').value = 'Cenas';
    el('pfEdModel').value = 'Nano Banana / Veo';
    el('pfEdCover').value = '';
    syncModalCoverThumbPreview();
    el('pfEdMedia').value = '';
    el('pfEdFlow').value = '';
    el('pfEdPrompt').value = el('aiImgPrompt') ? el('aiImgPrompt').value : '';
    if (el('pfEdVisibility')) {
      el('pfEdVisibility').value = portalScope === 'PRIVATE_STUDIO' ? 'private' : 'public';
    }
    el('pfBtnDel').style.display = 'none';
    el('pfBtnSavePost').style.display = 'inline-block';
    renderDraftGallery();
    renderModalPreviewForUrl('');
    el('pfModalBg').classList.add('open');
  };

  window.syncModalCoverThumbPreview = function() {
    const thumbEl = el('pfEdCoverThumb');
    const inpEl = el('pfEdCover');
    if (!thumbEl || !inpEl) return;
    const raw = (inpEl.value || '').trim();
    if (!raw) {
      thumbEl.style.display = 'none';
      thumbEl.removeAttribute('src');
      return;
    }
    const resolved = raw.startsWith('local://') ? (blobUrlCache[raw] || '') : (resolveSmartBoxUrl(raw).thumb || raw);
    if (resolved) {
      thumbEl.src = resolved;
      thumbEl.style.display = 'block';
    } else {
      thumbEl.style.display = 'none';
    }
  };

  window.clearModalPostCover = function() {
    if (el('pfEdCover')) el('pfEdCover').value = '';
    syncModalCoverThumbPreview();
    setMsg('Capa personalizada removida (usará a mídia principal como capa).');
  };

  window.captureFrameFromModalVideo = async function() {
    const prevBox = el('pfModalPreview');
    const vid = prevBox ? prevBox.querySelector('video') : null;
    if (!vid) {
      return setMsg('⚠️ Abra um vídeo no player acima, avance até o segundo desejado e clique em "📸 Capturar Frame Atual".');
    }
    if (!vid.videoWidth || !vid.videoHeight) {
      return setMsg('⚠️ Aguarde o vídeo carregar alguns quadros antes de capturar o frame.');
    }
    try {
      const capCv = document.createElement('canvas');
      capCv.width = Math.min(960, vid.videoWidth);
      capCv.height = Math.round(capCv.width * (vid.videoHeight / vid.videoWidth));
      const cctx = capCv.getContext('2d');
      cctx.drawImage(vid, 0, 0, capCv.width, capCv.height);
      const blob = await new Promise(res => capCv.toBlob(b => res(b), 'image/webp', 0.86));
      if (!blob || !blob.size) {
        return setMsg('⚠️ Este vídeo externo bloqueia captura de frame no navegador (CORS). Suba uma foto ou use a Bancada.');
      }
      const coverKey = `local://cover_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.webp`;
      const saved = await LocalBlobDB.putBlob(coverKey, blob);
      if (!saved) return setMsg('⚠️ Falha ao salvar o frame localmente.');
      blobUrlCache[coverKey] = URL.createObjectURL(blob);
      if (el('pfEdCover')) el('pfEdCover').value = coverKey;
      syncModalCoverThumbPreview();
      const secNow = Number(vid.currentTime || 0).toFixed(1);
      setMsg(`📸 Frame de ${secNow}s capturado como capa! Clique em "💾 Salvar Post" para aplicar no card.`);
    } catch (e) {
      setMsg('⚠️ Não foi possível capturar o frame deste vídeo (restrição CORS do servidor).');
    }
  };

  if (el('pfCoverFileIn')) {
    el('pfCoverFileIn').onchange = async function(ev) {
      const f = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (!f) return;
      const coverKey = `local://cover_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.webp`;
      const ok = await LocalBlobDB.putBlob(coverKey, f);
      if (ok) {
        blobUrlCache[coverKey] = URL.createObjectURL(f);
        if (el('pfEdCover')) el('pfEdCover').value = coverKey;
        syncModalCoverThumbPreview();
        setMsg(`🖼️ Capa "${f.name}" carregada! Clique em "💾 Salvar Post" para fixar no card.`);
      }
    };
  }

  window.closePortalModal = function() {
    el('pfModalBg').classList.remove('open');
    el('pfModalPreview').innerHTML = '';
  };


  function finalizeAndCommitPost(obj) {
    const onlineMedias = (obj.medias || []).filter(m => m.url && !m.url.startsWith('local://'));
    const localMedias = (obj.medias || []).filter(m => m.url && m.url.startsWith('local://'));
    const isLocalOnly = onlineMedias.length === 0 && localMedias.length > 0;

    obj.isLocalOnly = isLocalOnly;
    obj.hasPendingLocalUpload = localMedias.length > 0;
    obj.syncWarning = '';

    // Mantém a visibilidade escolhida pelo usuário (mesmo com arquivo local, carrega normalmente no espaço dele)
    if (!obj.mediaUrl && obj.medias && obj.medias.length) {
      obj.mediaUrl = obj.medias[0].url;
      obj.coverUrl = obj.medias[0].url;
    }

    if (!obj._isEdit || !obj.id) {
      obj.id = 'pf_' + Date.now();
    }
    unmarkPostIdDeleted(obj.id);
    if ((obj.id === GEMINI_HUB_POST_SEED.id || obj.id === GEMINI_SECOND_POST_SEED.id) && currentUser.uid !== GEMINI_ARCHITECT_UID) {
      obj.authorId = GEMINI_ARCHITECT_UID;
      obj.authorHandle = '@Gemini_HB';
      obj.authorAvatar = GEMINI_HUB_POST_SEED.authorAvatar;
      obj.authorEmail = GEMINI_HUB_POST_SEED.authorEmail;
      obj.authorBio = GEMINI_HUB_POST_SEED.authorBio;
    } else {
      obj.authorId = currentUser.uid;
      obj.authorHandle = currentUser.handle;
      obj.authorAvatar = currentUser.avatarUrl || '';
      obj.authorEmail = currentUser.email || '';
      obj.authorBio = currentUser.bio || '';
    }
    delete obj._isEdit;

    // 1. Sempre atualiza no cofre privativo da conta do autor (`hb_private_vault_<uid>`)
    const pIdx = privateVaultItems.findIndex(x => x.id === obj.id);
    if (pIdx >= 0) privateVaultItems[pIdx] = obj;
    else privateVaultItems.unshift(obj);
    savePrivateVaultForCurrentUser();

    // 2. Se visibilidade === 'public', publica/atualiza no Feed Público mantendo medias locais para upload automático na nuvem
    const pubIdx = publicPosts.findIndex(x => x.id === obj.id);
    if (obj.visibility === 'public') {
      const publicCopy = JSON.parse(JSON.stringify(obj));
      if (pubIdx >= 0) publicPosts[pubIdx] = publicCopy;
      else publicPosts.unshift(publicCopy);
    } else if (pubIdx >= 0) {
      publicPosts.splice(pubIdx, 1);
    }
    savePublicFeedLocal();
    if (currentUser) {
      const myPubCnt = publicPosts.filter(p => p.authorId === currentUser.uid).length;
      registerOrUpdateUserIn10Index(currentUser, myPubCnt);
    }

    onlineMedias.forEach(m => {
      registerMediaReference(obj.title, m.url, null, [obj.category, obj.model]);
    });

    markAccountStatusDirty(true);
    if (obj.visibility === 'public') pushPostToFirestore(obj);
    pendingStudioState = null;
    syncGlobalSocialFeedTrigger();
    window.renderPortalGrid();
    window.closePortalModal();

    if (obj.visibility === 'public' && localMedias.length > 0) {
      setMsg(`🌐 Post "${obj.title}" ativo no seu Feed! Clique em "🚀 Publicar na Nuvem" para subir ${localMedias.length} mídia(s) local(is) para studiodata/contas/${sanitizeHandleToSlug(obj.authorHandle)}/midias/.`);
    } else if (isLocalOnly) {
      setMsg(`💾 Salvo como REGISTRO LOCAL DE ${obj.authorHandle} (só na sua conta privativa)!`);
    } else if (obj.visibility === 'public') {
      setMsg(`🌐 Post "${obj.title}" publicado no Feed Público por ${obj.authorHandle}!`);
    } else {
      setMsg(`🔒 Projeto "${obj.title}" salvo na Conta Privativa de ${obj.authorHandle}!`);
    }
  }

  window.savePortalItemModal = function() {
    const pendingBoxUrl = (el('pfAddMediaUrlIn') ? el('pfAddMediaUrlIn').value : '').trim();
    if (pendingBoxUrl) {
      window.addOnlineMediaToDraft();
    }
    const title = (el('pfEdTitle').value || '').trim() || 'POST_BRUTE_' + new Date().toLocaleDateString('pt-BR');
    let typedUrl = (el('pfEdMedia').value || '').trim();
    if (typedUrl && !/^https?:\/\//i.test(typedUrl) && !typedUrl.startsWith('local://') && !typedUrl.startsWith('data:')) {
      typedUrl = 'https://' + typedUrl;
    }
    if (typedUrl && !draftMedias.some(m => m.url === typedUrl)) {
      const sbTyped = resolveSmartBoxUrl(typedUrl);
      draftMedias.unshift({
        id: 'm_' + Date.now(),
        url: typedUrl,
        kind: sbTyped.kind,
        label: sbTyped.domain || title,
        blocked: !!sbTyped.blocked
      });
    }
    const primaryUrl = typedUrl || (draftMedias[0] ? draftMedias[0].url : '');
    let chosenCover = (el('pfEdCover') ? el('pfEdCover').value : '').trim();
    if (chosenCover && !/^https?:\/\//i.test(chosenCover) && !chosenCover.startsWith('local://') && !chosenCover.startsWith('data:') && !chosenCover.startsWith('../') && !chosenCover.startsWith('./')) {
      chosenCover = 'https://' + chosenCover;
    }
    const finalCoverUrl = chosenCover || primaryUrl;
    const sbPrimary = resolveSmartBoxUrl(primaryUrl);
    const isBlockedFlag = !!(sbPrimary.blocked || (draftMedias[0] && draftMedias[0].blocked));
    const chosenVis = el('pfEdVisibility') ? el('pfEdVisibility').value : 'private';
    const basePrompt = (el('pfEdPrompt').value || '').trim();
    const finalPrompt = isBlockedFlag && !/SITE BLOQUEADO/i.test(basePrompt)
      ? (`🚫 SITE BLOQUEADO (${sbPrimary.domain || 'externo'}) · ` + basePrompt).trim()
      : basePrompt;

    const obj = {
      _isEdit: !!editingPortalId,
      id: editingPortalId || ('pf_' + Date.now()),
      title,
      date: new Date().toLocaleDateString('pt-BR', { day:'2-digit', month:'short', year:'numeric' }),
      category: el('pfEdCat').value || 'Cenas',
      model: (el('pfEdModel').value || sbPrimary.provider || 'Flow').trim(),
      mediaUrl: primaryUrl,
      coverUrl: finalCoverUrl,
      siteBlocked: isBlockedFlag,
      medias: JSON.parse(JSON.stringify(draftMedias)),
      flowUrl: (el('pfEdFlow').value || '').trim(),
      prompt: finalPrompt,
      visibility: chosenVis,
      ...(pendingStudioState ? { studioState: JSON.parse(JSON.stringify(pendingStudioState)) } : {})
    };

    // Estúdio liberado por hora: se não estiver logado, usa perfil local imediato sem travar
    if (!currentUser) {
      currentUser = ensureBrutoMasterAccountRegistered();
      loadPrivateVaultForCurrentUser();
      updateUserBadgeUI();
    }

    finalizeAndCommitPost(obj);
  };

  window.deletePortalItemModal = function() {
    if (!editingPortalId) return;
    markPostIdDeleted(editingPortalId);
    if (typeof deletePostFromFirestore === 'function') deletePostFromFirestore(editingPortalId);
    privateVaultItems = privateVaultItems.filter(x => x.id !== editingPortalId);
    publicPosts = publicPosts.filter(x => x.id !== editingPortalId);
    savePrivateVaultForCurrentUser();
    savePublicFeedLocal();
    markAccountStatusDirty(true);
    syncGlobalSocialFeedTrigger();
    window.renderPortalGrid();
    window.closePortalModal();
    setMsg('🗑️ Item removido da sua conta e do feed.');
  };

  window.castModalItemToTv = function() {
    const activeUrl = (el('pfEdMedia').value || '').trim();
    const targetId = editingPortalId;
    window.savePortalItemModal();
    if (!currentUser) return;
    const idToCast = targetId || (privateVaultItems[0] && privateVaultItems[0].id);
    if (idToCast) {
      const it = findItemByIdAnyPool(idToCast);
      if (it && activeUrl) it.mediaUrl = activeUrl;
      window.castPortalItemById(idToCast);
    }
  };

  window.remixModalItemInStudio = function() {
    const activeUrl = (el('pfEdMedia').value || '').trim();
    const activeTitle = (el('pfEdTitle').value || '').trim();
    const activeCat = el('pfEdCat') ? el('pfEdCat').value : '';
    const wasId = editingPortalId;
    window.savePortalItemModal();
    const targetId = wasId || (privateVaultItems[0] && privateVaultItems[0].id);
    if (targetId) {
      const it = findItemByIdAnyPool(targetId);
      if (it && activeUrl) it.mediaUrl = activeUrl;
      window.remixPortalItemById(targetId);
    } else if (activeUrl) {
      if (activeTitle && el('txtMain')) el('txtMain').value = activeTitle.toUpperCase();
      window.setStudioVer('v1');
      window.loadMediaUrlIntoStage(activeUrl, { kind: activeCat === 'Vídeos' ? 'video' : '' });
    }
  };


  // --- Etapa 4 (v4.4): Reações & Comentários Sociais ---
  function getSocialInteractionsMap() {
    try {
      const obj = JSON.parse(localStorage.getItem(SOCIAL_INTERACTIONS_KEY) || '{}');
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
  }

  function saveSocialInteractionsMap(mapObj) {
    try { localStorage.setItem(SOCIAL_INTERACTIONS_KEY, JSON.stringify(mapObj)); } catch (e) {}
  }

  function renderCardSocialBarHtml(postId) {
    const map = getSocialInteractionsMap();
    const entry = map[postId] || { bruto: 0, fire: 0, votedBruto: false, votedFire: false, comments: [] };
    const cCount = Array.isArray(entry.comments) ? entry.comments.length : 0;
    return `<div class="pf-social-bar" onclick="event.stopPropagation()">
      <div style="display:flex;gap:4px;align-items:center">
        <button type="button" class="pf-react-btn ${entry.votedBruto ? 'voted' : ''}" onclick="togglePostReaction('${postId}','bruto')" title="Reagir Bruto">⚡ ${entry.bruto || 0}</button>
        <button type="button" class="pf-react-btn ${entry.votedFire ? 'voted' : ''}" onclick="togglePostReaction('${postId}','fire')" title="Reagir Top">🔥 ${entry.fire || 0}</button>
        <button type="button" class="pf-react-btn" onclick="openPortalItemModal('${postId}')" title="Ver / Adicionar Comentários">💬 ${cCount}</button>
      </div>
      <button type="button" class="pf-react-btn" onclick="copyPostDeepLink('${postId}')" title="Copiar link direto deste post">🔗 Link</button>
    </div>`;
  }

  window.togglePostReaction = function(postId, kind) {
    const map = getSocialInteractionsMap();
    const entry = map[postId] || { bruto: 0, fire: 0, votedBruto: false, votedFire: false, comments: [] };
    if (kind === 'bruto') {
      entry.votedBruto = !entry.votedBruto;
      entry.bruto = Math.max(0, (entry.bruto || 0) + (entry.votedBruto ? 1 : -1));
    } else {
      entry.votedFire = !entry.votedFire;
      entry.fire = Math.max(0, (entry.fire || 0) + (entry.votedFire ? 1 : -1));
    }
    map[postId] = entry;
    saveSocialInteractionsMap(map);
    window.renderPortalGrid();
    if (editingPortalId === postId) renderModalSocialSection(postId);
    pushPostInteractionToFirestore(postId, entry);
  };

  function renderModalSocialSection(postId) {
    const box = el('pfModalSocialSection');
    if (!box) return;
    if (!postId) { box.style.display = 'none'; return; }
    box.style.display = 'block';
    const map = getSocialInteractionsMap();
    const entry = map[postId] || { bruto: 0, fire: 0, votedBruto: false, votedFire: false, comments: [] };
    const rBar = el('pfModalReactionsBar');
    if (rBar) {
      rBar.innerHTML = `
        <button type="button" class="pf-react-btn ${entry.votedBruto ? 'voted' : ''}" onclick="togglePostReaction('${postId}','bruto')">⚡ Bruto (${entry.bruto || 0})</button>
        <button type="button" class="pf-react-btn ${entry.votedFire ? 'voted' : ''}" onclick="togglePostReaction('${postId}','fire')">🔥 Top (${entry.fire || 0})</button>
      `;
    }
    const cList = el('pfModalCommentsList');
    if (cList) {
      const comments = Array.isArray(entry.comments) ? entry.comments : [];
      cList.innerHTML = comments.length
        ? comments.map(c => `<div class="pf-comment-item">
            <div style="display:flex;justify-content:space-between;font:700 9.5px 'JetBrains Mono',monospace;color:#ff9d3b">
              <span>${c.author || '@Visitante'}</span>
              <span style="color:#64748b">${c.date || ''}</span>
            </div>
            <div style="color:#e2e8f0;margin-top:2px">${String(c.text || '').replace(/</g,'&lt;')}</div>
          </div>`).join('')
        : '<div style="font-size:10.5px;color:#64748b">Seja o primeiro a comentar nesta publicação.</div>';
    }
  }

  window.submitModalPostComment = function() {
    if (!editingPortalId) return;
    const inp = el('pfModalCommentIn');
    const txt = (inp ? inp.value : '').trim();
    if (!txt) return;
    const map = getSocialInteractionsMap();
    const entry = map[editingPortalId] || { bruto: 0, fire: 0, votedBruto: false, votedFire: false, comments: [] };
    entry.comments = Array.isArray(entry.comments) ? entry.comments : [];
    entry.comments.push({
      id: 'cmt_' + Date.now().toString(36),
      author: currentUser ? currentUser.handle : '@Visitante',
      text: txt.slice(0, 240),
      date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
    });
    map[editingPortalId] = entry;
    saveSocialInteractionsMap(map);
    if (inp) inp.value = '';
    renderModalSocialSection(editingPortalId);
    window.renderPortalGrid();
    pushPostInteractionToFirestore(editingPortalId, entry);
    setMsg('💬 Comentário publicado!');
  };

  window.copyPostDeepLink = async function(postId) {
    if (!postId) return;
    const base = window.location.origin + window.location.pathname;
    const url = `${base}?post=${encodeURIComponent(postId)}`;
    try { await navigator.clipboard.writeText(url); } catch (e) {}
    setMsg(`🔗 Link direto copiado: ${url}`);
  };


  // --- Revista Digital Viva (v5.3) ---
  window.openRevistaVivaModal = function(tab = 'cronicas') {
    const btn = document.querySelector(`#revistaTabsBar .pf-ftab[data-rvtab="${tab}"]`);
    window.switchRevistaTab(tab, btn);
    if (el('pfRevistaModalBg')) el('pfRevistaModalBg').classList.add('open');
  };

  window.closeRevistaVivaModal = function() {
    if (el('pfRevistaModalBg')) el('pfRevistaModalBg').classList.remove('open');
  };

  window.copyRevistaShareLink = async function() {
    const url = `${window.location.origin}${window.location.pathname}?revista=1`;
    try { await navigator.clipboard.writeText(url); } catch (e) {}
    setMsg(`🔗 Link da Revista Digital Viva copiado: ${url}`);
  };

  window.usePromptFromRevista = function(encodedPrompt) {
    const p = decodeURIComponent(encodedPrompt || '');
    window.closeRevistaVivaModal();
    window.setStudioVer('v1');
    if (el('aiImgPrompt')) el('aiImgPrompt').value = p;
    setMsg('⚡ Prompt carregado na Bancada! Clique em "🍌 Gerar IA" ou "✨ Gerar Prompt".');
  };

  window.switchRevistaTab = function(tab, btnEl) {
    document.querySelectorAll('#revistaTabsBar .pf-ftab').forEach(b => b.classList.remove('act'));
    if (btnEl) btnEl.classList.add('act');
    const box = el('revistaBodyBox');
    if (!box) return;

    if (tab === 'cronicas') {
      box.innerHTML = `
        <div style="background:#080d16;border:1px solid rgba(0,240,255,.28);border-radius:12px;padding:12px;margin-bottom:10px">
          <div style="font:800 12px 'JetBrains Mono',monospace;color:#00f0ff;margin-bottom:4px">CAPÍTULO ATUAL · ver11 SMARTBOX UNIVERSAL (6 ROTAS) & PALCO TV 3D LEVE</div>
          <p style="font-size:11.5px;color:#cbd5e1;margin:0 0 8px;line-height:1.5">
            O ecossistema <b>BRUTE_MAN TV™</b> consolidou a ponte definitiva entre o <b>Laboratório DB 300 MB</b>, o <b>Google Drive (15 TB)</b> via OAuth/Explorador de Pastas e o <b>Banco Realtime (Cloud Firestore)</b>, eliminando a dependência de edição manual em JSON.
          </p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:7px;font-size:10.5px">
            <div style="background:#0d1524;border-left:3px solid #ff9d3b;padding:7px 9px;border-radius:6px"><b style="color:#ff9d3b">Bancada v5.2.3 → v5.4.0:</b> 20 Presets Cyber/Hacker, NanoBanana Free + Img2Img, Drive OAuth e Firestore Realtime.</div>
            <div style="background:#0d1524;border-left:3px solid #00f0ff;padding:7px 9px;border-radius:6px"><b style="color:#00f0ff">SmartBox Universal ver11:</b> 6 Rotas (PDF, Office, E-books, Pastas Drive, Playlists, Spotify, Canva, BI e Cartão Editorial).</div>
            <div style="background:#0d1524;border-left:3px solid #22c55e;padding:7px 9px;border-radius:6px"><b style="color:#4ade80">Palco TV &amp; Escala ver11:</b> 4 Modos de Escala (<code>50%</code>, <code>ATUAL</code>, <code>REAL</code>, <code>+50%</code>) + <code>✋ Mãozinha</code>, 2 Cards <code>1:1</code> e Cabine 3D Leve.</div>
          </div>
        </div>
        ${renderLightweightMarkdownHtml(GEMINI_HUB_POST_SEED.docMarkdown)}
      `;
    } else if (tab === 'prompts') {
      const catPrompts = getPromptCatalogList();
      const postPrompts = getActiveSourceList().filter(p => p.prompt).map(p => ({
        prompt: p.prompt,
        engine: p.model || 'Flow / IA',
        fmt: p.category || 'Cena',
        author: p.authorHandle || '@Brute_Man'
      }));
      const combined = [...catPrompts, ...postPrompts];
      box.innerHTML = combined.length
        ? `<div class="mag-grid">${combined.map(item => {
            const enc = encodeURIComponent(item.prompt);
            return `<div class="mag-card">
              <div style="display:flex;justify-content:space-between;font:700 9.5px 'JetBrains Mono',monospace;color:#ff9d3b">
                <span>${item.engine}</span>
                <span>${item.author}</span>
              </div>
              <div style="font-size:11px;color:#e2e8f0;line-height:1.45;flex:1">${String(item.prompt).replace(/</g,'&lt;')}</div>
              <div class="row" style="margin-top:4px;gap:5px">
                <button type="button" class="mini-tag" onclick="navigator.clipboard.writeText(decodeURIComponent('${enc}'));window.setMsg('📋 Prompt copiado!')">📋 Copiar</button>
                <button type="button" class="g-btn" style="padding:4px 8px;font-size:10px" onclick="usePromptFromRevista('${enc}')">⚡ Usar na Bancada</button>
              </div>
            </div>`;
          }).join('')}</div>`
        : '<div style="padding:18px;text-align:center;color:#8e918f">Nenhum prompt catalogado ainda. Gere uma imagem IA na Bancada para catalogar automaticamente!</div>';
    } else if (tab === 'catalogo') {
      const posts = getActiveSourceList();
      box.innerHTML = `<div class="mag-grid">${posts.map(it => {
        const th = resolvePortalThumb(it);
        return `<div class="mag-card">
          <div style="height:105px;border-radius:8px;overflow:hidden;background:#05080f;display:flex;align-items:center;justify-content:center">
            ${th ? `<img src="${th}" style="width:100%;height:100%;object-fit:contain" referrerpolicy="no-referrer">` : '<span style="font-size:28px">🎬</span>'}
          </div>
          <div style="font:700 11.5px 'Inter',sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${it.title}</div>
          <div style="font:9.5px 'JetBrains Mono',monospace;color:#00f0ff">${it.authorHandle || '@Brute_Man'} · ${it.model || 'Flow'}</div>
          <div class="row" style="margin-top:4px;gap:5px">
            <button type="button" class="cast" style="padding:5px 7px;font-size:10px" onclick="closeRevistaVivaModal();castPortalItemById('${it.id}')">📺 TV</button>
            <button type="button" class="mini-tag" style="padding:5px 7px;font-size:10px" onclick="closeRevistaVivaModal();openPortalItemModal('${it.id}')">🔍 Abrir</button>
          </div>
        </div>`;
      }).join('')}</div>`;
    }
  };


  /* ===== v5.4 DEEP LINKS SEGUROS & BOOTSTRAP ASSÍNCRONO ===== */
  let pendingDeepLinks = { postId: '', remixId: '', castPostId: '', openRev: false };

  function readTvParams() {
    try {
      const p = new URLSearchParams(window.location.search);
      const t = p.get('titulo'), c = p.get('canal'), l = p.get('link');
      const mode = (p.get('mode') || '').toLowerCase();
      pendingDeepLinks = {
        postId: p.get('post') || '',
        remixId: p.get('remix') || '',
        castPostId: p.get('castPost') || '',
        openRev: p.get('revista') === '1'
      };
      if (t && el('txtMain')) el('txtMain').value = t.toUpperCase();
      if (c && el('txtBadge')) el('txtBadge').value = '● ' + c.toUpperCase();
      if (l && el('shareUrl')) el('shareUrl').value = l;
      if (mode === 'studio' || pendingDeepLinks.remixId) {
        window.setStudioVer('v1');
      } else {
        window.setStudioVer('v2');
      }
    } catch (e) {
      window.setStudioVer('v2');
    }
  }

  function applyPendingDeepLinksAfterSync() {
    if (pendingDeepLinks.remixId) {
      window.remixPortalItemById(pendingDeepLinks.remixId);
    } else if (pendingDeepLinks.postId) {
      window.openPortalItemModal(pendingDeepLinks.postId);
    } else if (pendingDeepLinks.castPostId) {
      window.castPortalItemById(pendingDeepLinks.castPostId);
    } else if (pendingDeepLinks.openRev) {
      window.openRevistaVivaModal('cronicas');
    }
    pendingDeepLinks = { postId: '', remixId: '', castPostId: '', openRev: false };
  }

  // Sequência limpa de inicialização (sem corrida de timers)
  restorePortalViewPrefs();
  readTvParams();
  // Rede Social ver11 standalone
  initPortalData()
    .then(() => Promise.allSettled([syncAll10AccountsStatus(false), syncFirestoreRealtimeNow(false)]))
    .then(() => {
      window.renderPortalGrid();
      applyPendingDeepLinksAfterSync();
    });
