/* ==========================================================================
   Valegráfica — Admin CMS Panel Logic (Supabase Auth + DB + Storage)
   ========================================================================== */

(function () {
  'use strict';

  const SUPABASE_URL = 'https://gyzedelstkkwczzddsas.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Bb0di-iRPxV916nTZC2rmw_GzjscpB_';

  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  const PAGE_CONFIG = {
    envelopamento: {
      title: 'Envelopamento de Veículos',
      sub: 'Gerencie fotos, categorias, descrições e destaques da página Envelopamento.',
      publicUrl: 'envelopamento.html',
      labelSubtitulo: 'Veículo (ex.: Picape Cabine Dupla, Fiorino)',
      labelMaterial: 'Material / Película (ex.: Vinil Cast + Laminação UV)',
      categories: [
        { value: 'frotas', label: 'Frotas Comerciais' },
        { value: 'troca-cor', label: 'Troca de Cor' },
        { value: 'detalhes', label: 'Acabamento & Detalhes' },
      ],
    },
    papel_de_parede: {
      title: 'Papel de Parede Sob Medida',
      sub: 'Gerencie fotos, ambientes, acabamentos e descrições da página Papel de Parede.',
      publicUrl: 'papel-de-parede.html',
      labelSubtitulo: 'Ambiente & Medida (ex.: Sala de Estar 3,8m × 2,8m)',
      labelMaterial: 'Acabamento (ex.: Vinílico Fosco Lavável 1440 DPI)',
      categories: [
        { value: 'residencial', label: 'Residencial & Salas' },
        { value: 'corporativo', label: 'Corporativo & Lojas' },
        { value: 'infantil', label: 'Infantil & Quartos' },
        { value: 'texturas', label: 'Texturas & Cimento' },
      ],
    },
    logomarcas: {
      title: 'Criação de Logomarcas',
      sub: 'Gerencie projetos de marcas, segmentos e entregáveis da página Logomarcas.',
      publicUrl: 'logomarcas.html',
      labelSubtitulo: 'Segmento (ex.: Engenharia Industrial, Cafeteria)',
      labelMaterial: 'Entregáveis (ex.: Manual de Marca + Vetores + Fachada)',
      categories: [
        { value: 'identidade', label: 'Brandbook & Papelaria' },
        { value: 'industria', label: 'Indústria & Engenharia' },
        { value: 'comercio', label: 'Comércio & Saúde' },
        { value: 'servicos', label: 'Logística & Frotas' },
      ],
    },
    orcamentos: {
      title: 'Orçamentos Recebidos',
      sub: 'Acompanhe os contatos enviados pelo formulário do site e responda pelo WhatsApp.',
      publicUrl: 'contato.html',
    },
  };

  const state = {
    user: null,
    activeTab: 'envelopamento',
    items: [],
    leads: [],
    search: '',
    catFilter: 'todos',
    editingId: null,
    uploadedImageUrl: '',
    deletingItem: null,
  };

  // DOM refs
  const authView = document.getElementById('auth-view');
  const appView = document.getElementById('app-view');
  const authForm = document.getElementById('auth-form');
  const authAlert = document.getElementById('auth-alert');
  const authSubmitBtn = document.getElementById('auth-submit-btn');
  const authTabs = document.querySelectorAll('[data-auth-mode]');
  let authMode = 'login';

  const sidebar = document.getElementById('admin-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarUserEl = document.getElementById('sidebar-user');
  const topbarTitle = document.getElementById('topbar-title');
  const topbarSub = document.getElementById('topbar-sub');
  const btnViewLive = document.getElementById('btn-view-live');
  const btnAddProject = document.getElementById('btn-add-project');

  const portfolioSection = document.getElementById('portfolio-section');
  const leadsSection = document.getElementById('leads-section');
  const cardsGrid = document.getElementById('admin-cards-grid');
  const leadsList = document.getElementById('leads-list');
  const searchInput = document.getElementById('admin-search');
  const catFilterSelect = document.getElementById('admin-cat-filter');

  const kpiTotal = document.getElementById('kpi-total');
  const kpiActive = document.getElementById('kpi-active');
  const kpiFeatured = document.getElementById('kpi-featured');
  const kpiLeads = document.getElementById('kpi-leads');

  // Editor Modal refs
  const editorModal = document.getElementById('editor-modal');
  const editorTitle = document.getElementById('editor-modal-title');
  const editorForm = document.getElementById('editor-form');
  const fieldPagina = document.getElementById('f-pagina');
  const fieldCategoria = document.getElementById('f-categoria');
  const fieldTitulo = document.getElementById('f-titulo');
  const fieldSubtitulo = document.getElementById('f-subtitulo');
  const labelSubtitulo = document.getElementById('label-subtitulo');
  const fieldMaterial = document.getElementById('f-material');
  const labelMaterial = document.getElementById('label-material');
  const fieldCidade = document.getElementById('f-cidade');
  const fieldDescricao = document.getElementById('f-descricao');
  const fieldTags = document.getElementById('f-tags');
  const fieldOrdem = document.getElementById('f-ordem');
  const fieldImagemUrl = document.getElementById('f-imagem-url');
  const fieldDestaque = document.getElementById('f-destaque');
  const fieldAtivo = document.getElementById('f-ativo');
  const fileInput = document.getElementById('f-file');
  const uploadZone = document.getElementById('upload-zone');
  const uploadPreview = document.getElementById('upload-preview');
  const uploadStatus = document.getElementById('upload-status');
  const btnSaveProject = document.getElementById('btn-save-project');

  // Confirm Delete Modal refs
  const deleteModal = document.getElementById('delete-modal');
  const deleteItemTitle = document.getElementById('delete-item-title');
  const btnConfirmDelete = document.getElementById('btn-confirm-delete');

  const toastStack = document.getElementById('toast-stack');

  function showToast(message, isError = false) {
    const el = document.createElement('div');
    el.className = `toast${isError ? ' toast--error' : ''}`;
    el.textContent = message;
    toastStack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 220ms ease';
      setTimeout(() => el.remove(), 240);
    }, 3400);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showAuthAlert(msg, type = 'error') {
    authAlert.textContent = msg;
    authAlert.className = `auth-alert is-visible auth-alert--${type}`;
  }

  function hideAuthAlert() {
    authAlert.className = 'auth-alert';
  }

  /* --------------------------------------------------------------------------
     Authentication
     -------------------------------------------------------------------------- */
  authTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      authMode = tab.dataset.authMode;
      authTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      authSubmitBtn.textContent =
        authMode === 'login' ? 'Entrar no Painel' : 'Criar Senha de Administrador';
      hideAuthAlert();
    });
  });

  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAuthAlert();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;

    if (!email || password.length < 6) {
      showAuthAlert('Informe um e-mail válido e uma senha com pelo menos 6 caracteres.');
      return;
    }

    authSubmitBtn.disabled = true;
    authSubmitBtn.textContent = authMode === 'login' ? 'Entrando...' : 'Criando acesso...';

    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.session) {
          await handleSignedIn(data.session.user);
        } else {
          showAuthAlert(
            'Cadastro iniciado! Verifique sua caixa de entrada no e-mail informado para confirmar o acesso e depois clique em "Entrar".',
            'success'
          );
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await handleSignedIn(data.user);
      }
    } catch (err) {
      const msg = (err && err.message) || 'Erro ao autenticar.';
      if (msg.includes('Invalid login credentials')) {
        showAuthAlert('E-mail ou senha incorretos. Se for seu primeiro acesso, use a aba "Primeiro Acesso".');
      } else if (msg.includes('Email not confirmed')) {
        showAuthAlert('Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada (ou spam).');
      } else {
        showAuthAlert(msg);
      }
    } finally {
      authSubmitBtn.disabled = false;
      authSubmitBtn.textContent =
        authMode === 'login' ? 'Entrar no Painel' : 'Criar Senha de Administrador';
    }
  });

  async function handleSignedIn(user) {
    const role = user?.app_metadata?.role || '';
    if (role !== 'admin') {
      await supabase.auth.signOut();
      showAuthAlert(
        'Esta conta não tem permissão de administrador da Valegráfica. Use o e-mail autorizado do proprietário.'
      );
      return;
    }

    state.user = user;
    sidebarUserEl.textContent = user.email;
    authView.style.display = 'none';
    appView.style.display = 'grid';
    await loadAllData();
  }

  document.getElementById('btn-logout').addEventListener('click', async () => {
    await supabase.auth.signOut();
    state.user = null;
    appView.style.display = 'none';
    authView.style.display = 'grid';
    showToast('Sessão encerrada com segurança.');
  });

  /* --------------------------------------------------------------------------
     Data Loading (Portfolio + Leads)
     -------------------------------------------------------------------------- */
  async function loadAllData() {
    const [pfRes, leadsRes] = await Promise.all([
      supabase
        .from('portfolio_itens')
        .select('*')
        .order('destaque', { ascending: false })
        .order('ordem', { ascending: true })
        .order('created_at', { ascending: false }),
      supabase
        .from('orcamentos')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100),
    ]);

    if (pfRes.error) {
      showToast('Erro ao carregar portfólio: ' + pfRes.error.message, true);
    } else {
      state.items = pfRes.data || [];
    }

    if (leadsRes.error) {
      console.warn('Erro ao carregar orçamentos:', leadsRes.error);
    } else {
      state.leads = leadsRes.data || [];
    }

    updateSidebarCounts();
    renderActiveTab();
  }

  function updateSidebarCounts() {
    const counts = {
      envelopamento: state.items.filter((i) => i.pagina === 'envelopamento').length,
      papel_de_parede: state.items.filter((i) => i.pagina === 'papel_de_parede').length,
      logomarcas: state.items.filter((i) => i.pagina === 'logomarcas').length,
      novosLeads: state.leads.filter((l) => l.status === 'novo').length,
    };

    document.getElementById('count-envelopamento').textContent = counts.envelopamento;
    document.getElementById('count-papel_de_parede').textContent = counts.papel_de_parede;
    document.getElementById('count-logomarcas').textContent = counts.logomarcas;
    document.getElementById('count-orcamentos').textContent = counts.novosLeads;
    kpiLeads.textContent = counts.novosLeads;
  }

  /* --------------------------------------------------------------------------
     Navigation & Rendering
     -------------------------------------------------------------------------- */
  function setActiveTab(tabKey) {
    state.activeTab = tabKey;
    state.search = '';
    state.catFilter = 'todos';
    if (searchInput) searchInput.value = '';

    document.querySelectorAll('[data-tab-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tabBtn === tabKey);
    });

    closeMobileSidebar();
    renderActiveTab();
  }

  document.querySelectorAll('[data-tab-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tabBtn));
  });

  function renderActiveTab() {
    const cfg = PAGE_CONFIG[state.activeTab];
    topbarTitle.textContent = cfg.title;
    topbarSub.textContent = cfg.sub;
    btnViewLive.href = cfg.publicUrl;

    const isLeads = state.activeTab === 'orcamentos';
    portfolioSection.style.display = isLeads ? 'none' : 'grid';
    leadsSection.style.display = isLeads ? 'grid' : 'none';
    btnAddProject.style.display = isLeads ? 'none' : 'inline-flex';

    if (isLeads) {
      kpiTotal.textContent = state.items.length;
      kpiActive.textContent = state.items.filter((i) => i.ativo).length;
      kpiFeatured.textContent = state.items.filter((i) => i.destaque).length;
      renderLeads();
    } else {
      populateCategoryFilter(state.activeTab);
      renderPortfolioCards();
    }
  }

  function populateCategoryFilter(pageKey) {
    const cats = PAGE_CONFIG[pageKey].categories;
    catFilterSelect.innerHTML =
      '<option value="todos">Todas as categorias</option>' +
      cats.map((c) => `<option value="${c.value}">${escapeHtml(c.label)}</option>`).join('');
    catFilterSelect.value = state.catFilter;
  }

  function renderPortfolioCards() {
    const pageItems = state.items.filter((i) => i.pagina === state.activeTab);

    kpiTotal.textContent = pageItems.length;
    kpiActive.textContent = pageItems.filter((i) => i.ativo).length;
    kpiFeatured.textContent = pageItems.filter((i) => i.destaque).length;

    const q = state.search.toLowerCase();
    const filtered = pageItems.filter((item) => {
      const catOk = state.catFilter === 'todos' || item.categoria === state.catFilter;
      const textOk =
        !q ||
        (item.titulo || '').toLowerCase().includes(q) ||
        (item.subtitulo || '').toLowerCase().includes(q) ||
        (item.descricao || '').toLowerCase().includes(q) ||
        (item.cidade || '').toLowerCase().includes(q);
      return catOk && textOk;
    });

    if (filtered.length === 0) {
      cardsGrid.innerHTML = `
        <div class="empty-state">
          <strong>Nenhum projeto encontrado nesta página.</strong>
          <span>Clique em "+ Adicionar Projeto" acima para enviar a primeira foto.</span>
        </div>
      `;
      return;
    }

    cardsGrid.innerHTML = filtered
      .map((item) => {
        const tags = Array.isArray(item.tags) ? item.tags : [];
        return `
          <article class="admin-card${item.ativo ? '' : ' is-hidden-item'}" data-card-id="${item.id}">
            <div class="admin-card-thumb">
              <img src="${escapeHtml(item.imagem_url)}" alt="${escapeHtml(item.titulo)}" loading="lazy">
              <div class="admin-badges">
                <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                  ${item.destaque ? '<span class="status-pill status-pill--featured">★ Destaque</span>' : ''}
                  ${!item.ativo ? '<span class="status-pill status-pill--hidden">Oculto</span>' : ''}
                </div>
                <span class="status-pill status-pill--order">#${item.ordem}</span>
              </div>
            </div>
            <div class="admin-card-body">
              <div class="admin-card-kicker">
                <span>${escapeHtml(item.categoria_label)}</span>
                <span>${escapeHtml(item.cidade || 'Ipatinga · MG')}</span>
              </div>
              <h3>${escapeHtml(item.titulo)}</h3>
              ${item.subtitulo ? `<div class="admin-card-sub">${escapeHtml(item.subtitulo)}</div>` : ''}
              <p class="admin-card-desc">${escapeHtml(item.descricao || 'Sem descrição cadastrada.')}</p>
              ${
                tags.length > 0
                  ? `<div style="display:flex; flex-wrap:wrap; gap:0.35rem; margin-top:auto; padding-top:0.4rem;">${tags
                      .slice(0, 4)
                      .map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`)
                      .join('')}</div>`
                  : ''
              }
            </div>
            <div class="admin-card-actions">
              <button type="button" class="icon-action-btn icon-action-btn--primary" data-action="edit" data-id="${item.id}">
                Editar
              </button>
              <button type="button" class="icon-action-btn icon-action-btn--star${item.destaque ? ' is-active' : ''}" data-action="featured" data-id="${item.id}" title="Alternar projeto em destaque">
                ${item.destaque ? '★ Destaque' : '☆ Destacar'}
              </button>
              <button type="button" class="icon-action-btn" data-action="toggle" data-id="${item.id}" title="Ocultar ou exibir no site">
                ${item.ativo ? 'Ocultar' : 'Exibir'}
              </button>
              <button type="button" class="icon-action-btn icon-action-btn--danger" data-action="delete" data-id="${item.id}">
                Excluir
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  cardsGrid.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const item = state.items.find((i) => i.id === id);
    if (!item) return;

    const action = btn.dataset.action;
    if (action === 'edit') {
      openEditor(item);
    } else if (action === 'featured') {
      const nextVal = !item.destaque;
      const { error } = await supabase
        .from('portfolio_itens')
        .update({ destaque: nextVal })
        .eq('id', id);
      if (error) return showToast('Erro ao atualizar destaque: ' + error.message, true);
      showToast(nextVal ? 'Projeto marcado como Destaque!' : 'Destaque removido.');
      await loadAllData();
    } else if (action === 'toggle') {
      const nextVal = !item.ativo;
      const { error } = await supabase
        .from('portfolio_itens')
        .update({ ativo: nextVal })
        .eq('id', id);
      if (error) return showToast('Erro ao alterar visibilidade: ' + error.message, true);
      showToast(nextVal ? 'Projeto visível no site!' : 'Projeto ocultado do site.');
      await loadAllData();
    } else if (action === 'delete') {
      openDeleteConfirm(item);
    }
  });

  searchInput.addEventListener('input', () => {
    state.search = searchInput.value.trim();
    renderPortfolioCards();
  });

  catFilterSelect.addEventListener('change', () => {
    state.catFilter = catFilterSelect.value;
    renderPortfolioCards();
  });

  /* --------------------------------------------------------------------------
     Leads / Orçamentos Management
     -------------------------------------------------------------------------- */
  function renderLeads() {
    if (state.leads.length === 0) {
      leadsList.innerHTML = `
        <div class="empty-state">
          <strong>Nenhum orçamento recebido ainda.</strong>
          <span>Assim que um cliente preencher o formulário de contato no site, ele aparecerá aqui.</span>
        </div>
      `;
      return;
    }

    const statuses = [
      { value: 'novo', label: 'Novo' },
      { value: 'em_atendimento', label: 'Em atendimento' },
      { value: 'orcado', label: 'Orçado' },
      { value: 'fechado', label: 'Fechado' },
      { value: 'arquivado', label: 'Arquivado' },
    ];

    leadsList.innerHTML = state.leads
      .map((lead) => {
        const dateStr = new Date(lead.created_at).toLocaleString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
        const cleanPhone = (lead.telefone || '').replace(/\D/g, '');
        const waPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
        const waMsg = encodeURIComponent(
          `Olá ${lead.nome}! Recebemos sua solicitação de orçamento na Valegráfica sobre "${lead.servico}". Como podemos te ajudar?`
        );

        return `
          <article class="lead-card">
            <div>
              <div class="lead-meta">
                <span class="tag-chip">${escapeHtml(lead.origem)}</span>
                <span>${escapeHtml(dateStr)}</span>
                <span>${escapeHtml(lead.cidade || 'Ipatinga')}</span>
              </div>
              <h3 style="font-size: 1.12rem; margin-bottom: 0.25rem;">
                ${escapeHtml(lead.nome)} — <span style="color: var(--accent);">${escapeHtml(lead.servico)}</span>
              </h3>
              <p style="font-size: 0.9rem; color: var(--ink-secondary); margin-bottom: 0.35rem;">
                <strong>WhatsApp/Tel:</strong> ${escapeHtml(lead.telefone)}
              </p>
              ${
                lead.detalhes
                  ? `<p style="font-size: 0.88rem; color: var(--ink-muted);">${escapeHtml(lead.detalhes)}</p>`
                  : ''
              }
            </div>
            <div class="lead-actions">
              <select class="form-select" style="width: auto; padding: 0.52rem 0.8rem; font-size: 0.86rem;" data-lead-status="${lead.id}">
                ${statuses
                  .map(
                    (s) =>
                      `<option value="${s.value}"${lead.status === s.value ? ' selected' : ''}>${s.label}</option>`
                  )
                  .join('')}
              </select>
              ${
                cleanPhone.length >= 10
                  ? `<a href="https://wa.me/${waPhone}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">Responder WhatsApp</a>`
                  : ''
              }
            </div>
          </article>
        `;
      })
      .join('');
  }

  leadsList.addEventListener('change', async (e) => {
    const sel = e.target.closest('[data-lead-status]');
    if (!sel) return;
    const id = Number(sel.dataset.leadStatus);
    const { error } = await supabase
      .from('orcamentos')
      .update({ status: sel.value })
      .eq('id', id);

    if (error) {
      showToast('Erro ao atualizar status: ' + error.message, true);
    } else {
      const lead = state.leads.find((l) => l.id === id);
      if (lead) lead.status = sel.value;
      updateSidebarCounts();
      showToast('Status do orçamento atualizado!');
    }
  });

  /* --------------------------------------------------------------------------
     Project Editor Modal (Create / Edit + Image Upload with Compression)
     -------------------------------------------------------------------------- */
  function syncEditorPageFields(pageKey, selectedCat = null) {
    const cfg = PAGE_CONFIG[pageKey] || PAGE_CONFIG.envelopamento;
    labelSubtitulo.textContent = cfg.labelSubtitulo;
    labelMaterial.textContent = cfg.labelMaterial;
    fieldCategoria.innerHTML = cfg.categories
      .map((c) => `<option value="${c.value}">${escapeHtml(c.label)}</option>`)
      .join('');
    if (selectedCat && cfg.categories.some((c) => c.value === selectedCat)) {
      fieldCategoria.value = selectedCat;
    }
  }

  fieldPagina.addEventListener('change', () => {
    syncEditorPageFields(fieldPagina.value);
  });

  function setPreviewImage(url) {
    if (url) {
      uploadPreview.innerHTML = `<img src="${escapeHtml(url)}" alt="Pré-visualização">`;
    } else {
      uploadPreview.innerHTML = '<span>Nenhuma foto selecionada</span>';
    }
  }

  function openEditor(item = null) {
    state.editingId = item ? item.id : null;
    editorTitle.textContent = item ? 'Editar Projeto' : 'Adicionar Novo Projeto';
    uploadStatus.textContent = 'Formatos aceitos: JPG, PNG ou WebP (otimizado automaticamente).';

    const pageKey = item ? item.pagina : state.activeTab === 'orcamentos' ? 'envelopamento' : state.activeTab;
    fieldPagina.value = pageKey;
    syncEditorPageFields(pageKey, item ? item.categoria : null);

    fieldTitulo.value = item ? item.titulo : '';
    fieldSubtitulo.value = item ? item.subtitulo || '' : '';
    fieldMaterial.value = item ? item.material || '' : '';
    fieldCidade.value = item ? item.cidade || 'Ipatinga · MG' : 'Ipatinga · MG';
    fieldDescricao.value = item ? item.descricao || '' : '';
    fieldTags.value = item && Array.isArray(item.tags) ? item.tags.join(', ') : '';
    fieldOrdem.value = item ? item.ordem : state.items.filter((i) => i.pagina === pageKey).length + 1;
    fieldImagemUrl.value = item ? item.imagem_url : '';
    fieldDestaque.checked = item ? Boolean(item.destaque) : false;
    fieldAtivo.checked = item ? Boolean(item.ativo) : true;
    fileInput.value = '';

    setPreviewImage(fieldImagemUrl.value);
    editorModal.classList.add('is-open');
    editorModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeEditor() {
    editorModal.classList.remove('is-open');
    editorModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  btnAddProject.addEventListener('click', () => openEditor(null));
  document.querySelectorAll('[data-close-editor]').forEach((btn) =>
    btn.addEventListener('click', closeEditor)
  );
  editorModal.addEventListener('click', (e) => {
    if (e.target === editorModal) closeEditor();
  });

  fieldImagemUrl.addEventListener('input', () => {
    setPreviewImage(fieldImagemUrl.value.trim());
  });

  // Compress & resize photo on client before uploading to Supabase Storage
  function optimizeImageFile(file, maxWidth = 1600, quality = 0.86) {
    return new Promise((resolve) => {
      if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
        resolve(file);
        return;
      }
      const img = new Image();
      const reader = new FileReader();
      reader.onload = (ev) => {
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          canvas.toBlob(
            (blob) => {
              if (!blob) return resolve(file);
              const ext = outMime === 'image/png' ? 'png' : 'jpg';
              resolve(new File([blob], `photo.${ext}`, { type: outMime }));
            },
            outMime,
            quality
          );
        };
        img.onerror = () => resolve(file);
        img.src = ev.target.result;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  }

  async function handleFileUpload(rawFile) {
    if (!rawFile) return;
    if (!rawFile.type.startsWith('image/')) {
      showToast('Selecione um arquivo de imagem (JPG, PNG ou WebP).', true);
      return;
    }

    uploadStatus.textContent = 'Otimizando e enviando foto para a nuvem...';
    btnSaveProject.disabled = true;

    try {
      const file = await optimizeImageFile(rawFile);
      const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      const folder = fieldPagina.value || 'geral';
      const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('portfolio')
        .upload(filePath, file, { contentType: file.type, upsert: true });

      if (uploadError) throw uploadError;

      const { data: pubData } = supabase.storage.from('portfolio').getPublicUrl(filePath);
      fieldImagemUrl.value = pubData.publicUrl;
      setPreviewImage(pubData.publicUrl);
      uploadStatus.textContent = 'Foto enviada com sucesso! Clique em "Salvar Projeto" para publicar.';
      showToast('Foto enviada com sucesso!');
    } catch (err) {
      console.error(err);
      uploadStatus.textContent = 'Erro ao enviar foto: ' + (err.message || 'tente novamente.');
      showToast('Erro no upload da foto.', true);
    } finally {
      btnSaveProject.disabled = false;
    }
  }

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) {
      handleFileUpload(fileInput.files[0]);
    }
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    uploadZone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadZone.classList.add('is-dragover');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    uploadZone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadZone.classList.remove('is-dragover');
    });
  });

  uploadZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileUpload(file);
  });

  editorForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const imgUrl = fieldImagemUrl.value.trim();
    if (!imgUrl) {
      showToast('Envie uma foto ou informe o caminho da imagem antes de salvar.', true);
      return;
    }

    const pageKey = fieldPagina.value;
    const catValue = fieldCategoria.value;
    const catObj = PAGE_CONFIG[pageKey].categories.find((c) => c.value === catValue);
    const tagsArr = fieldTags.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);

    const payload = {
      pagina: pageKey,
      categoria: catValue,
      categoria_label: catObj ? catObj.label : catValue,
      titulo: fieldTitulo.value.trim(),
      subtitulo: fieldSubtitulo.value.trim(),
      material: fieldMaterial.value.trim(),
      cidade: fieldCidade.value.trim() || 'Ipatinga · MG',
      descricao: fieldDescricao.value.trim(),
      tags: tagsArr,
      imagem_url: imgUrl,
      destaque: fieldDestaque.checked,
      ordem: parseInt(fieldOrdem.value, 10) || 100,
      ativo: fieldAtivo.checked,
    };

    btnSaveProject.disabled = true;
    btnSaveProject.textContent = 'Salvando...';

    try {
      let error;
      if (state.editingId) {
        ({ error } = await supabase
          .from('portfolio_itens')
          .update(payload)
          .eq('id', state.editingId));
      } else {
        ({ error } = await supabase.from('portfolio_itens').insert(payload));
      }

      if (error) throw error;

      closeEditor();
      state.activeTab = pageKey;
      showToast(state.editingId ? 'Projeto atualizado no site!' : 'Novo projeto publicado no site!');
      await loadAllData();
      setActiveTab(pageKey);
    } catch (err) {
      showToast('Erro ao salvar projeto: ' + (err.message || err), true);
    } finally {
      btnSaveProject.disabled = false;
      btnSaveProject.textContent = 'Salvar Projeto';
    }
  });

  /* --------------------------------------------------------------------------
     Delete Confirmation Modal
     -------------------------------------------------------------------------- */
  function openDeleteConfirm(item) {
    state.deletingItem = item;
    deleteItemTitle.textContent = item.titulo;
    deleteModal.classList.add('is-open');
    deleteModal.setAttribute('aria-hidden', 'false');
  }

  function closeDeleteConfirm() {
    state.deletingItem = null;
    deleteModal.classList.remove('is-open');
    deleteModal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-close-delete]').forEach((btn) =>
    btn.addEventListener('click', closeDeleteConfirm)
  );
  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteConfirm();
  });

  btnConfirmDelete.addEventListener('click', async () => {
    if (!state.deletingItem) return;
    const target = state.deletingItem;
    btnConfirmDelete.disabled = true;
    btnConfirmDelete.textContent = 'Excluindo...';

    try {
      const { error } = await supabase.from('portfolio_itens').delete().eq('id', target.id);
      if (error) throw error;

      // Also delete from Supabase Storage if hosted inside our portfolio bucket
      const marker = '/storage/v1/object/public/portfolio/';
      if (target.imagem_url && target.imagem_url.includes(marker)) {
        const storagePath = target.imagem_url.split(marker)[1];
        if (storagePath) {
          await supabase.storage.from('portfolio').remove([storagePath]);
        }
      }

      closeDeleteConfirm();
      showToast('Projeto excluído com sucesso.');
      await loadAllData();
    } catch (err) {
      showToast('Erro ao excluir: ' + (err.message || err), true);
    } finally {
      btnConfirmDelete.disabled = false;
      btnConfirmDelete.textContent = 'Sim, Excluir';
    }
  });

  /* --------------------------------------------------------------------------
     Mobile Sidebar Drawer
     -------------------------------------------------------------------------- */
  function openMobileSidebar() {
    sidebar.classList.add('is-open');
    sidebarBackdrop.classList.add('is-open');
  }

  function closeMobileSidebar() {
    sidebar.classList.remove('is-open');
    sidebarBackdrop.classList.remove('is-open');
  }

  document.getElementById('btn-mobile-sidebar').addEventListener('click', openMobileSidebar);
  sidebarBackdrop.addEventListener('click', closeMobileSidebar);

  /* --------------------------------------------------------------------------
     Boot Session Check
     -------------------------------------------------------------------------- */
  (async function init() {
    const { data } = await supabase.auth.getSession();
    if (data?.session?.user) {
      await handleSignedIn(data.session.user);
    }
  })();
})();
