/* ==========================================================================
   Valegráfica — Interactive Scripts & Supabase Integration
   Navigation, Scroll Reveals, FAQ Accordions, Calculators & Lead Storage
   ========================================================================== */

(function () {
  'use strict';

  let WHATSAPP_NUMBER = '5531989126504';
  const SUPABASE_URL = 'https://gyzedelstkkwczzddsas.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Bb0di-iRPxV916nTZC2rmw_GzjscpB_';

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /* 0. Live Site Settings Sync from Supabase (public.site_config) */
  (async function syncSiteConfig() {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/site_config?id=eq.1&select=*`, {
        headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
      });
      if (!res.ok) return;
      const rows = await res.json();
      const cfg = Array.isArray(rows) ? rows[0] : null;
      if (!cfg) return;

      if (cfg.whatsapp_numero) {
        const cleanDigits = cfg.whatsapp_numero.replace(/\D/g, '');
        if (cleanDigits.length >= 10) {
          WHATSAPP_NUMBER = cleanDigits;
          document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
            link.href = link.href.replace(/wa\.me\/\d+/, `wa.me/${cleanDigits}`);
          });
        }
      }

      if (cfg.whatsapp_formatado) {
        document.querySelectorAll('.footer-contact-row').forEach((row) => {
          if (row.textContent.includes('WhatsApp')) {
            const span = row.querySelector('span');
            if (span) span.innerHTML = `<strong>WhatsApp</strong><br>${escapeHtml(cfg.whatsapp_formatado)}`;
          }
        });
      }

      if (cfg.email_contato) {
        document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
          a.href = `mailto:${cfg.email_contato}`;
          const span = a.querySelector('span');
          if (span) span.innerHTML = `<strong>E-mail</strong><br>${escapeHtml(cfg.email_contato)}`;
        });
      }

      if (cfg.horario_atendimento) {
        document.querySelectorAll('.footer-contact-row').forEach((row) => {
          if (row.textContent.includes('Horário')) {
            const span = row.querySelector('span');
            if (span) span.innerHTML = `<strong>Horário</strong><br>${escapeHtml(cfg.horario_atendimento)}`;
          }
        });
      }

      // Sync Home hero text & stats if present
      const heroTitle = document.querySelector('.hero-title');
      const heroLead = document.querySelector('.hero-lead');
      if (heroTitle && cfg.hero_titulo) {
        heroTitle.textContent = cfg.hero_titulo;
      }
      if (heroLead && cfg.hero_subtitulo) {
        heroLead.textContent = cfg.hero_subtitulo;
      }

      const proofStats = document.querySelectorAll('.hero-proof .proof-stat');
      if (proofStats.length === 3) {
        const statPairs = [
          [cfg.stat_1_valor, cfg.stat_1_label],
          [cfg.stat_2_valor, cfg.stat_2_label],
          [cfg.stat_3_valor, cfg.stat_3_label],
        ];
        proofStats.forEach((el, idx) => {
          const [val, lbl] = statPairs[idx];
          const strong = el.querySelector('strong');
          const span = el.querySelector('span');
          if (strong && val) strong.textContent = val;
          if (span && lbl) span.textContent = lbl;
        });
      }
    } catch (e) {
      // Keep built-in defaults silently
    }
  })();

  async function saveOrcamentoToSupabase(payload) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/orcamentos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        origem: payload.origem || 'contato',
        nome: payload.nome,
        telefone: payload.telefone,
        cidade: payload.cidade || 'Ipatinga',
        servico: payload.servico,
        detalhes: payload.detalhes || null,
        dados_simulacao: payload.dados_simulacao || null,
        status: 'novo',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`Erro Supabase (${response.status}): ${errorText}`);
    }

    return true;
  }

  /* 1. Sticky Header Elevation & Scroll-to-Top Button */
  const header = document.querySelector('.site-header');
  const scrollTopBtn = document.createElement('button');
  scrollTopBtn.type = 'button';
  scrollTopBtn.className = 'scroll-top-btn';
  scrollTopBtn.setAttribute('aria-label', 'Voltar ao início da página');
  scrollTopBtn.setAttribute('title', 'Voltar ao topo');
  scrollTopBtn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
  document.body.appendChild(scrollTopBtn);

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
    scrollTopBtn.classList.toggle('is-visible', window.scrollY > 320);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 2. Mobile Navigation Drawer */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');

  if (menuToggle && mobileDrawer) {
    const toggleDrawer = (forceClose = false) => {
      const isOpen = forceClose ? false : !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    menuToggle.addEventListener('click', () => toggleDrawer());

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(true));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        toggleDrawer(true);
      }
    });
  }

  /* 3. Scroll Reveal Animations */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* 4. FAQ Accordions */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      const parentList = item.closest('.faq-list');
      if (parentList) {
        parentList.querySelectorAll('.faq-item.is-open').forEach((openItem) => {
          if (openItem !== item) {
            openItem.classList.remove('is-open');
            const openPanel = openItem.querySelector('.faq-panel');
            const openBtn = openItem.querySelector('.faq-trigger');
            if (openPanel) openPanel.style.maxHeight = null;
            if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
          }
        });
      }

      item.classList.toggle('is-open', !isOpen);
      trigger.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = !isOpen ? `${panel.scrollHeight}px` : null;
    });
  });

  /* 5. Dynamic Supabase Portfolio Loader + Filter + Lightbox Modal */
  const portfolioGrid = document.querySelector('[data-portfolio-page]');
  const portfolioFilters = document.querySelectorAll('[data-pf-filter]');
  const portfolioCountEl = document.querySelector('[data-pf-count]');

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderPortfolioCardHtml(item, pageMeta) {
    const featuredClass = item.destaque ? ' portfolio-item--featured' : '';
    const catLabel = item.categoria_label || item.categoria || 'Projeto';
    const fullCatLabel = item.destaque ? `${catLabel} · Destaque` : catLabel;

    return `
      <article
        class="portfolio-item${featuredClass} reveal is-visible"
        tabindex="0"
        role="button"
        aria-label="Ampliar ${escapeHtml(item.titulo)}"
        data-pf-item
        data-pf-context="${escapeHtml(pageMeta.context)}"
        data-pf-label-1="${escapeHtml(pageMeta.label1)}"
        data-pf-label-2="${escapeHtml(pageMeta.label2)}"
        data-pf-category="${escapeHtml(item.categoria)}"
        data-pf-cat-label="${escapeHtml(fullCatLabel)}"
        data-pf-title="${escapeHtml(item.titulo)}"
        data-pf-vehicle="${escapeHtml(item.subtitulo || '')}"
        data-pf-material="${escapeHtml(item.material || '')}"
        data-pf-city="${escapeHtml(item.cidade || 'Ipatinga · MG')}"
        data-pf-desc="${escapeHtml(item.descricao || '')}"
      >
        <div class="portfolio-thumb">
          <img src="${escapeHtml(item.imagem_url)}" alt="${escapeHtml(item.titulo)}" loading="lazy">
          <div class="portfolio-thumb-overlay">
            <span class="portfolio-zoom-pill">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>
              Ampliar
            </span>
          </div>
        </div>
      </article>
    `;
  }

  function initPortfolioInteractions() {
    const getItems = () => Array.from(document.querySelectorAll('[data-pf-item]'));
    if (getItems().length === 0) return;

    const updateCount = (visibleCount) => {
      if (portfolioCountEl) {
        portfolioCountEl.textContent =
          visibleCount === 1 ? '1 projeto exibido' : `${visibleCount} projetos exibidos`;
      }
    };

    const applyFilter = (filter) => {
      let visible = 0;
      getItems().forEach((item) => {
        const match = filter === 'todos' || item.dataset.pfCategory === filter;
        item.classList.toggle('is-hidden', !match);
        if (match) visible++;
      });
      updateCount(visible);
    };

    portfolioFilters.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.dataset.pfFilter;
        portfolioFilters.forEach((t) => t.classList.toggle('is-active', t === tab));
        applyFilter(filter);
      });
    });

    // Lightbox modal (event delegation so dynamic Supabase reloads work automatically)
    const lightbox = document.querySelector('[data-lightbox]');
    if (lightbox) {
      const lbMedia = lightbox.querySelector('.lightbox-media');
      const lbImg = lightbox.querySelector('[data-lb-img]');
      const lbCat = lightbox.querySelector('[data-lb-cat]');
      const lbTitle = lightbox.querySelector('[data-lb-title]');
      const lbDesc = lightbox.querySelector('[data-lb-desc]');
      const lbLabel1 = lightbox.querySelector('[data-lb-label-1]');
      const lbLabel2 = lightbox.querySelector('[data-lb-label-2]');
      const lbVehicle = lightbox.querySelector('[data-lb-vehicle]');
      const lbMaterial = lightbox.querySelector('[data-lb-material]');
      const lbCity = lightbox.querySelector('[data-lb-city]');
      const lbWa = lightbox.querySelector('[data-lb-wa]');
      const btnClose = lightbox.querySelector('[data-lb-close]');
      const btnPrev = lightbox.querySelector('[data-lb-prev]');
      const btnNext = lightbox.querySelector('[data-lb-next]');

      let currentIndex = 0;
      const getVisibleItems = () => getItems().filter((i) => !i.classList.contains('is-hidden'));

      const renderLightbox = (item) => {
        const img = item.querySelector('.portfolio-thumb img');
        const artStage = item.querySelector('.portfolio-art-stage');
        const title = item.dataset.pfTitle || '';
        const cat = item.dataset.pfCatLabel || '';
        const desc = item.dataset.pfDesc || '';
        const vehicle = item.dataset.pfVehicle || '';
        const material = item.dataset.pfMaterial || '';
        const city = item.dataset.pfCity || 'Ipatinga · Vale do Aço';
        const contextName = item.dataset.pfContext || 'envelopamento';

        const existingClone = lbMedia ? lbMedia.querySelector('.lightbox-stage-clone') : null;
        if (existingClone) existingClone.remove();

        if (img && lbImg) {
          lbImg.style.display = 'block';
          lbImg.src = img.src;
          lbImg.alt = img.alt;
        } else if (artStage && lbMedia) {
          if (lbImg) lbImg.style.display = 'none';
          const clone = document.createElement('div');
          clone.className = 'lightbox-stage-clone';
          clone.innerHTML = artStage.innerHTML;
          lbMedia.insertBefore(clone, lbMedia.firstChild);
        }

        if (lbLabel1 && item.dataset.pfLabel1) lbLabel1.textContent = item.dataset.pfLabel1;
        if (lbLabel2 && item.dataset.pfLabel2) lbLabel2.textContent = item.dataset.pfLabel2;
        if (lbCat) lbCat.textContent = cat;
        if (lbTitle) lbTitle.textContent = title;
        if (lbDesc) lbDesc.textContent = desc;
        if (lbVehicle) lbVehicle.textContent = vehicle;
        if (lbMaterial) lbMaterial.textContent = material;
        if (lbCity) lbCity.textContent = city;
        if (lbWa) {
          const msg = `Olá, Valegráfica! Vi o projeto "${title}" (${vehicle}) no portfólio de ${contextName} do site e gostaria de um orçamento parecido.`;
          lbWa.href = buildWhatsAppUrl(msg);
        }
      };

      const openLightbox = (item) => {
        const visible = getVisibleItems();
        currentIndex = Math.max(0, visible.indexOf(item));
        renderLightbox(item);
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      };

      const closeLightbox = () => {
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      };

      const stepLightbox = (dir) => {
        const visible = getVisibleItems();
        if (visible.length === 0) return;
        currentIndex = (currentIndex + dir + visible.length) % visible.length;
        renderLightbox(visible[currentIndex]);
      };

      if (portfolioGrid) {
        portfolioGrid.addEventListener('click', (e) => {
          const item = e.target.closest('[data-pf-item]');
          if (item) openLightbox(item);
        });
        portfolioGrid.addEventListener('keydown', (e) => {
          const item = e.target.closest('[data-pf-item]');
          if (item && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            openLightbox(item);
          }
        });
      }

      if (btnClose) btnClose.addEventListener('click', closeLightbox);
      if (btnPrev) btnPrev.addEventListener('click', () => stepLightbox(-1));
      if (btnNext) btnNext.addEventListener('click', () => stepLightbox(1));

      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
      });

      document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
      });
    }

    updateCount(getItems().length);

    // Fetch live portfolio rows from Supabase (replaces static fallback seamlessly)
    // Páginas com data-pf-static="true" mantêm a galeria estática do HTML.
    if (portfolioGrid && portfolioGrid.dataset.pfStatic !== 'true') {
      const pageKey = portfolioGrid.dataset.portfolioPage;
      const pageMeta = {
        context: portfolioGrid.dataset.pfContext || 'comunicação visual',
        label1: portfolioGrid.dataset.pfLabel1 || 'Projeto',
        label2: portfolioGrid.dataset.pfLabel2 || 'Especificação',
      };

      fetch(
        `${SUPABASE_URL}/rest/v1/portfolio_itens?pagina=eq.${encodeURIComponent(
          pageKey
        )}&ativo=eq.true&order=destaque.desc,ordem.asc,created_at.desc`,
        {
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
          },
        }
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((rows) => {
          if (!Array.isArray(rows)) return;
          if (rows.length === 0) {
            portfolioGrid.innerHTML =
              '<div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1.5rem; color: var(--ink-muted);">Em breve novos projetos serão adicionados a esta galeria.</div>';
            updateCount(0);
            return;
          }
          portfolioGrid.innerHTML = rows.map((row) => renderPortfolioCardHtml(row, pageMeta)).join('');
          const activeTab = document.querySelector('[data-pf-filter].is-active');
          applyFilter(activeTab ? activeTab.dataset.pfFilter : 'todos');
        })
        .catch((err) => {
          console.warn('Usando portfólio estático local:', err);
        });
    }
  }

  initPortfolioInteractions();

  /* 5b. Legacy Envelopamento Estimator (if present) */
  const wrapTool = document.querySelector('[data-wrap-estimator]');
  if (wrapTool) {
    const state = {
      vehicle: 'hatch',
      coverage: 'parcial',
      finish: 'fosco',
      lastEstimate: null,
    };

    const vehicleLabels = {
      hatch: { label: 'Hatch ou Sedan', mult: 1.0, days: 2 },
      suv: { label: 'SUV ou Picape', mult: 1.28, days: 3 },
      van: { label: 'Van / Utilitário', mult: 1.42, days: 3 },
      frota: { label: 'Frota Comercial (3+ veículos)', mult: 2.7, days: 5 },
    };

    const coverageConfig = {
      parcial: {
        label: 'Parcial / Logomarca e Faixas',
        baseMin: 480,
        baseMax: 950,
        vinyl: 'Vinil Polimérico Calandrado + Recorte Eletrônico',
        daysFactor: 0.5,
      },
      total_solido: {
        label: 'Envelopamento Total (Cor Sólida)',
        baseMin: 2600,
        baseMax: 4200,
        vinyl: 'Vinil Cast Automotivo Conformável (Alta Performance)',
        daysFactor: 1.0,
      },
      total_impresso: {
        label: 'Total Personalizado (Arte Impressa)',
        baseMin: 3100,
        baseMax: 4900,
        vinyl: 'Vinil Cast Impresso 1440 DPI + Laminação UV',
        daysFactor: 1.2,
      },
      teto_detalhes: {
        label: 'Teto, Capô ou Black Piano',
        baseMin: 550,
        baseMax: 1100,
        vinyl: 'Película Automotiva Air-Free Alto Brilho / Fosco',
        daysFactor: 0.4,
      },
    };

    const finishConfig = {
      fosco: { label: 'Fosco / Satin', mult: 1.0 },
      brilho: { label: 'Alto Brilho / Black Piano', mult: 1.06 },
      metalico: { label: 'Metálico / Escovado', mult: 1.15 },
      carbono: { label: 'Fibra de Carbono 4D', mult: 1.12 },
    };

    const formatBRL = (val) => Math.round(val / 50) * 50;

    const updateWrapEstimate = () => {
      const v = vehicleLabels[state.vehicle];
      const c = coverageConfig[state.coverage];
      const f = finishConfig[state.finish];

      const minPrice = formatBRL(c.baseMin * v.mult * f.mult);
      const maxPrice = formatBRL(c.baseMax * v.mult * f.mult);
      const estDays = Math.max(1, Math.round(v.days * c.daysFactor));
      const rangeStr = `R$ ${minPrice.toLocaleString('pt-BR')} – R$ ${maxPrice.toLocaleString('pt-BR')}`;
      const daysStr = estDays === 1 ? '1 dia útil' : `${estDays} a ${estDays + 1} dias úteis`;

      state.lastEstimate = {
        veiculo: v.label,
        cobertura: c.label,
        acabamento: f.label,
        faixa_estimada: rangeStr,
        prazo_medio: daysStr,
        material: c.vinyl,
      };

      const rangeEl = wrapTool.querySelector('[data-wrap-range]');
      const daysEl = wrapTool.querySelector('[data-wrap-days]');
      const vinylEl = wrapTool.querySelector('[data-wrap-vinyl]');
      const vehicleOut = wrapTool.querySelector('[data-wrap-vehicle-out]');
      const finishOut = wrapTool.querySelector('[data-wrap-finish-out]');
      const waBtn = wrapTool.querySelector('[data-wrap-wa]');

      if (rangeEl) rangeEl.textContent = rangeStr;
      if (daysEl) daysEl.textContent = daysStr;
      if (vinylEl) vinylEl.textContent = c.vinyl;
      if (vehicleOut) vehicleOut.textContent = v.label;
      if (finishOut) finishOut.textContent = `${c.label} · ${f.label}`;

      if (waBtn) {
        const msg = `Olá, Valegráfica! Fiz uma simulação no site para Envelopamento de Veículos em Ipatinga/Vale do Aço:\n• Veículo: ${v.label}\n• Cobertura: ${c.label}\n• Acabamento: ${f.label}\n• Estimativa exibida: ${rangeStr}\nGostaria de um orçamento exato.`;
        waBtn.href = buildWhatsAppUrl(msg);
      }
    };

    wrapTool.querySelectorAll('[data-choice-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.choiceGroup;
        const value = btn.dataset.choiceValue;
        state[group] = value;

        wrapTool
          .querySelectorAll(`[data-choice-group="${group}"]`)
          .forEach((sibling) => sibling.classList.toggle('is-selected', sibling === btn));

        updateWrapEstimate();
      });
    });

    const wrapLeadForm = wrapTool.querySelector('[data-wrap-lead-form]');
    if (wrapLeadForm) {
      const feedback = wrapLeadForm.querySelector('[data-sim-feedback]');
      const submitBtn = wrapLeadForm.querySelector('button[type="submit"]');

      wrapLeadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(wrapLeadForm);
        const nome = (fd.get('nome') || '').toString().trim();
        const telefone = (fd.get('telefone') || '').toString().trim();

        if (nome.length < 2 || telefone.length < 8) return;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Salvando simulação...';

        try {
          await saveOrcamentoToSupabase({
            origem: 'envelopamento',
            nome,
            telefone,
            cidade: 'Ipatinga / Vale do Aço',
            servico: `Envelopamento: ${state.lastEstimate.veiculo} (${state.lastEstimate.cobertura})`,
            detalhes: `Simulação salva: ${state.lastEstimate.acabamento} · ${state.lastEstimate.faixa_estimada}`,
            dados_simulacao: state.lastEstimate,
          });

          if (feedback) {
            feedback.textContent = 'Simulação registrada no sistema! Nossa equipe em Ipatinga entrará em contato.';
            feedback.style.display = 'block';
          }
          wrapLeadForm.reset();
        } catch (err) {
          console.error(err);
          if (feedback) {
            feedback.textContent = 'Não foi possível salvar agora — clique no botão verde acima para falar direto no WhatsApp.';
            feedback.style.display = 'block';
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Salvar Simulação e Pedir Retorno';
        }
      });
    }

    updateWrapEstimate();
  }

  /* 6. Papel de Parede — Style Filter & m² Calculator + Supabase Save */
  const filterTabs = document.querySelectorAll('[data-wp-filter]');
  const wallpaperCards = document.querySelectorAll('[data-wp-category]');

  if (filterTabs.length > 0 && wallpaperCards.length > 0) {
    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.dataset.wpFilter;
        filterTabs.forEach((t) => t.classList.toggle('is-active', t === tab));

        wallpaperCards.forEach((card) => {
          const match = filter === 'todos' || card.dataset.wpCategory === filter;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  const wallCalc = document.querySelector('[data-wall-calc]');
  if (wallCalc) {
    const widthInput = wallCalc.querySelector('#wall-width');
    const heightInput = wallCalc.querySelector('#wall-height');
    const finishSelect = wallCalc.querySelector('#wall-finish');
    const areaOut = wallCalc.querySelector('[data-wall-area]');
    const marginOut = wallCalc.querySelector('[data-wall-margin]');
    const stripsOut = wallCalc.querySelector('[data-wall-strips]');
    const finishOut = wallCalc.querySelector('[data-wall-finish-out]');
    const waBtn = wallCalc.querySelector('[data-wall-wa]');
    let lastWallData = null;

    const updateWallCalc = () => {
      const w = Math.max(0.5, parseFloat(widthInput.value) || 0);
      const h = Math.max(0.5, parseFloat(heightInput.value) || 0);
      const area = w * h;
      const areaWithMargin = area * 1.1;
      const strips = Math.max(1, Math.ceil(w / 0.6));
      const finishLabel = finishSelect.options[finishSelect.selectedIndex].text;

      lastWallData = {
        largura_m: Number(w.toFixed(2)),
        altura_m: Number(h.toFixed(2)),
        area_m2: Number(area.toFixed(2)),
        area_com_margem_m2: Number(areaWithMargin.toFixed(2)),
        faixas_60cm: strips,
        acabamento: finishLabel,
      };

      if (areaOut) areaOut.textContent = `${area.toFixed(2).replace('.', ',')} m²`;
      if (marginOut) marginOut.textContent = `${areaWithMargin.toFixed(2).replace('.', ',')} m² (c/ margem 10%)`;
      if (stripsOut) stripsOut.textContent = `${strips} faixas de 60 cm`;
      if (finishOut) finishOut.textContent = finishLabel;

      if (waBtn) {
        const msg = `Olá, Valegráfica! Calculei minha parede no site para Papel de Parede Personalizado no Vale do Aço:\n• Medidas: ${w.toFixed(2)}m (largura) x ${h.toFixed(2)}m (altura)\n• Área total: ${area.toFixed(2)} m²\n• Acabamento desejado: ${finishLabel}\nPodem enviar valores com instalação?`;
        waBtn.href = buildWhatsAppUrl(msg);
      }
    };

    [widthInput, heightInput, finishSelect].forEach((input) => {
      if (input) input.addEventListener('input', updateWallCalc);
      if (input) input.addEventListener('change', updateWallCalc);
    });

    const wallLeadForm = wallCalc.querySelector('[data-wall-lead-form]');
    if (wallLeadForm) {
      const feedback = wallLeadForm.querySelector('[data-sim-feedback]');
      const submitBtn = wallLeadForm.querySelector('button[type="submit"]');

      wallLeadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(wallLeadForm);
        const nome = (fd.get('nome') || '').toString().trim();
        const telefone = (fd.get('telefone') || '').toString().trim();

        if (nome.length < 2 || telefone.length < 8) return;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Salvando cálculo...';

        try {
          await saveOrcamentoToSupabase({
            origem: 'papel_de_parede',
            nome,
            telefone,
            cidade: 'Ipatinga / Vale do Aço',
            servico: `Papel de Parede (${lastWallData.area_m2} m²)`,
            detalhes: `Parede ${lastWallData.largura_m}m x ${lastWallData.altura_m}m · ${lastWallData.acabamento}`,
            dados_simulacao: lastWallData,
          });

          if (feedback) {
            feedback.textContent = 'Medidas registradas no sistema! Enviaremos seu orçamento em breve.';
            feedback.style.display = 'block';
          }
          wallLeadForm.reset();
        } catch (err) {
          console.error(err);
          if (feedback) {
            feedback.textContent = 'Não foi possível salvar agora — clique no botão verde acima para falar direto no WhatsApp.';
            feedback.style.display = 'block';
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Salvar Medidas e Pedir Orçamento';
        }
      });
    }

    updateWallCalc();
  }

  /* 7. Contact / Quote Form Handler with Supabase Persistence */
  const quoteForm = document.querySelector('[data-quote-form]');
  if (quoteForm) {
    const statusBox = quoteForm.querySelector('[data-form-status]');
    const statusTitle = quoteForm.querySelector('[data-form-status-title]');
    const statusText = quoteForm.querySelector('[data-form-status-text]');
    const waDirectLink = quoteForm.querySelector('[data-form-wa-link]');
    const submitBtn = quoteForm.querySelector('button[type="submit"]');

    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(quoteForm);
      const nome = (formData.get('nome') || '').toString().trim();
      const telefone = (formData.get('telefone') || '').toString().trim();
      const cidade = (formData.get('cidade') || 'Ipatinga').toString();
      const servico = (formData.get('servico') || 'Comunicação Visual').toString();
      const detalhes = (formData.get('detalhes') || '').toString().trim();

      const msg = `Olá, Valegráfica! Meu nome é ${nome} (${cidade}).\nServiço de interesse: ${servico}\nWhatsApp/Tel: ${telefone}\nDetalhes: ${detalhes || 'Gostaria de solicitar um orçamento.'}`;
      const waUrl = buildWhatsAppUrl(msg);

      if (waDirectLink) {
        waDirectLink.href = waUrl;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando orçamento...';
      }

      try {
        await saveOrcamentoToSupabase({
          origem: 'contato',
          nome,
          telefone,
          cidade,
          servico,
          detalhes,
        });

        if (statusTitle) statusTitle.textContent = 'Orçamento registrado com sucesso!';
        if (statusText) {
          statusText.textContent =
            'Seus dados foram salvos no nosso sistema em Ipatinga. Se preferir atendimento imediato, clique abaixo para abrir no WhatsApp:';
        }
        quoteForm.reset();
      } catch (err) {
        console.error(err);
        if (statusTitle) statusTitle.textContent = 'Briefing pronto para envio!';
        if (statusText) {
          statusText.textContent =
            'Clique no botão abaixo para enviar sua mensagem formatada diretamente para o nosso WhatsApp em Ipatinga:';
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML =
            'Enviar Orçamento <svg class="icon-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
        }
        if (statusBox) {
          statusBox.classList.add('is-visible');
          statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });
  }

  /* Antes e Depois: slider de comparação (fallback lado a lado sem JS) */
  document.querySelectorAll('[data-before-after]').forEach((box) => {
    const range = box.querySelector('[data-before-after-range]');
    const media = box.querySelector('.before-after-media');
    if (!range || !media) return;
    box.classList.add('is-slider');
    const setPos = (v) => {
      const pos = Math.min(100, Math.max(0, Number(v) || 0));
      box.style.setProperty('--ba-pos', pos + '%');
      range.value = String(pos);
    };
    setPos(range.value || 50);
    range.addEventListener('input', () => setPos(range.value));
    let dragging = false;
    const fromEvent = (e) => {
      const r = media.getBoundingClientRect();
      if (!r.width) return;
      setPos(((e.clientX - r.left) / r.width) * 100);
    };
    media.addEventListener('pointerdown', (e) => { dragging = true; media.setPointerCapture(e.pointerId); fromEvent(e); });
    media.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
    media.addEventListener('pointerup', () => { dragging = false; });
    media.addEventListener('pointercancel', () => { dragging = false; });
  });
})();
