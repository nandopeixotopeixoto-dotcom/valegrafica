/* ==========================================================================
   Valegráfica — Complete Admin Command Center (Supabase Auth + DB + Storage)
   Dashboard, Bulk Photo Upload, Reorder, Multi-Select, CRM + CSV & Site Config
   ========================================================================== */

(function () {
  'use strict';

  const SUPABASE_URL = 'https://gyzedelstkkwczzddsas.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Bb0di-iRPxV916nTZC2rmw_GzjscpB_';

  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  const PAGE_CONFIG = {
    dashboard: {
      title: 'Visão Geral',
      sub: 'Resumo completo do site, portfólio e orçamentos em tempo real.',
      publicUrl: 'index.html',
    },
    envelopamento: {
      title: 'Envelopamento de Veículos',
      sub: 'Gerencie fotos, ordem, destaque e categorias da página Envelopamento.',
      publicUrl: 'envelopamento.html',
      labelSubtitulo: 'Veículo (ex.: Picape Cabine Dupla, Fiorino)',
      labelMaterial: 'Material / Película (ex.: Vinil Cast + Laminação UV)',
      categories: [
        { value: 'frotas', label: 'Frotas Comerciais' },
        { value: 'troca-cor', label: 'Troca de Cor' },
        { value: 'detalhes', label: 'Acabamento & Detalhes' },
      ],
    },
    geladeiras: {
      title: 'Envelopamento de Geladeiras',
      sub: 'Gerencie fotos de geladeiras, frigobares, cervejeiras e freezers comerciais.',
      publicUrl: 'envelopamento-geladeiras.html',
      labelSubtitulo: 'Modelo (ex.: Geladeira Duplex 400L, Frigobar)',
      labelMaterial: 'Película (ex.: Vinil Aço Inox Escovado, Preto Fosco)',
      categories: [
        { value: 'inox', label: 'Inox Escovado' },
        { value: 'cores-solidas', label: 'Cores Sólidas & Fosco' },
        { value: 'personalizadas', label: 'Personalizadas & Retrô' },
        { value: 'comercial', label: 'Comercial & Cervejeiras' },
      ],
    },
    papel_de_parede: {
      title: 'Papel de Parede Sob Medida',
      sub: 'Gerencie fotos, ordem, destaque e categorias da página Papel de Parede.',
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
      sub: 'Gerencie fotos, ordem, destaque e categorias da página Logomarcas.',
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
      title: 'Orçamentos (CRM)',
      sub: 'Acompanhe clientes, registre valores orçados, anotações e exporte para Excel.',
      publicUrl: 'contato.html',
    },
    configuracoes: {
      title: 'Configurações do Site',
      sub: 'Altere WhatsApp, e-mail, horário e textos da Home em tempo real.',
      publicUrl: 'index.html',
    },
  };

  const state = {
    user: null,
    activeTab: 'dashboard',
    items: [],
    leads: [],
    siteConfig: null,
    search: '',
    catFilter: 'todos',
    statusFilter: 'todos',
    leadsSearch: '',
    leadsStatusFilter: 'todos',
    selectedIds: new Set(),
    editingId: null,
    deleteAction: null,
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
  const btnBulkUpload = document.getElementById('btn-bulk-upload');
  const btnExportCsv = document.getElementById('btn-export-csv');
  const btnRefresh = document.getElementById('btn-refresh');

  const dashboardSection = document.getElementById('dashboard-section');
  const portfolioSection = document.getElementById('portfolio-section');
  const leadsSection = document.getElementById('leads-section');
  const settingsSection = document.getElementById('settings-section');

  const dashBars = document.getElementById('dash-bars');
  const dashRecentLeads = document.getElementById('dash-recent-leads');
  const cardsGrid = document.getElementById('admin-cards-grid');
  const leadsList = document.getElementById('leads-list');
  const searchInput = document.getElementById('admin-search');
  const catFilterSelect = document.getElementById('admin-cat-filter');
  const statusFilterSelect = document.getElementById('admin-status-filter');
  const bulkBar = document.getElementById('bulk-bar');
  const bulkCountEl = document.getElementById('bulk-count');

  const leadsSearchInput = document.getElementById('leads-search');
  const leadsStatusSelect = document.getElementById('leads-status-filter');

  const kpi1Label = document.getElementById('kpi-1-label');
  const kpi2Label = document.getElementById('kpi-2-label');
  const kpi3Label = document.getElementById('kpi-3-label');
  const kpi4Label = document.getElementById('kpi-4-label');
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

  // Bulk Upload Modal refs
  const bulkModal = document.getElementById('bulk-modal');
  const bulkForm = document.getElementById('bulk-form');
  const bPagina = document.getElementById('b-pagina');
  const bCategoria = document.getElementById('b-categoria');
  const bCidade = document.getElementById('b-cidade');
  const bFiles = document.getElementById('b-files');
  const bulkProgressWrap = document.getElementById('bulk-progress-wrap');
  const bulkProgressText = document.getElementById('bulk-progress-text');
  const bulkProgressFill = document.getElementById('bulk-progress-fill');
  const btnStartBulk = document.getElementById('btn-start-bulk');

  // Confirm Delete Modal refs
  const deleteModal = document.getElementById('delete-modal');
  const deleteItemTitle = document.getElementById('delete-item-title');
  const btnConfirmDelete = document.getElementById('btn-confirm-delete');

  // Settings form
  const settingsForm = document.getElementById('settings-form');
  const btnSaveSettings = document.getElementById('btn-save-settings');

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
            'Cadastro iniciado! Verifique seu e-mail para confirmar o acesso e depois clique em "Entrar".',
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
     Data Loading (Portfolio + Leads + Site Config)
     -------------------------------------------------------------------------- */
  async function loadAllData() {
    const [pfRes, leadsRes, cfgRes] = await Promise.all([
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
        .limit(200),
      supabase.from('site_config').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (pfRes.error) {
      showToast('Erro ao carregar portfólio: ' + pfRes.error.message, true);
    } else {
      state.items = pfRes.data || [];
    }

    if (!leadsRes.error) {
      state.leads = leadsRes.data || [];
    }

    if (!cfgRes.error && cfgRes.data) {
      state.siteConfig = cfgRes.data;
    }

    updateSidebarCounts();
    renderActiveTab();
  }

  btnRefresh.addEventListener('click', async () => {
    await loadAllData();
    showToast('Dados atualizados!');
  });

  function updateSidebarCounts() {
    const counts = {
      envelopamento: state.items.filter((i) => i.pagina === 'envelopamento').length,
      geladeiras: state.items.filter((i) => i.pagina === 'geladeiras').length,
      papel_de_parede: state.items.filter((i) => i.pagina === 'papel_de_parede').length,
      logomarcas: state.items.filter((i) => i.pagina === 'logomarcas').length,
      novosLeads: state.leads.filter((l) => l.status === 'novo').length,
    };

    document.getElementById('count-envelopamento').textContent = counts.envelopamento;
    document.getElementById('count-geladeiras').textContent = counts.geladeiras;
    document.getElementById('count-papel_de_parede').textContent = counts.papel_de_parede;
    document.getElementById('count-logomarcas').textContent = counts.logomarcas;
    document.getElementById('count-orcamentos').textContent = counts.novosLeads;
  }

  /* --------------------------------------------------------------------------
     Navigation & Tab Rendering
     -------------------------------------------------------------------------- */
  function setActiveTab(tabKey) {
    state.activeTab = tabKey;
    state.search = '';
    state.catFilter = 'todos';
    state.statusFilter = 'todos';
    state.selectedIds.clear();
    if (searchInput) searchInput.value = '';
    if (statusFilterSelect) statusFilterSelect.value = 'todos';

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

    const isDash = state.activeTab === 'dashboard';
    const isLeads = state.activeTab === 'orcamentos';
    const isSettings = state.activeTab === 'configuracoes';
    const isPortfolio = !isDash && !isLeads && !isSettings;

    dashboardSection.style.display = isDash ? 'grid' : 'none';
    portfolioSection.style.display = isPortfolio ? 'grid' : 'none';
    leadsSection.style.display = isLeads ? 'grid' : 'none';
    settingsSection.style.display = isSettings ? 'block' : 'none';

    btnAddProject.style.display = isPortfolio || isDash ? 'inline-flex' : 'none';
    btnBulkUpload.style.display = isPortfolio ? 'inline-flex' : 'none';
    btnExportCsv.style.display = isLeads ? 'inline-flex' : 'none';

    if (isDash) {
      renderDashboard();
    } else if (isPortfolio) {
      populateCategoryFilter(state.activeTab);
      renderPortfolioCards();
    } else if (isLeads) {
      renderLeads();
    } else if (isSettings) {
      renderSettings();
    }
  }

  /* --------------------------------------------------------------------------
     1. Executive Dashboard
     -------------------------------------------------------------------------- */
  function renderDashboard() {
    const totalItems = state.items.length;
    const activeItems = state.items.filter((i) => i.ativo).length;
    const closedLeads = state.leads.filter((l) => l.status === 'fechado').length;
    const newLeads = state.leads.filter((l) => l.status === 'novo').length;

    kpi1Label.textContent = 'Total de Fotos';
    kpi2Label.textContent = 'Fotos Visíveis';
    kpi3Label.textContent = 'Orçamentos Fechados';
    kpi4Label.textContent = 'Orçamentos Novos';

    kpiTotal.textContent = totalItems;
    kpiActive.textContent = activeItems;
    kpiFeatured.textContent = closedLeads;
    kpiLeads.textContent = newLeads;

    const pages = [
      { key: 'envelopamento', label: 'Envelopamento de Veículos' },
      { key: 'geladeiras', label: 'Envelopamento de Geladeiras' },
      { key: 'papel_de_parede', label: 'Papel de Parede Sob Medida' },
      { key: 'logomarcas', label: 'Criação de Logomarcas' },
    ];
    const maxCount = Math.max(1, ...pages.map((p) => state.items.filter((i) => i.pagina === p.key).length));

    dashBars.innerHTML = pages
      .map((p) => {
        const cnt = state.items.filter((i) => i.pagina === p.key).length;
        const pct = Math.round((cnt / maxCount) * 100);
        return `
          <div class="bar-row">
            <div class="bar-row-head">
              <span>${p.label}</span>
              <span>${cnt} ${cnt === 1 ? 'foto' : 'fotos'}</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${pct}%;"></div>
            </div>
          </div>
        `;
      })
      .join('');

    const recent = state.leads.slice(0, 5);
    if (recent.length === 0) {
      dashRecentLeads.innerHTML =
        '<p style="color: var(--ink-muted); font-size: 0.9rem;">Nenhum orçamento recebido ainda. Quando um cliente preencher a página de Contato, ele aparecerá aqui.</p>';
    } else {
      dashRecentLeads.innerHTML = recent
        .map((l) => {
          const dt = new Date(l.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
          return `
            <div style="padding: 0.85rem 1rem; border-radius: 10px; background: #F8FAFC; border: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; gap: 0.75rem;">
              <div>
                <strong style="font-size: 0.92rem; display: block;">${escapeHtml(l.nome)}</strong>
                <span style="font-size: 0.8rem; color: var(--ink-muted);">${escapeHtml(l.servico)} · ${escapeHtml(l.cidade || 'Ipatinga')}</span>
              </div>
              <div style="text-align: right;">
                <span class="tag-chip">${escapeHtml(l.status)}</span>
                <div style="font-size: 0.74rem; color: var(--ink-muted); margin-top: 2px;">${dt}</div>
              </div>
            </div>
          `;
        })
        .join('');
    }
  }

  document.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPage = btn.dataset.quickAdd;
      setActiveTab(targetPage);
      openEditor(null, targetPage);
    });
  });

  document.querySelectorAll('[data-quick-bulk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openBulkModal(btn.dataset.quickBulk || 'envelopamento');
    });
  });

  /* --------------------------------------------------------------------------
     2. Portfolio Cards (Clean Photo + Reorder + Multi-Select + Quick Actions)
     -------------------------------------------------------------------------- */
  function populateCategoryFilter(pageKey) {
    const cats = PAGE_CONFIG[pageKey].categories;
    catFilterSelect.innerHTML =
      '<option value="todos">Todas as categorias</option>' +
      cats.map((c) => `<option value="${c.value}">${escapeHtml(c.label)}</option>`).join('');
    catFilterSelect.value = state.catFilter;
  }

  function updateBulkBar() {
    const count = state.selectedIds.size;
    bulkBar.classList.toggle('is-visible', count > 0);
    bulkCountEl.textContent = count === 1 ? '1 foto selecionada' : `${count} fotos selecionadas`;
  }

  function renderPortfolioCards() {
    const pageItems = state.items.filter((i) => i.pagina === state.activeTab);

    kpi1Label.textContent = 'Fotos na Página';
    kpi2Label.textContent = 'Visíveis no Site';
    kpi3Label.textContent = 'Em Destaque ★';
    kpi4Label.textContent = 'Orçamentos Novos';

    kpiTotal.textContent = pageItems.length;
    kpiActive.textContent = pageItems.filter((i) => i.ativo).length;
    kpiFeatured.textContent = pageItems.filter((i) => i.destaque).length;
    kpiLeads.textContent = state.leads.filter((l) => l.status === 'novo').length;

    const q = state.search.toLowerCase();
    const filtered = pageItems.filter((item) => {
      const catOk = state.catFilter === 'todos' || item.categoria === state.catFilter;
      const statusOk =
        state.statusFilter === 'todos' ||
        (state.statusFilter === 'visiveis' && item.ativo) ||
        (state.statusFilter === 'ocultos' && !item.ativo) ||
        (state.statusFilter === 'destaque' && item.destaque);
      const textOk =
        !q ||
        (item.titulo || '').toLowerCase().includes(q) ||
        (item.subtitulo || '').toLowerCase().includes(q) ||
        (item.descricao || '').toLowerCase().includes(q) ||
        (item.cidade || '').toLowerCase().includes(q);
      return catOk && statusOk && textOk;
    });

    updateBulkBar();

    if (filtered.length === 0) {
      cardsGrid.innerHTML = `
        <div class="empty-state">
          <strong>Nenhuma foto encontrada com estes filtros.</strong>
          <span>Clique em "+ Adicionar Foto" ou "+ Várias Fotos" acima para enviar novas imagens.</span>
        </div>
      `;
      return;
    }

    cardsGrid.innerHTML = filtered
      .map((item) => {
        const isChecked = state.selectedIds.has(item.id);
        return `
          <article class="admin-card${item.ativo ? '' : ' is-hidden-item'}${isChecked ? ' is-selected' : ''}" data-card-id="${item.id}" title="${escapeHtml(item.titulo)}">
            <div class="admin-card-thumb">
              <img src="${escapeHtml(item.imagem_url)}" alt="${escapeHtml(item.titulo)}" loading="lazy">
              <div class="admin-badges">
                <div style="display:flex; gap:0.4rem; align-items:center; flex-wrap:wrap;">
                  <label class="card-select-check" title="Selecionar para ação em lote">
                    <input type="checkbox" data-select-id="${item.id}"${isChecked ? ' checked' : ''}>
                  </label>
                  ${item.destaque ? '<span class="status-pill status-pill--featured">★ Destaque</span>' : ''}
                  ${!item.ativo ? '<span class="status-pill status-pill--hidden">Oculto</span>' : ''}
                </div>
                <span class="status-pill status-pill--order">#${item.ordem}</span>
              </div>
            </div>
            <div class="admin-card-actions">
              <div class="order-arrows">
                <button type="button" class="order-btn" data-action="move-up" data-id="${item.id}" title="Mover para frente (ordem menor)">◀</button>
                <button type="button" class="order-btn" data-action="move-down" data-id="${item.id}" title="Mover para trás (ordem maior)">▶</button>
              </div>
              <button type="button" class="icon-action-btn icon-action-btn--primary" data-action="edit" data-id="${item.id}">
                Editar
              </button>
              <button type="button" class="icon-action-btn icon-action-btn--star${item.destaque ? ' is-active' : ''}" data-action="featured" data-id="${item.id}" title="Alternar destaque">
                ${item.destaque ? '★' : '☆'}
              </button>
              <button type="button" class="icon-action-btn" data-action="toggle" data-id="${item.id}">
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

  cardsGrid.addEventListener('change', (e) => {
    const cb = e.target.closest('[data-select-id]');
    if (!cb) return;
    const id = Number(cb.dataset.selectId);
    if (cb.checked) state.selectedIds.add(id);
    else state.selectedIds.delete(id);
    const card = cb.closest('.admin-card');
    if (card) card.classList.toggle('is-selected', cb.checked);
    updateBulkBar();
  });

  cardsGrid.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const item = state.items.find((i) => i.id === id);
    if (!item) return;

    const action = btn.dataset.action;
    if (action === 'edit') {
      openEditor(item);
    } else if (action === 'move-up' || action === 'move-down') {
      const nextOrder = Math.max(1, (item.ordem || 1) + (action === 'move-up' ? -1 : 1));
      const { error } = await supabase
        .from('portfolio_itens')
        .update({ ordem: nextOrder })
        .eq('id', id);
      if (error) return showToast('Erro ao reordenar: ' + error.message, true);
      showToast(`Ordem atualizada para #${nextOrder}`);
      await loadAllData();
    } else if (action === 'featured') {
      const nextVal = !item.destaque;
      const { error } = await supabase
        .from('portfolio_itens')
        .update({ destaque: nextVal })
        .eq('id', id);
      if (error) return showToast('Erro ao atualizar destaque: ' + error.message, true);
      showToast(nextVal ? 'Foto marcada como Destaque ★!' : 'Destaque removido.');
      await loadAllData();
    } else if (action === 'toggle') {
      const nextVal = !item.ativo;
      const { error } = await supabase
        .from('portfolio_itens')
        .update({ ativo: nextVal })
        .eq('id', id);
      if (error) return showToast('Erro ao alterar visibilidade: ' + error.message, true);
      showToast(nextVal ? 'Foto visível no site!' : 'Foto ocultada do site.');
      await loadAllData();
    } else if (action === 'delete') {
      openDeleteConfirm(item.titulo, async () => {
        await deletePortfolioIds([item.id]);
      });
    }
  });

  async function deletePortfolioIds(ids) {
    const targets = state.items.filter((i) => ids.includes(i.id));
    const { error } = await supabase.from('portfolio_itens').delete().in('id', ids);
    if (error) throw error;

    const marker = '/storage/v1/object/public/portfolio/';
    const storagePaths = targets
      .filter((t) => t.imagem_url && t.imagem_url.includes(marker))
      .map((t) => t.imagem_url.split(marker)[1])
      .filter(Boolean);

    if (storagePaths.length > 0) {
      await supabase.storage.from('portfolio').remove(storagePaths);
    }
    state.selectedIds.clear();
  }

  document.querySelectorAll('[data-bulk-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const act = btn.dataset.bulkAction;
      const ids = Array.from(state.selectedIds);
      if (act === 'clear') {
        state.selectedIds.clear();
        renderPortfolioCards();
        return;
      }
      if (ids.length === 0) return;

      if (act === 'show' || act === 'hide') {
        const { error } = await supabase
          .from('portfolio_itens')
          .update({ ativo: act === 'show' })
          .in('id', ids);
        if (error) return showToast('Erro na ação em lote: ' + error.message, true);
        state.selectedIds.clear();
        showToast(act === 'show' ? 'Fotos exibidas no site!' : 'Fotos ocultadas do site!');
        await loadAllData();
      } else if (act === 'delete') {
        openDeleteConfirm(`${ids.length} fotos selecionadas`, async () => {
          await deletePortfolioIds(ids);
        });
      }
    });
  });

  searchInput.addEventListener('input', () => {
    state.search = searchInput.value.trim();
    renderPortfolioCards();
  });

  catFilterSelect.addEventListener('change', () => {
    state.catFilter = catFilterSelect.value;
    renderPortfolioCards();
  });

  statusFilterSelect.addEventListener('change', () => {
    state.statusFilter = statusFilterSelect.value;
    renderPortfolioCards();
  });

  /* --------------------------------------------------------------------------
     3. CRM Leads (Search, Filter, Quoted Value, Notes, Delete & CSV Export)
     -------------------------------------------------------------------------- */
  function renderLeads() {
    kpi1Label.textContent = 'Total de Orçamentos';
    kpi2Label.textContent = 'Em Atendimento / Orçados';
    kpi3Label.textContent = 'Fechados';
    kpi4Label.textContent = 'Novos';

    kpiTotal.textContent = state.leads.length;
    kpiActive.textContent = state.leads.filter((l) => l.status === 'em_atendimento' || l.status === 'orcado').length;
    kpiFeatured.textContent = state.leads.filter((l) => l.status === 'fechado').length;
    kpiLeads.textContent = state.leads.filter((l) => l.status === 'novo').length;

    const q = state.leadsSearch.toLowerCase();
    const filtered = state.leads.filter((l) => {
      const stOk = state.leadsStatusFilter === 'todos' || l.status === state.leadsStatusFilter;
      const txtOk =
        !q ||
        (l.nome || '').toLowerCase().includes(q) ||
        (l.telefone || '').toLowerCase().includes(q) ||
        (l.cidade || '').toLowerCase().includes(q) ||
        (l.servico || '').toLowerCase().includes(q);
      return stOk && txtOk;
    });

    if (filtered.length === 0) {
      leadsList.innerHTML = `
        <div class="empty-state">
          <strong>Nenhum orçamento encontrado.</strong>
          <span>Os contatos enviados pelo formulário do site aparecerão automaticamente aqui.</span>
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

    leadsList.innerHTML = filtered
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
          <article class="lead-card-full" data-lead-card="${lead.id}">
            <div class="lead-top">
              <div>
                <div class="lead-meta">
                  <span class="tag-chip">${escapeHtml(lead.origem)}</span>
                  <span>${escapeHtml(dateStr)}</span>
                  <span>${escapeHtml(lead.cidade || 'Ipatinga')}</span>
                </div>
                <h3 style="font-size: 1.12rem; margin-bottom: 0.2rem;">
                  ${escapeHtml(lead.nome)} — <span style="color: var(--accent);">${escapeHtml(lead.servico)}</span>
                </h3>
                <p style="font-size: 0.9rem; color: var(--ink-secondary); margin-bottom: 0.3rem;">
                  <strong>WhatsApp/Tel:</strong> ${escapeHtml(lead.telefone)}
                </p>
                ${
                  lead.detalhes
                    ? `<p style="font-size: 0.88rem; color: var(--ink-muted);">${escapeHtml(lead.detalhes)}</p>`
                    : ''
                }
              </div>

              <div class="lead-actions">
                <select class="form-select" style="width: auto; padding: 0.5rem 0.78rem; font-size: 0.86rem;" data-lead-status="${lead.id}">
                  ${statuses
                    .map(
                      (s) =>
                        `<option value="${s.value}"${lead.status === s.value ? ' selected' : ''}>${s.label}</option>`
                    )
                    .join('')}
                </select>
                ${
                  cleanPhone.length >= 10
                    ? `<a href="https://wa.me/${waPhone}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">WhatsApp</a>`
                    : ''
                }
                <button type="button" class="icon-action-btn icon-action-btn--danger" style="flex: 0;" data-lead-delete="${lead.id}">Excluir</button>
              </div>
            </div>

            <div class="lead-crm-bar">
              <input type="number" step="0.01" min="0" class="form-input" placeholder="Valor orçado (R$)" value="${lead.valor_orcado ?? ''}" data-lead-val="${lead.id}">
              <input type="text" class="form-input" placeholder="Anotação interna (ex.: veículo agendado p/ quinta 09h)..." value="${escapeHtml(lead.observacoes_internas || '')}" data-lead-note="${lead.id}">
              <button type="button" class="btn btn--dark btn--sm" data-lead-save="${lead.id}">Salvar Nota</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  leadsSearchInput.addEventListener('input', () => {
    state.leadsSearch = leadsSearchInput.value.trim();
    renderLeads();
  });

  leadsStatusSelect.addEventListener('change', () => {
    state.leadsStatusFilter = leadsStatusSelect.value;
    renderLeads();
  });

  leadsList.addEventListener('change', async (e) => {
    const sel = e.target.closest('[data-lead-status]');
    if (!sel) return;
    const id = Number(sel.dataset.leadStatus);
    const { error } = await supabase.from('orcamentos').update({ status: sel.value }).eq('id', id);
    if (error) return showToast('Erro ao atualizar status: ' + error.message, true);
    const lead = state.leads.find((l) => l.id === id);
    if (lead) lead.status = sel.value;
    updateSidebarCounts();
    renderLeads();
    showToast('Status do orçamento atualizado!');
  });

  leadsList.addEventListener('click', async (e) => {
    const saveBtn = e.target.closest('[data-lead-save]');
    if (saveBtn) {
      const id = Number(saveBtn.dataset.leadSave);
      const valInput = leadsList.querySelector(`[data-lead-val="${id}"]`);
      const noteInput = leadsList.querySelector(`[data-lead-note="${id}"]`);
      const valor = valInput && valInput.value !== '' ? parseFloat(valInput.value) : null;
      const obs = noteInput ? noteInput.value.trim() : '';

      saveBtn.disabled = true;
      const { error } = await supabase
        .from('orcamentos')
        .update({ valor_orcado: valor, observacoes_internas: obs })
        .eq('id', id);
      saveBtn.disabled = false;

      if (error) return showToast('Erro ao salvar anotação: ' + error.message, true);
      const lead = state.leads.find((l) => l.id === id);
      if (lead) {
        lead.valor_orcado = valor;
        lead.observacoes_internas = obs;
      }
      showToast('Valor e anotação salvos!');
      return;
    }

    const delBtn = e.target.closest('[data-lead-delete]');
    if (delBtn) {
      const id = Number(delBtn.dataset.leadDelete);
      const lead = state.leads.find((l) => l.id === id);
      openDeleteConfirm(`orçamento de ${lead ? lead.nome : '#' + id}`, async () => {
        const { error } = await supabase.from('orcamentos').delete().eq('id', id);
        if (error) throw error;
      });
    }
  });

  btnExportCsv.addEventListener('click', () => {
    if (state.leads.length === 0) {
      showToast('Não há orçamentos para exportar.', true);
      return;
    }
    const headers = ['Data', 'Origem', 'Nome', 'Telefone', 'Cidade', 'Servico', 'Status', 'Valor_Orcado', 'Detalhes', 'Anotacoes'];
    const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = state.leads.map((l) =>
      [
        new Date(l.created_at).toLocaleString('pt-BR'),
        l.origem,
        l.nome,
        l.telefone,
        l.cidade,
        l.servico,
        l.status,
        l.valor_orcado ?? '',
        l.detalhes ?? '',
        l.observacoes_internas ?? '',
      ]
        .map(csvCell)
        .join(';')
    );
    const csv = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orcamentos-valegrafica-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Planilha CSV exportada!');
  });

  /* --------------------------------------------------------------------------
     4. Live Site Settings
     -------------------------------------------------------------------------- */
  function renderSettings() {
    const c = state.siteConfig || {};
    document.getElementById('cfg-wa-num').value = c.whatsapp_numero || '5531989126504';
    document.getElementById('cfg-wa-fmt').value = c.whatsapp_formatado || '(31) 98912-6504';
    document.getElementById('cfg-email').value = c.email_contato || 'contato@valegrafica.com.br';
    document.getElementById('cfg-horario').value = c.horario_atendimento || 'Seg–Sex 08h às 18h · Sáb 08h às 12h';
    document.getElementById('cfg-instagram').value = c.instagram_url || '';
    document.getElementById('cfg-hero-titulo').value =
      c.hero_titulo || 'Comunicação visual que faz sua marca dominar a paisagem.';
    document.getElementById('cfg-hero-sub').value = c.hero_subtitulo || '';
    document.getElementById('cfg-s1-v').value = c.stat_1_valor || '+1.400';
    document.getElementById('cfg-s1-l').value = c.stat_1_label || 'Veículos e frotas plotados';
    document.getElementById('cfg-s2-v').value = c.stat_2_valor || '1440 DPI';
    document.getElementById('cfg-s2-l').value = c.stat_2_label || 'Impressão Eco-Solvente UV';
    document.getElementById('cfg-s3-v').value = c.stat_3_valor || '4 cidades';
    document.getElementById('cfg-s3-l').value = c.stat_3_label || 'Instalação no Vale do Aço';
  }

  settingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    btnSaveSettings.disabled = true;
    btnSaveSettings.textContent = 'Salvando...';

    const payload = {
      id: 1,
      updated_at: new Date().toISOString(),
      whatsapp_numero: document.getElementById('cfg-wa-num').value.replace(/\D/g, ''),
      whatsapp_formatado: document.getElementById('cfg-wa-fmt').value.trim(),
      email_contato: document.getElementById('cfg-email').value.trim(),
      horario_atendimento: document.getElementById('cfg-horario').value.trim(),
      instagram_url: document.getElementById('cfg-instagram').value.trim(),
      hero_titulo: document.getElementById('cfg-hero-titulo').value.trim(),
      hero_subtitulo: document.getElementById('cfg-hero-sub').value.trim(),
      stat_1_valor: document.getElementById('cfg-s1-v').value.trim(),
      stat_1_label: document.getElementById('cfg-s1-l').value.trim(),
      stat_2_valor: document.getElementById('cfg-s2-v').value.trim(),
      stat_2_label: document.getElementById('cfg-s2-l').value.trim(),
      stat_3_valor: document.getElementById('cfg-s3-v').value.trim(),
      stat_3_label: document.getElementById('cfg-s3-l').value.trim(),
    };

    try {
      const { error } = await supabase.from('site_config').upsert(payload);
      if (error) throw error;
      state.siteConfig = payload;
      showToast('Configurações salvas e aplicadas ao vivo no site!');
    } catch (err) {
      showToast('Erro ao salvar configurações: ' + (err.message || err), true);
    } finally {
      btnSaveSettings.disabled = false;
      btnSaveSettings.textContent = 'Salvar Configurações ao Vivo';
    }
  });

  /* --------------------------------------------------------------------------
     Single Project Editor Modal + Image Optimization
     -------------------------------------------------------------------------- */
  function syncSelectCategories(selectEl, pageKey, selectedCat = null) {
    const cfg = PAGE_CONFIG[pageKey] || PAGE_CONFIG.envelopamento;
    selectEl.innerHTML = cfg.categories
      .map((c) => `<option value="${c.value}">${escapeHtml(c.label)}</option>`)
      .join('');
    if (selectedCat && cfg.categories.some((c) => c.value === selectedCat)) {
      selectEl.value = selectedCat;
    }
  }

  function syncEditorPageFields(pageKey, selectedCat = null) {
    const cfg = PAGE_CONFIG[pageKey] || PAGE_CONFIG.envelopamento;
    labelSubtitulo.textContent = cfg.labelSubtitulo;
    labelMaterial.textContent = cfg.labelMaterial;
    syncSelectCategories(fieldCategoria, pageKey, selectedCat);
  }

  fieldPagina.addEventListener('change', () => syncEditorPageFields(fieldPagina.value));

  function setPreviewImage(url) {
    if (url) {
      uploadPreview.innerHTML = `<img src="${escapeHtml(url)}" alt="Pré-visualização">`;
    } else {
      uploadPreview.innerHTML = '<span>Nenhuma foto selecionada</span>';
    }
  }

  function openEditor(item = null, forcedPage = null) {
    state.editingId = item ? item.id : null;
    editorTitle.textContent = item ? 'Editar Projeto' : 'Adicionar Novo Projeto';
    uploadStatus.textContent = 'Formatos aceitos: JPG, PNG ou WebP (otimizado automaticamente).';

    const pageKey =
      forcedPage ||
      (item
        ? item.pagina
        : ['envelopamento', 'geladeiras', 'papel_de_parede', 'logomarcas'].includes(state.activeTab)
          ? state.activeTab
          : 'envelopamento');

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

  fieldImagemUrl.addEventListener('input', () => setPreviewImage(fieldImagemUrl.value.trim()));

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

  async function uploadPhotoToStorage(rawFile, folder) {
    const file = await optimizeImageFile(rawFile);
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('portfolio')
      .upload(filePath, file, { contentType: file.type, upsert: true });

    if (uploadError) throw uploadError;
    const { data: pubData } = supabase.storage.from('portfolio').getPublicUrl(filePath);
    return pubData.publicUrl;
  }

  async function handleFileUpload(rawFile) {
    if (!rawFile || !rawFile.type.startsWith('image/')) {
      showToast('Selecione um arquivo de imagem (JPG, PNG ou WebP).', true);
      return;
    }

    uploadStatus.textContent = 'Otimizando e enviando foto...';
    btnSaveProject.disabled = true;

    try {
      const url = await uploadPhotoToStorage(rawFile, fieldPagina.value || 'geral');
      fieldImagemUrl.value = url;
      setPreviewImage(url);
      uploadStatus.textContent = 'Foto enviada! Clique em "Salvar Projeto" para publicar.';
      showToast('Foto enviada com sucesso!');
    } catch (err) {
      uploadStatus.textContent = 'Erro ao enviar foto: ' + (err.message || 'tente novamente.');
      showToast('Erro no upload da foto.', true);
    } finally {
      btnSaveProject.disabled = false;
    }
  }

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) handleFileUpload(fileInput.files[0]);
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
        ({ error } = await supabase.from('portfolio_itens').update(payload).eq('id', state.editingId));
      } else {
        ({ error } = await supabase.from('portfolio_itens').insert(payload));
      }
      if (error) throw error;

      closeEditor();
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
     Bulk Multi-Photo Upload Modal
     -------------------------------------------------------------------------- */
  function openBulkModal(pageKey = null) {
    const target =
      pageKey ||
      (['envelopamento', 'geladeiras', 'papel_de_parede', 'logomarcas'].includes(state.activeTab)
        ? state.activeTab
        : 'envelopamento');
    bPagina.value = target;
    syncSelectCategories(bCategoria, target);
    bFiles.value = '';
    bulkProgressWrap.style.display = 'none';
    bulkProgressFill.style.width = '0%';
    bulkModal.classList.add('is-open');
    bulkModal.setAttribute('aria-hidden', 'false');
  }

  function closeBulkModal() {
    bulkModal.classList.remove('is-open');
    bulkModal.setAttribute('aria-hidden', 'true');
  }

  bPagina.addEventListener('change', () => syncSelectCategories(bCategoria, bPagina.value));
  btnBulkUpload.addEventListener('click', () => openBulkModal());
  document.querySelectorAll('[data-close-bulk]').forEach((btn) =>
    btn.addEventListener('click', closeBulkModal)
  );
  bulkModal.addEventListener('click', (e) => {
    if (e.target === bulkModal) closeBulkModal();
  });

  bulkForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const files = Array.from(bFiles.files || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('Selecione pelo menos uma imagem.', true);
      return;
    }

    const pageKey = bPagina.value;
    const catValue = bCategoria.value;
    const catObj = PAGE_CONFIG[pageKey].categories.find((c) => c.value === catValue);
    const cidade = bCidade.value.trim() || 'Ipatinga · MG';
    let baseOrder = state.items.filter((i) => i.pagina === pageKey).length + 1;

    btnStartBulk.disabled = true;
    bulkProgressWrap.style.display = 'grid';

    let okCount = 0;
    try {
      for (let idx = 0; idx < files.length; idx++) {
        const f = files[idx];
        bulkProgressText.textContent = `Enviando foto ${idx + 1} de ${files.length}...`;
        bulkProgressFill.style.width = `${Math.round(((idx + 0.5) / files.length) * 100)}%`;

        const publicUrl = await uploadPhotoToStorage(f, pageKey);
        const cleanTitle = f.name
          .replace(/\.[^.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .trim() || `${catObj ? catObj.label : 'Projeto'} #${baseOrder}`;

        const { error } = await supabase.from('portfolio_itens').insert({
          pagina: pageKey,
          categoria: catValue,
          categoria_label: catObj ? catObj.label : catValue,
          titulo: cleanTitle.slice(0, 120),
          subtitulo: catObj ? catObj.label : '',
          material: '',
          cidade,
          descricao: '',
          tags: [],
          imagem_url: publicUrl,
          destaque: false,
          ordem: baseOrder++,
          ativo: true,
        });
        if (error) throw error;
        okCount++;
        bulkProgressFill.style.width = `${Math.round(((idx + 1) / files.length) * 100)}%`;
      }

      closeBulkModal();
      showToast(`${okCount} fotos enviadas e publicadas no site!`);
      await loadAllData();
      setActiveTab(pageKey);
    } catch (err) {
      showToast(`Erro após ${okCount} fotos: ` + (err.message || err), true);
    } finally {
      btnStartBulk.disabled = false;
    }
  });

  /* --------------------------------------------------------------------------
     Delete Confirmation Modal
     -------------------------------------------------------------------------- */
  function openDeleteConfirm(label, onConfirmFn) {
    state.deleteAction = onConfirmFn;
    deleteItemTitle.textContent = label;
    deleteModal.classList.add('is-open');
    deleteModal.setAttribute('aria-hidden', 'false');
  }

  function closeDeleteConfirm() {
    state.deleteAction = null;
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
    if (!state.deleteAction) return;
    btnConfirmDelete.disabled = true;
    btnConfirmDelete.textContent = 'Excluindo...';

    try {
      await state.deleteAction();
      closeDeleteConfirm();
      showToast('Excluído com sucesso.');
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
