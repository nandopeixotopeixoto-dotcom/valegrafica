/* ==========================================================================
   Vale Gráfica — Interactive Scripts
   Navigation, Scroll Reveals, FAQ Accordions, Calculators & Forms
   ========================================================================== */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '5531999990000';

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /* 1. Sticky Header Elevation */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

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
      // Close siblings in same list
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

  /* 5. Envelopamento de Veículos — Interactive Estimator */
  const wrapTool = document.querySelector('[data-wrap-estimator]');
  if (wrapTool) {
    const state = {
      vehicle: 'hatch',
      coverage: 'parcial',
      finish: 'fosco',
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

    const formatBRL = (val) =>
      Math.round(val / 50) * 50;

    const updateWrapEstimate = () => {
      const v = vehicleLabels[state.vehicle];
      const c = coverageConfig[state.coverage];
      const f = finishConfig[state.finish];

      const minPrice = formatBRL(c.baseMin * v.mult * f.mult);
      const maxPrice = formatBRL(c.baseMax * v.mult * f.mult);
      const estDays = Math.max(1, Math.round(v.days * c.daysFactor));

      const rangeEl = wrapTool.querySelector('[data-wrap-range]');
      const daysEl = wrapTool.querySelector('[data-wrap-days]');
      const vinylEl = wrapTool.querySelector('[data-wrap-vinyl]');
      const vehicleOut = wrapTool.querySelector('[data-wrap-vehicle-out]');
      const finishOut = wrapTool.querySelector('[data-wrap-finish-out]');
      const waBtn = wrapTool.querySelector('[data-wrap-wa]');

      if (rangeEl) {
        rangeEl.textContent = `R$ ${minPrice.toLocaleString('pt-BR')} – R$ ${maxPrice.toLocaleString('pt-BR')}`;
      }
      if (daysEl) {
        daysEl.textContent = estDays === 1 ? '1 dia útil' : `${estDays} a ${estDays + 1} dias úteis`;
      }
      if (vinylEl) vinylEl.textContent = c.vinyl;
      if (vehicleOut) vehicleOut.textContent = v.label;
      if (finishOut) finishOut.textContent = `${c.label} · ${f.label}`;

      if (waBtn) {
        const msg = `Olá, Vale Gráfica! Fiz uma simulação no site para Envelopamento de Veículos em Ipatinga/Vale do Aço:\n• Veículo: ${v.label}\n• Cobertura: ${c.label}\n• Acabamento: ${f.label}\nGostaria de um orçamento exato.`;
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

    updateWrapEstimate();
  }

  /* 6. Papel de Parede — Style Filter & m² Calculator */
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

    const updateWallCalc = () => {
      const w = Math.max(0.5, parseFloat(widthInput.value) || 0);
      const h = Math.max(0.5, parseFloat(heightInput.value) || 0);
      const area = w * h;
      const areaWithMargin = area * 1.1;
      // Standard printable vertical strip width = 0.60m (or 1.00m wide format panels)
      const strips = Math.max(1, Math.ceil(w / 0.6));
      const finishLabel = finishSelect.options[finishSelect.selectedIndex].text;

      if (areaOut) areaOut.textContent = `${area.toFixed(2).replace('.', ',')} m²`;
      if (marginOut) marginOut.textContent = `${areaWithMargin.toFixed(2).replace('.', ',')} m² (c/ margem 10%)`;
      if (stripsOut) stripsOut.textContent = `${strips} faixas de 60 cm`;
      if (finishOut) finishOut.textContent = finishLabel;

      if (waBtn) {
        const msg = `Olá, Vale Gráfica! Calculei minha parede no site para Papel de Parede Personalizado no Vale do Aço:\n• Medidas: ${w.toFixed(2)}m (largura) x ${h.toFixed(2)}m (altura)\n• Área total: ${area.toFixed(2)} m²\n• Acabamento desejado: ${finishLabel}\nPodem enviar valores com instalação?`;
        waBtn.href = buildWhatsAppUrl(msg);
      }
    };

    [widthInput, heightInput, finishSelect].forEach((input) => {
      if (input) input.addEventListener('input', updateWallCalc);
      if (input) input.addEventListener('change', updateWallCalc);
    });

    updateWallCalc();
  }

  /* 7. Contact / Quote Form Handler */
  const quoteForm = document.querySelector('[data-quote-form]');
  if (quoteForm) {
    const statusBox = quoteForm.querySelector('[data-form-status]');
    const waDirectLink = quoteForm.querySelector('[data-form-wa-link]');

    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(quoteForm);
      const nome = (formData.get('nome') || '').toString().trim();
      const telefone = (formData.get('telefone') || '').toString().trim();
      const cidade = (formData.get('cidade') || 'Ipatinga').toString();
      const servico = (formData.get('servico') || 'Comunicação Visual').toString();
      const detalhes = (formData.get('detalhes') || '').toString().trim();

      const msg = `Olá, Vale Gráfica! Meu nome é ${nome} (${cidade}).\nServiço de interesse: ${servico}\nWhatsApp/Tel: ${telefone}\nDetalhes: ${detalhes || 'Gostaria de solicitar um orçamento.'}`;
      const waUrl = buildWhatsAppUrl(msg);

      if (waDirectLink) {
        waDirectLink.href = waUrl;
      }

      if (statusBox) {
        statusBox.classList.add('is-visible');
        statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }
})();
