/* ==========================================================================
   TeliKart — Cinema-Grade B2B Platform Interactive Script
   3D Network Canvas · Scroll-Lit Statement · Pinned Story · Theme Toggle
   ========================================================================== */

(() => {
  'use strict';

  document.documentElement.classList.add('js-ready');
  requestAnimationFrame(() => document.body.classList.add('ready'));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     0. Theme Mode Toggle (Cinema Dark Default / Light Mode Toggle)
     ------------------------------------------------------------------------ */
  const THEME_KEY = 'telikart-theme';
  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const getInitialTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {
      // Ignore storage restrictions
    }
    return 'dark';
  };

  const applyTheme = (theme) => {
    const isLight = theme === 'light';
    document.documentElement.dataset.theme = theme;
    if (themeMeta) {
      themeMeta.setAttribute('content', isLight ? '#F4F8FA' : '#071321');
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', isLight ? 'false' : 'true');
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      const labelEl = themeToggle.querySelector('.theme-label');
      if (labelEl) labelEl.textContent = isLight ? 'Dark' : 'Light';
    }
  };

  applyTheme(getInitialTheme());

  themeToggle?.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch (_) {
      // Ignore storage restrictions
    }
  });

  /* ------------------------------------------------------------------------
     2. Scroll Reading Progress Bar Fallback
     ------------------------------------------------------------------------ */
  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar && !CSS.supports('animation-timeline: scroll()')) {
    const syncProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      progressBar.style.setProperty('--scroll-progress', ratio.toFixed(4));
    };
    syncProgress();
    window.addEventListener('scroll', syncProgress, { passive: true });
  }

  /* ------------------------------------------------------------------------
     3. Adaptive Floating Pill Header & Platform Popover Dropdown
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const headerInner = header?.querySelector('.header-inner');
  const navMenu = document.getElementById('site-menu');
  const dropdownItems = Array.from(document.querySelectorAll('.nav-dropdown'));

  let lastMeasuredWidth = 0;
  let wasWide = false;

  const positionFallbackPopover = (trigger, submenu) => {
    if (CSS.supports('position-area', 'block-end')) return;
    const tRect = trigger.getBoundingClientRect();
    const sRect = submenu.getBoundingClientRect();
    let top = tRect.bottom + 8;
    if (top + sRect.height > window.innerHeight - 12) {
      top = Math.max(12, tRect.top - sRect.height - 8);
    }
    const left = Math.max(12, Math.min(tRect.left, window.innerWidth - sRect.width - 12));
    submenu.style.top = `${top}px`;
    submenu.style.left = `${left}px`;
  };

  const syncSubmenusForMode = (wide) => {
    dropdownItems.forEach((item) => {
      const trigger = item.querySelector('.dropdown-trigger');
      const submenu = item.querySelector('.dropdown-list');
      if (!trigger || !submenu) return;
      if (wide) {
        submenu.setAttribute('popover', 'auto');
        submenu.hidden = false;
        trigger.setAttribute('aria-expanded', 'false');
        item.dataset.previewing = 'false';
      } else {
        submenu.removeAttribute('popover');
        submenu.hidden = true;
        submenu.style.top = '';
        submenu.style.left = '';
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
  };

  const updateNavLayout = (force = false) => {
    if (!header || !headerInner || !navMenu) return;
    const currentWidth = header.clientWidth;
    if (!force && !wasWide && currentWidth <= lastMeasuredWidth) return;

    const menuWasOpen =
      navMenu.matches(':popover-open') || navMenu.classList.contains(':popover-open');

    header.classList.add('is-measuring');
    header.classList.add('is-wide');
    navMenu.removeAttribute('popover');
    syncSubmenusForMode(true);

    const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth + 1;

    if (fitsInline) {
      header.classList.add('is-wide');
      navMenu.removeAttribute('popover');
      syncSubmenusForMode(true);
      wasWide = true;
    } else {
      header.classList.remove('is-wide');
      navMenu.setAttribute('popover', 'auto');
      syncSubmenusForMode(false);
      wasWide = false;
      if (menuWasOpen && typeof navMenu.showPopover === 'function') {
        try {
          navMenu.showPopover();
        } catch (_) {
          // Ignore
        }
      }
    }

    lastMeasuredWidth = currentWidth;
    requestAnimationFrame(() => header.classList.remove('is-measuring'));
  };

  if (header && headerInner && navMenu) {
    updateNavLayout(true);

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => updateNavLayout(false));
      ro.observe(header);
      ro.observe(navMenu);
    } else {
      window.addEventListener('resize', () => updateNavLayout(true));
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => updateNavLayout(true));
    }

    dropdownItems.forEach((item) => {
      const trigger = item.querySelector('.dropdown-trigger');
      const submenu = item.querySelector('.dropdown-list');
      if (!trigger || !submenu) return;

      trigger.addEventListener('click', (e) => {
        if (!header.classList.contains('is-wide')) {
          const nextHidden = !submenu.hidden;
          submenu.hidden = nextHidden;
          trigger.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
          return;
        }
        if (item.dataset.previewing === 'true') {
          item.dataset.previewing = 'false';
          e.preventDefault();
        }
      });

      submenu.addEventListener('toggle', (e) => {
        if (!header.classList.contains('is-wide')) return;
        const isOpen = e.newState === 'open';
        trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (isOpen) positionFallbackPopover(trigger, submenu);
        else item.dataset.previewing = 'false';
      });

      item.addEventListener('pointerenter', (e) => {
        if (
          !header.classList.contains('is-wide') ||
          !window.matchMedia('(hover: hover)').matches ||
          e.pointerType === 'touch'
        ) return;
        if (!submenu.matches(':popover-open') && typeof submenu.showPopover === 'function') {
          try {
            item.dataset.previewing = 'true';
            submenu.showPopover({ source: trigger });
          } catch (_) {
            // Safe
          }
        }
      });

      item.addEventListener('pointerleave', () => {
        if (
          header.classList.contains('is-wide') &&
          item.dataset.previewing === 'true' &&
          typeof submenu.hidePopover === 'function'
        ) {
          try {
            submenu.hidePopover();
          } catch (_) {
            // Safe
          }
        }
      });

      item.addEventListener('focusout', (e) => {
        if (
          header.classList.contains('is-wide') &&
          e.relatedTarget &&
          !item.contains(e.relatedTarget) &&
          submenu.matches(':popover-open') &&
          typeof submenu.hidePopover === 'function'
        ) {
          try {
            submenu.hidePopover();
          } catch (_) {
            // Safe
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Scroll-Filling Timeline Rail (.timeline)
     ------------------------------------------------------------------------ */
  const timelineRail = document.querySelector('.timeline .rail');
  const tlItems = Array.from(document.querySelectorAll('.tl-item'));
  if (timelineRail && tlItems.length) {
    const updateRail = () => {
      const parent = timelineRail.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const p = Math.min(1, Math.max(0, (vh * 0.72 - rect.top) / Math.max(1, rect.height)));
      timelineRail.style.setProperty('--p', p.toFixed(3));
      tlItems.forEach((item) => {
        const ir = item.getBoundingClientRect();
        item.classList.toggle('on', ir.top < vh * 0.72);
      });
    };
    updateRail();
    window.addEventListener('scroll', updateRail, { passive: true });
  }

  /* ------------------------------------------------------------------------
     8. Hero Network Card Connector Highlighting
     ------------------------------------------------------------------------ */
  const heroCards = document.querySelectorAll('.network-card[data-node]');
  const heroLines = document.querySelectorAll('.connector-line[data-node]');

  heroCards.forEach((card) => {
    const matchLine = Array.from(heroLines).find((l) => l.dataset.node === card.dataset.node);
    if (!matchLine) return;
    card.addEventListener('mouseenter', () => matchLine.classList.add('is-highlighted'));
    card.addEventListener('mouseleave', () => matchLine.classList.remove('is-highlighted'));
  });

  /* ------------------------------------------------------------------------
     9. Live Architectural Blueprint Mode Switcher (.bp)
     ------------------------------------------------------------------------ */
  const bpModes = document.querySelectorAll('.bp-modes button[data-bp]');
  const bpLabel = document.getElementById('bp-mode-label');
  const bpRoutes = document.querySelectorAll('.bp-route-group');

  if (bpModes.length && bpRoutes.length) {
    bpModes.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.bp;
        bpModes.forEach((b) => b.classList.toggle('on', b === btn));
        bpRoutes.forEach((g) => {
          g.style.opacity = g.dataset.bpGroup === mode ? '1' : '0.22';
        });
        if (bpLabel) {
          bpLabel.textContent =
            mode === 'curated'
              ? 'Curated · Guided Partner Introductions Active'
              : 'Direct · Open Community Collaboration Active';
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Interactive Business Connection Ecosystem Diagram
     ------------------------------------------------------------------------ */
  const roleData = {
    manufacturers: {
      title: 'Manufacturers',
      description:
        'Showcase production capabilities and connect with relevant raw-material suppliers, regional distributors, bulk wholesalers, and specialized logistics or technology partners.',
      connections: ['Suppliers', 'Distributors', 'Wholesalers', 'Service Providers'],
    },
    suppliers: {
      title: 'Suppliers',
      description:
        'Maintain a structured business profile detailing materials, components, and offerings so manufacturers, contractors, and business owners can discover dependable supply partners.',
      connections: ['Manufacturers', 'Wholesalers', 'Business Owners', 'Logistics'],
    },
    distributors: {
      title: 'Distributors',
      description:
        'Expand regional distribution reach by connecting manufacturers with wholesale buyers, retail networks, and transportation partners across organized industry communities.',
      connections: ['Manufacturers', 'Wholesalers', 'Retail Networks', 'Logistics'],
    },
    wholesalers: {
      title: 'Wholesalers',
      description:
        'Source products from manufacturers and suppliers while presenting wholesale catalogs clearly to commercial buyers and retail businesses in the community.',
      connections: ['Manufacturers', 'Suppliers', 'Distributors', 'Business Owners'],
    },
    'service-providers': {
      title: 'Service Providers',
      description:
        'Offer IT, software, logistics, maintenance, consulting, or professional B2B services to registered companies actively searching for trusted partners.',
      connections: ['Business Owners', 'Manufacturers', 'Distributors', 'Suppliers'],
    },
    'business-owners': {
      title: 'Business Owners',
      description:
        'Build a credible company showcase, browse curated industry directories, share partnership goals, and connect with vetted businesses.',
      connections: ['Suppliers', 'Service Providers', 'Manufacturers', 'Wholesalers'],
    },
  };

  const ecoNodes = document.querySelectorAll('.eco-node[data-role]');
  const ecoSpokes = document.querySelectorAll('.eco-spoke[data-role]');
  const ecoTitle = document.getElementById('eco-detail-title');
  const ecoDesc = document.getElementById('eco-detail-desc');
  const ecoTags = document.getElementById('eco-detail-tags');

  if (ecoNodes.length) {
    const activateRole = (roleKey) => {
      const info = roleData[roleKey];
      if (!info) return;

      ecoNodes.forEach((btn) => {
        const active = btn.dataset.role === roleKey;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      ecoSpokes.forEach((spoke) => {
        spoke.classList.toggle('is-active', spoke.dataset.role === roleKey);
      });

      if (ecoTitle) ecoTitle.textContent = info.title;
      if (ecoDesc) ecoDesc.textContent = info.description;
      if (ecoTags) {
        ecoTags.innerHTML = info.connections.map((label) => `<li>${label}</li>`).join('');
      }
    };

    ecoNodes.forEach((btn) => btn.addEventListener('click', () => activateRole(btn.dataset.role)));
    activateRole('manufacturers');
  }

  /* ------------------------------------------------------------------------
     11. Ecosystem Matchmaking Flow Simulator (ecosystem.html)
     ------------------------------------------------------------------------ */
  const simRole = document.getElementById('sim-role');
  const simIndustry = document.getElementById('sim-industry');
  const simIntent = document.getElementById('sim-intent');
  const simStep1 = document.getElementById('sim-step-1');
  const simStep2 = document.getElementById('sim-step-2');
  const simStep3 = document.getElementById('sim-step-3');
  const simStep4 = document.getElementById('sim-step-4');

  if (simRole && simIndustry && simIntent) {
    const updateSimulator = () => {
      const role = simRole.value;
      const industry = simIndustry.value;
      const intent = simIntent.value;

      if (simStep1) simStep1.textContent = `A ${role} in ${industry} outlines a "${intent}" goal inside the community hub.`;
      if (simStep2) simStep2.textContent = `Key parameters—sector (${industry}), specialty, and region—are organized for discovery.`;
      if (simStep3) simStep3.textContent = `Relevant member companies across ${industry} are surfaced and evaluated for fit.`;
      if (simStep4) simStep4.textContent = `High-fit partner profiles for "${intent}" are shared so teams can connect directly.`;
    };

    [simRole, simIndustry, simIntent].forEach((el) => el.addEventListener('change', updateSimulator));
    updateSimulator();
  }

  /* ------------------------------------------------------------------------
     12. Interactive Product Tour Switchers (product-tour.html)
     ------------------------------------------------------------------------ */
  const tourModeBtns = document.querySelectorAll('.tour-mode-btn[data-tour-mode]');
  const tourShells = document.querySelectorAll('.tour-shell[data-tour-shell]');

  if (tourModeBtns.length && tourShells.length) {
    tourModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.tourMode;
        tourModeBtns.forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
        tourShells.forEach((shell) => {
          shell.hidden = shell.dataset.tourShell !== mode;
        });
      });
    });
  }

  const mobileScreenBtns = document.querySelectorAll('.screen-nav-btn[data-screen]');
  const mobileScreenViews = document.querySelectorAll('.phone-screen-view[data-screen-view]');

  if (mobileScreenBtns.length && mobileScreenViews.length) {
    mobileScreenBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.screen;
        mobileScreenBtns.forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
        mobileScreenViews.forEach((v) => {
          v.hidden = v.dataset.screenView !== target;
        });
      });
    });
  }

  const adminNavBtns = document.querySelectorAll('.admin-nav-btn[data-admin-tab]');
  const adminViews = document.querySelectorAll('.admin-view[data-admin-view]');

  if (adminNavBtns.length && adminViews.length) {
    adminNavBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.adminTab;
        adminNavBtns.forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
        adminViews.forEach((v) => {
          v.hidden = v.dataset.adminView !== target;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     13. Categories Page Live Filter & Search
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
  const categorySearch = document.getElementById('category-search');
  const categoryCards = document.querySelectorAll('[data-category-card]');
  const emptyState = document.getElementById('category-empty');

  if (categoryCards.length && (filterButtons.length || categorySearch)) {
    let activeFilter = 'all';

    const applyCategoryFilters = () => {
      const query = (categorySearch?.value || '').trim().toLowerCase();
      let visibleCount = 0;

      categoryCards.forEach((card) => {
        const group = card.dataset.group || '';
        const text = card.textContent.toLowerCase();
        const matchesGroup = activeFilter === 'all' || group.includes(activeFilter);
        const matchesQuery = !query || text.includes(query);
        const show = matchesGroup && matchesQuery;
        card.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (emptyState) emptyState.hidden = visibleCount > 0;
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        applyCategoryFilters();
      });
    });

    categorySearch?.addEventListener('input', applyCategoryFilters);
  }

  /* ------------------------------------------------------------------------
     14. How It Works — Accessible Workflow Tabs
     ------------------------------------------------------------------------ */
  const tabButtons = document.querySelectorAll('.tab-btn[role="tab"]');
  const tabPanels = document.querySelectorAll('.workflow-panel[role="tabpanel"]');

  if (tabButtons.length && tabPanels.length) {
    const selectTab = (targetBtn) => {
      tabButtons.forEach((btn) => {
        const active = btn === targetBtn;
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.tabIndex = active ? 0 : -1;
      });
      tabPanels.forEach((panel) => {
        panel.hidden = panel.id !== targetBtn.getAttribute('aria-controls');
      });
    };

    tabButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => selectTab(btn));
      btn.addEventListener('keydown', (e) => {
        let nextIdx = idx;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabButtons.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
        else return;
        e.preventDefault();
        tabButtons[nextIdx].focus();
        selectTab(tabButtons[nextIdx]);
      });
    });
  }

  /* ------------------------------------------------------------------------
     15. Contact Page URL Prefill & Accessible Validation
     ------------------------------------------------------------------------ */
  const form = document.getElementById('contact-form');
  const successBanner = document.getElementById('form-success');
  const successDetail = document.getElementById('form-success-detail');
  const errorBanner = document.getElementById('form-error');

  if (form) {
    const params = new URLSearchParams(window.location.search);
    const topicSelect = document.getElementById('inquiry-topic');
    const industrySelect = document.getElementById('industry-select');
    const messageInput = document.getElementById('message');

    const topicParam = params.get('topic');
    const industryParam = params.get('industry');

    if (topicParam && topicSelect) {
      const opt = Array.from(topicSelect.options).find((o) => o.value === topicParam);
      if (opt) topicSelect.value = topicParam;
    }

    if (industryParam && industrySelect) {
      const opt = Array.from(industrySelect.options).find(
        (o) => o.value.toLowerCase() === industryParam.toLowerCase()
      );
      if (opt) industrySelect.value = opt.value;
    }

    if (messageInput && !messageInput.value.trim()) {
      if (topicParam === 'category') {
        messageInput.value = industryParam
          ? `I would like to express interest in the ${industryParam} community on TeliKart.`
          : 'I would like to request adding a new business category to TeliKart.';
      } else if (topicParam === 'join') {
        messageInput.value = 'I am interested in registering my business and joining the TeliKart B2B Business Community.';
      }
    }

    const fields = Array.from(form.querySelectorAll('input, textarea, select'));

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.append(announcer);

    let announceTimer;
    let announcedField;
    const flagged = new WeakSet();
    const announced = new WeakSet();
    const dirtyState = new WeakMap();
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
        n.replaceWith(`${n.getAttribute('aria-label')}: `);
      });
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const announceError = (el) => {
      const errorEl = document.getElementById(el.dataset.error);
      if (!errorEl) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(errorEl);
      }, 450);
    };

    const isFieldInvalid = (el) =>
      supportsUserInvalid ? el.matches(':user-invalid') : el.classList.contains('user-invalid-fallback');

    const updateFallbackClass = (el, force = false) => {
      if (supportsUserInvalid || !el.checkValidity) return;
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      if (!force && !(state.hasInteracted && state.hasBlurred)) return;
      const valid = el.validity.valid;
      el.classList.toggle('user-invalid-fallback', !valid);
      el.classList.toggle('user-valid-fallback', valid);
    };

    const syncAria = (el, announce = false) => {
      if (!el.matches?.('input, textarea, select')) return;
      const invalid = isFieldInvalid(el);
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    fields.forEach((el) => syncAria(el));

    const emailInput = document.getElementById('email');
    const validateEmailStrict = () => {
      if (!emailInput) return;
      const val = emailInput.value.trim();
      if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        emailInput.setCustomValidity('Please enter a valid email address with a domain extension.');
      } else {
        emailInput.setCustomValidity('');
      }
    };

    emailInput?.addEventListener('input', validateEmailStrict);

    form.addEventListener('blur', (e) => {
      const target = e.target;
      if (!target.matches?.('input, textarea, select')) return;
      if (target === emailInput) validateEmailStrict();
      const state = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      dirtyState.set(target, state);
      updateFallbackClass(target);
      syncAria(target, true);
    }, true);

    form.addEventListener('input', (e) => {
      const target = e.target;
      if (!target.matches?.('input, textarea, select')) return;
      const state = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(target, state);
      updateFallbackClass(target);
      if (target.classList.contains('user-invalid-fallback') && target.validity.valid) {
        target.classList.remove('user-invalid-fallback');
      }
      syncAria(target, false);
      if (errorBanner && !errorBanner.hidden && form.checkValidity()) {
        errorBanner.hidden = true;
      }
    });

    form.addEventListener('invalid', (e) => {
      announced.add(e.target);
      updateFallbackClass(e.target, true);
      syncAria(e.target);
    }, true);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      validateEmailStrict();

      if (!form.checkValidity()) {
        if (successBanner) successBanner.hidden = true;
        if (errorBanner) errorBanner.hidden = false;

        fields.forEach((f) => {
          dirtyState.set(f, { hasInteracted: true, hasBlurred: true });
          if (!f.validity.valid) {
            f.classList.add('user-invalid-fallback');
            f.setAttribute('aria-invalid', 'true');
            linkError(f, true);
          }
        });

        const firstInvalid = fields.find((f) => !f.validity.valid);
        firstInvalid?.focus();
        return;
      }

      fields.forEach((f) => {
        f.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        f.setAttribute('aria-invalid', 'false');
        linkError(f, false);
      });

      const name = (document.getElementById('full-name')?.value || '').trim();
      const business = (document.getElementById('business-name')?.value || '').trim();

      if (errorBanner) errorBanner.hidden = true;
      if (successBanner && successDetail) {
        successDetail.textContent =
          `Thank you, ${name} (${business}). Your inquiry passed client-side validation, but this static frontend preview does not transmit data to a server yet.`;
        successBanner.hidden = false;
        successBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      form.reset();
    });

    form.addEventListener('reset', () => {
      setTimeout(() => {
        fields.forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncAria(el);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     16. Staggered Scroll Reveal (.reveal, .rise)
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal, .rise:not(.hero .rise), .mf-reveal-img, .mf-scroll-reveal'));
  document
    .querySelectorAll('.grid-2, .grid-3, .grid-4, .mf-hero-strip, .mf-services-grid, .mf-partner-grid, .mf-projects-grid, .mf-exp-list, .mf-blog-grid, .gz-picked-top, .gz-picked-sub, .gz-tags-grid, .gz-contact-cards, .gz-services-grid, .phase-list, .workflow-steps, .process-timeline')
    .forEach((container) => {
      const children = Array.from(container.children).filter(
        (c) => c.classList.contains('reveal') || c.classList.contains('rise') || c.classList.contains('mf-scroll-reveal')
      );
      children.forEach((child, idx) => {
        child.style.setProperty('--reveal-delay', `${Math.min(idx, 7) * 65}ms`);
        child.style.setProperty('--mf-delay', `${Math.min(idx, 7) * 75}ms`);
      });
    });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view', 'in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-in-view', 'in'));
  }

  /* ------------------------------------------------------------------------
     17. Sample Directory Filter Tabs (.gz-filter-btn)
     ------------------------------------------------------------------------ */
  const gzFilterBtns = document.querySelectorAll('.gz-filter-btn[data-gz-filter]');
  const gzListings = document.querySelectorAll('.gz-listing-card[data-gz-cat]');
  if (gzFilterBtns.length && gzListings.length) {
    gzFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.gzFilter;
        gzFilterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        gzListings.forEach((card) => {
          const match = filter === 'all' || card.dataset.gzCat === filter;
          card.hidden = !match;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     18. Genz Homepage Interactions (Subscribe Preview, Topics Carousel, Feed Pagination)
     ------------------------------------------------------------------------ */
  const subForm = document.getElementById('gz-subscribe-form');
  const subEmail = document.getElementById('gz-sub-email');
  const subMsg = document.getElementById('gz-sub-msg');
  if (subForm && subEmail && subMsg) {
    subForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = subEmail.value.trim();
      if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        subMsg.textContent = 'Please enter a valid email address.';
        subEmail.focus();
        return;
      }
      subMsg.textContent = 'Preview only: newsletter signup is not connected to a backend yet.';
      subForm.reset();
    });
  }

  const topicsTrack = document.getElementById('gz-topics-track');
  const topicsPrev = document.getElementById('gz-topics-prev');
  const topicsNext = document.getElementById('gz-topics-next');
  if (topicsTrack && topicsPrev && topicsNext) {
    topicsPrev.addEventListener('click', () => {
      topicsTrack.scrollBy({ left: -240, behavior: 'smooth' });
    });
    topicsNext.addEventListener('click', () => {
      topicsTrack.scrollBy({ left: 240, behavior: 'smooth' });
    });
  }

  const pageBtns = document.querySelectorAll('.gz-page-btn[data-gz-page-btn]');
  const feedItems = document.querySelectorAll('.gz-feed-item[data-gz-page]');
  if (pageBtns.length && feedItems.length) {
    pageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetPage = btn.dataset.gzPageBtn;
        pageBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          if (active) b.setAttribute('aria-current', 'page');
          else b.removeAttribute('aria-current');
        });
        feedItems.forEach((item) => {
          item.hidden = item.dataset.gzPage !== targetPage;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     19. Minifolio-Inspired Cursor Ring & Magnetic Button Micro-Physics
     ------------------------------------------------------------------------ */
  if (window.matchMedia('(hover: hover)').matches && !prefersReducedMotion) {
    const cursor = document.createElement('div');
    cursor.className = 'mf-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);

    let cx = -100;
    let cy = -100;
    let tx = -100;
    let ty = -100;
    let rafId = null;

    const tick = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      const offset = cursor.classList.contains('is-active') ? 22 : 14;
      cursor.style.transform = `translate3d(${(cx - offset).toFixed(1)}px, ${(cy - offset).toFixed(1)}px, 0)`;
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        tx = e.clientX;
        ty = e.clientY;
        cursor.classList.add('is-visible');
        if (!rafId) rafId = requestAnimationFrame(tick);
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));

    document.querySelectorAll('a, button, summary, input, select, textarea').forEach((el) => {
      el.addEventListener('pointerenter', () => cursor.classList.add('is-active'));
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-active'));
    });

    document.querySelectorAll('.btn-primary, .gz-arrow-btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     20. Scroll-Linked Badge Rotation & Community Notes Slider
     ------------------------------------------------------------------------ */
  const circleBadgeSvg = document.querySelector('.mf-circle-badge svg');
  if (circleBadgeSvg) {
    const syncScrollMotion = () => {
      const deg = (window.scrollY || 0) * 0.14;
      circleBadgeSvg.style.setProperty('--scroll-rot', `${deg.toFixed(1)}deg`);
    };
    syncScrollMotion();
    window.addEventListener('scroll', syncScrollMotion, { passive: true });
  }

  const noteSlides = Array.from(document.querySelectorAll('.mf-note-featured[data-mf-note]'));
  const notePrev = document.getElementById('mf-note-prev');
  const noteNext = document.getElementById('mf-note-next');
  if (noteSlides.length > 1 && notePrev && noteNext) {
    let noteIdx = 0;
    const showNote = (idx) => {
      noteIdx = (idx + noteSlides.length) % noteSlides.length;
      noteSlides.forEach((slide, i) => {
        slide.hidden = i !== noteIdx;
      });
    };
    notePrev.addEventListener('click', () => showNote(noteIdx - 1));
    noteNext.addEventListener('click', () => showNote(noteIdx + 1));
  }

  /* ------------------------------------------------------------------------
     21. Hero Heading Typing Text Animation (#tk-type-word)
     ------------------------------------------------------------------------ */
  const typeEl = document.getElementById('tk-type-word');
  if (typeEl) {
    const words = (typeEl.dataset.words || 'Connect.|Collaborate.|Grow Together.')
      .split('|')
      .map((w) => w.trim())
      .filter(Boolean);
    if (words.length > 1) {
      let wordIdx = 0;
      let charIdx = words[0].length;
      let deleting = false;

      const stepType = () => {
        const current = words[wordIdx];
        if (!deleting) {
          charIdx += 1;
          typeEl.textContent = current.slice(0, charIdx);
          if (charIdx >= current.length) {
            deleting = true;
            setTimeout(stepType, 1600);
            return;
          }
          setTimeout(stepType, 95);
        } else {
          charIdx -= 1;
          typeEl.textContent = current.slice(0, Math.max(0, charIdx));
          if (charIdx <= 0) {
            deleting = false;
            wordIdx = (wordIdx + 1) % words.length;
            setTimeout(stepType, 320);
            return;
          }
          setTimeout(stepType, 55);
        }
      };

      setTimeout(() => {
        deleting = true;
        stepType();
      }, 1500);
    }
  }

  /* ------------------------------------------------------------------------
     22. Back-to-Top Button
     ------------------------------------------------------------------------ */
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    const toggleBackToTop = () => {
      backToTop.classList.toggle('is-visible', window.scrollY > 420);
    };
    toggleBackToTop();
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
