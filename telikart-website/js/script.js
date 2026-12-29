/* ==========================================================================
   TeliKart — Multi-Page B2B Business Community Platform Interactions
   Vanilla JavaScript · Progressive Enhancement · Accessible Controls
   ========================================================================== */

(() => {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     0. Theme Mode Toggle (Light / Dark with localStorage persistence)
     ------------------------------------------------------------------------ */
  const THEME_KEY = 'telikart-theme';
  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');

  const getInitialTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {
      // Ignore storage restrictions
    }
    return colorSchemeMedia.matches ? 'dark' : 'light';
  };

  const applyTheme = (theme) => {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = theme;
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#05162B' : '#0B2E53');
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      const labelEl = themeToggle.querySelector('.theme-label');
      if (labelEl) labelEl.textContent = isDark ? 'Light' : 'Dark';
    }
  };

  applyTheme(getInitialTheme());

  themeToggle?.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch (_) {
      // Ignore storage restrictions
    }
  });

  colorSchemeMedia.addEventListener?.('change', (e) => {
    try {
      if (localStorage.getItem(THEME_KEY)) return;
    } catch (_) {
      // Ignore
    }
    applyTheme(e.matches ? 'dark' : 'light');
  });

  /* ------------------------------------------------------------------------
     1. Scroll Progress Bar Fallback (when CSS scroll() timeline unsupported)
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
    window.addEventListener('resize', syncProgress, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. Adaptive Header Layout + Nested Platform Dropdown (per navbar spec)
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const headerInner = header?.querySelector('.header-inner');
  const navMenu = document.getElementById('site-menu');
  const headerStickyWrap = document.querySelector('.header-sticky-wrap');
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
          // Ignore if already open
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

      // Narrow mode click disclosure
      trigger.addEventListener('click', (e) => {
        if (!header.classList.contains('is-wide')) {
          const nextHidden = !submenu.hidden;
          submenu.hidden = nextHidden;
          trigger.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
          return;
        }
        // Wide mode: clicking while hover-previewing pins it open instead of closing
        if (item.dataset.previewing === 'true') {
          item.dataset.previewing = 'false';
          e.preventDefault();
        }
      });

      submenu.addEventListener('toggle', (e) => {
        if (!header.classList.contains('is-wide')) return;
        const isOpen = e.newState === 'open';
        trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (isOpen) {
          positionFallbackPopover(trigger, submenu);
        } else {
          item.dataset.previewing = 'false';
        }
      });

      item.addEventListener('pointerenter', (e) => {
        if (
          !header.classList.contains('is-wide') ||
          !window.matchMedia('(hover: hover)').matches ||
          e.pointerType === 'touch'
        ) {
          return;
        }
        if (!submenu.matches(':popover-open') && typeof submenu.showPopover === 'function') {
          try {
            item.dataset.previewing = 'true';
            submenu.showPopover({ source: trigger });
          } catch (_) {
            // Safe fallback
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
            // Safe fallback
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
            // Safe fallback
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Sticky Header Scroll-State Fallback
     ------------------------------------------------------------------------ */
  if (headerStickyWrap) {
    const syncStickyState = () => {
      headerStickyWrap.classList.toggle('is-stuck', window.scrollY > 12);
    };
    syncStickyState();
    window.addEventListener('scroll', syncStickyState, { passive: true });
  }

  /* ------------------------------------------------------------------------
     4. Cursor-Reactive Subtle Spotlight Sheen on Interactive Cards
     ------------------------------------------------------------------------ */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card-interactive').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Marquee Pause / Play Control (WCAG 2.2.2)
     ------------------------------------------------------------------------ */
  const marqueeBand = document.querySelector('.marquee-band');
  const marqueeToggle = document.getElementById('marquee-toggle');
  if (marqueeBand && marqueeToggle) {
    marqueeToggle.addEventListener('click', () => {
      const paused = marqueeBand.classList.toggle('is-paused');
      marqueeToggle.textContent = paused ? 'Play' : 'Pause';
    });
  }

  /* ------------------------------------------------------------------------
     6. Hero Network Card Connector Highlighting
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
     7. Interactive Business Connection Ecosystem Diagram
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
        'Build a credible company profile, browse curated industry directories, share requirements with the administrator in Release 1, and receive tailored recommendations.',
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

    ecoNodes.forEach((btn) => {
      btn.addEventListener('click', () => activateRole(btn.dataset.role));
    });
    activateRole('manufacturers');
  }

  /* ------------------------------------------------------------------------
     8. Ecosystem Matchmaking Flow Simulator (ecosystem.html)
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

      if (simStep1) {
        simStep1.textContent = `A ${role} in ${industry} communicates a "${intent}" requirement to the TeliKart administrator.`;
      }
      if (simStep2) {
        simStep2.textContent = `Admin logs the requirement record with preferred category (${industry}), scope, and target location.`;
      }
      if (simStep3) {
        simStep3.textContent = `Directory is filtered across Category, Subcategory, Products/Services, Location, Description & Keywords.`;
      }
      if (simStep4) {
        simStep4.textContent = `Selected approved profiles matching "${intent}" in ${industry} are shared to the owner's Connections feed.`;
      }
    };

    [simRole, simIndustry, simIntent].forEach((el) => el.addEventListener('change', updateSimulator));
    updateSimulator();
  }

  /* ------------------------------------------------------------------------
     9. Interactive Product Tour Switchers (product-tour.html)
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
     10. Categories Page Live Filter & Search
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
     11. How It Works — Accessible Workflow Tabs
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
     12. Contact Page URL Prefill & Accessible Validation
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
     13. Staggered Scroll Reveal Animations (Progressive Enhancement)
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  // Assign subtle stagger delays to sibling .reveal cards inside grid containers
  document.querySelectorAll('.grid-2, .grid-3, .grid-4, .bento-grid, .phase-list, .workflow-steps, .process-timeline').forEach((container) => {
    const children = Array.from(container.children).filter((c) => c.classList.contains('reveal'));
    children.forEach((child, idx) => {
      child.style.setProperty('--reveal-delay', `${Math.min(idx, 7) * 55}ms`);
    });
  });

  if (
    'IntersectionObserver' in window &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-in-view'));
  }

  /* ------------------------------------------------------------------------
     14. Back-to-Top Button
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
