/* ============================================================
   ZEENVARO — UI.JS
   UI interactions: header, drawer, accordion, gallery, sticky CTA
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Header Scroll Effect ────────────────────────────────── */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 10);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Mobile Menu ─────────────────────────────────────────── */
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const mobileNav = document.querySelector('.mobile-nav');

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      menuBtn.classList.toggle('open', isOpen);
      menuBtn.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    mobileNav.querySelectorAll('.mobile-nav__link').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuBtn.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (mobileNav.classList.contains('open') &&
          !mobileNav.contains(e.target) &&
          !menuBtn.contains(e.target)) {
        mobileNav.classList.remove('open');
        menuBtn.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ── Cart Drawer ─────────────────────────────────────────── */
  function openCartDrawer() {
    const overlay = document.querySelector('.cart-overlay');
    const drawer = document.querySelector('.cart-drawer');
    if (overlay && drawer) {
      overlay.classList.add('open');
      drawer.classList.add('open');
      document.body.style.overflow = 'hidden';
      renderCartDrawer();
    }
  }

  function closeCartDrawer() {
    const overlay = document.querySelector('.cart-overlay');
    const drawer = document.querySelector('.cart-drawer');
    if (overlay && drawer) {
      overlay.classList.remove('open');
      drawer.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  // Open triggers
  document.querySelectorAll('[data-open-cart]').forEach(btn => {
    btn.addEventListener('click', openCartDrawer);
  });

  // Close triggers
  document.querySelectorAll('[data-close-cart], .cart-overlay').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target === el) closeCartDrawer();
    });
  });

  // Re-render on cart change
  document.addEventListener('cart:change', renderCartDrawer);

  function renderCartDrawer() {
    const body = document.querySelector('.cart-drawer__body');
    const subtotalEl = document.querySelector('.cart-drawer__subtotal-price');
    if (!body || typeof Cart === 'undefined') return;

    const { items, subtotal, totalItems } = Cart.getState();

    if (items.length === 0) {
      body.innerHTML = `
        <div class="cart-drawer__empty">
          <div class="cart-drawer__empty-icon">🛒</div>
          <p style="font-size:var(--text-sm);color:var(--text-muted)">Votre panier est vide</p>
          <a href="shop.html" class="btn btn--secondary btn--sm" onclick="closeCartDrawer()">
            Découvrir nos produits
          </a>
        </div>`;
    } else {
      body.innerHTML = items.map(item => `
        <div class="cart-item">
          <div class="cart-item__image">
            <img src="${item.image}" alt="${item.name}" loading="lazy">
          </div>
          <div class="cart-item__body">
            <div class="cart-item__name">${item.name}</div>
            <div class="cart-item__variant">${item.packLabel} · ${item.perPot} DH/pot</div>
            <div class="cart-item__controls">
              <div class="qty-control">
                <button class="qty-btn" aria-label="Diminuer"
                  onclick="Cart.updateQty('${item.productId}', ${item.packSize}, ${item.qty - 1})">−</button>
                <span class="qty-num">${item.qty}</span>
                <button class="qty-btn" aria-label="Augmenter"
                  onclick="Cart.updateQty('${item.productId}', ${item.packSize}, ${item.qty + 1})">+</button>
              </div>
              <span class="cart-item__price">${item.price * item.qty} DH</span>
            </div>
            <span class="cart-item__remove"
              onclick="Cart.removeItem('${item.productId}', ${item.packSize})">
              Supprimer
            </span>
          </div>
        </div>`).join('');
    }

    if (subtotalEl) {
      subtotalEl.textContent = subtotal + ' DH';
    }
  }

  /* ── Add To Cart Buttons ─────────────────────────────────── */
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productId = btn.dataset.productId || 'magnesium';
      const packSize = parseInt(btn.dataset.packSize || '2', 10);

      // Use current offer from selector if available
      const currentPack = typeof OfferSelector !== 'undefined'
        ? OfferSelector.getCurrentPack()
        : packSize;

      try {
        Cart.addItem(productId, currentPack);
        Analytics.trackAddToCart(productId, currentPack);
      } catch (err) {}

      // Direct navigation to checkout with selected pack
      window.location.href = `checkout?pack=${currentPack}`;
    });
  });

  /* ── FAQ Accordion ───────────────────────────────────────── */
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item.open').forEach(i => {
        i.classList.remove('open');
      });

      // Toggle current
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ── FAQ Tabs ────────────────────────────────────────────── */
  document.querySelectorAll('.faq-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const group = tab.dataset.tab;

      document.querySelectorAll('.faq-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.faq-group').forEach(g => g.classList.remove('active'));

      tab.classList.add('active');
      const target = document.querySelector(`.faq-group[data-group="${group}"]`);
      if (target) target.classList.add('active');
    });
  });

  /* ── Product Gallery ─────────────────────────────────────── */
  const gallery = document.querySelector('.product-gallery');
  if (gallery) {
    const mainImg = gallery.querySelector('.product-gallery__main img');
    const thumbs = gallery.querySelectorAll('.product-gallery__thumb');

    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        const src = thumb.querySelector('img').src;
        const alt = thumb.querySelector('img').alt;

        mainImg.style.opacity = '0';
        mainImg.style.transform = 'scale(0.97)';
        setTimeout(() => {
          mainImg.src = src;
          mainImg.alt = alt;
          mainImg.style.opacity = '1';
          mainImg.style.transform = 'scale(1)';
        }, 200);

        thumbs.forEach(t => t.classList.remove('product-gallery__thumb--active'));
        thumb.classList.add('product-gallery__thumb--active');
      });
    });

    // Transition styles
    if (mainImg) {
      mainImg.style.transition = 'opacity 200ms ease, transform 200ms ease';
    }
  }

  /* ── Product Tabs ────────────────────────────────────────── */
  document.querySelectorAll('.product-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;

      document.querySelectorAll('.product-tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.product-tab-panel').forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const panel = document.querySelector(`.product-tab-panel[data-panel="${tab}"]`);
      if (panel) panel.classList.add('active');
    });
  });

  /* ── Sticky CTA (PDP) ────────────────────────────────────── */
  const stickyCTA = document.querySelector('.sticky-cta');
  const pdpForm = document.querySelector('.pdp-content');

  if (stickyCTA && pdpForm) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        stickyCTA.classList.toggle('visible', !entry.isIntersecting);
      },
      { threshold: 0.2 }
    );
    observer.observe(pdpForm);
  }

  /* ── Intersection Observer for Animations ────────────────── */
  if ('IntersectionObserver' in window) {
    const fadeEls = document.querySelectorAll('.animate-on-scroll');
    const fadeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-up');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    fadeEls.forEach(el => {
      el.style.opacity = '0';
      fadeObserver.observe(el);
    });
  }

  /* ── Active Nav Link ─────────────────────────────────────── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.site-nav__link, .mobile-nav__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

});

// Close cart drawer utility (exposed for inline onclick)
function closeCartDrawer() {
  document.querySelector('.cart-overlay')?.classList.remove('open');
  document.querySelector('.cart-drawer')?.classList.remove('open');
  document.body.style.overflow = '';
}
