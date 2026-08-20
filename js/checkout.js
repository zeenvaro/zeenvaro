/* ============================================================
   ZEENVARO — CHECKOUT.JS
   COD Checkout logic, dynamic pack selection, validation, submission & routing
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  const form = document.querySelector('#checkout-form');
  if (!form) return;

  const OFFERS = {
    1: { price: 199, perPot: 199,   label: '1 Pot',   badge: 'DÉCOUVERTE',   packSize: 1 },
    2: { price: 279, perPot: 139.5,  label: '2 Pots',  badge: 'MOST POPULAR', packSize: 2 },
    3: { price: 399, perPot: 133,    label: '3 Pots',  badge: 'BEST VALUE',   packSize: 3 },
  };

  let currentPack = 2; // Default hero offer

  // Synchronize initial pack from URL query or Cart state
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const paramPack = parseInt(urlParams.get('pack'), 10);
    if (paramPack && OFFERS[paramPack]) {
      currentPack = paramPack;
    } else if (typeof Cart !== 'undefined') {
      const state = Cart.getState();
      if (state && state.items && state.items.length > 0 && state.items[0].packSize) {
        currentPack = state.items[0].packSize;
      }
    }
  } catch (e) {
    console.warn('Pack init sync warning:', e);
  }

  // Ensure cart reflects selected pack
  syncCart(currentPack);

  // Analytics event safeguard
  try {
    if (typeof Analytics !== 'undefined' && typeof Cart !== 'undefined') {
      Analytics.trackInitiateCheckout(Cart.getState());
    }
  } catch (e) {}

  // Initialize UI
  selectCheckoutPack(currentPack);
  bindCheckoutPackSelector();

  /* ── Pack Selection Handler ─────────────────────────────── */
  function bindCheckoutPackSelector() {
    document.querySelectorAll('.offer-card').forEach(card => {
      card.addEventListener('click', () => {
        const pack = parseInt(card.dataset.pack, 10);
        if (pack && OFFERS[pack]) {
          selectCheckoutPack(pack);
        }
      });
    });
  }

  function selectCheckoutPack(pack) {
    currentPack = pack;
    const offer = OFFERS[pack];

    // Update pack selector cards
    document.querySelectorAll('.offer-card').forEach(card => {
      const isSelected = parseInt(card.dataset.pack, 10) === pack;
      card.classList.toggle('offer-card--selected', isSelected);
      card.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    });

    syncCart(pack);
    updateCheckoutPrices(offer);
  }

  function syncCart(pack) {
    const offer = OFFERS[pack];
    try {
      if (typeof Cart !== 'undefined') {
        Cart.clear();
        Cart.addItem({
          id: 'magnesium',
          name: 'Magnesium Complex Gummies',
          packSize: pack,
          price: offer.price,
          perPot: offer.perPot,
          packLabel: offer.label,
          image: 'product-main.png'
        });
      }
    } catch (e) {
      console.warn('Cart sync warning:', e);
    }
  }

  function updateCheckoutPrices(offer) {
    const summaryTotal = document.querySelectorAll('#checkout-summary-total, .checkout-total-box__amount, #checkout-subtotal');
    summaryTotal.forEach(el => {
      el.textContent = offer.price + ' DH';
    });

    const packBadge = document.querySelector('#checkout-summary-badge');
    if (packBadge) packBadge.textContent = offer.label.toUpperCase();

    const packDesc = document.querySelector('#checkout-summary-pack');
    if (packDesc) packDesc.textContent = `Pack ${offer.label} (${offer.perPot} DH/pot)`;

    const submitBtn = document.querySelector('#checkout-submit');
    if (submitBtn && !submitBtn.disabled) {
      submitBtn.innerHTML = `<span>Commander à ${offer.price} DH</span> <span style="font-size:16px;">→</span>`;
    }
  }

  /* ── Form Validation ─────────────────────────────────────── */
  function validateField(input) {
    if (!input) return true;
    const val = input.value ? input.value.trim() : '';
    let isValid = true;
    let errorMsg = '';

    if (input.id === 'fullname') {
      if (!val || val.length < 2) {
        isValid = false;
        errorMsg = 'Veuillez entrer votre nom complet.';
      }
    } else if (input.type === 'tel' || input.id === 'phone') {
      const cleaned = val.replace(/[\s\-\.]/g, '');
      if (!val || cleaned.length < 6) {
        isValid = false;
        errorMsg = 'Veuillez entrer un numéro de téléphone valide.';
      }
    } else if (input.id === 'city') {
      if (!val || val === '' || val.includes('Sélectionnez')) {
        isValid = false;
        errorMsg = 'Veuillez sélectionner votre ville.';
      }
    } else if (input.id === 'address') {
      if (!val || val.length < 2) {
        isValid = false;
        errorMsg = 'Veuillez entrer votre adresse complète.';
      }
    } else if (input.required && !val) {
      isValid = false;
      errorMsg = 'Ce champ est obligatoire.';
    }

    const errorEl = input.closest('.form-group')?.querySelector('.form-error');
    input.classList.toggle('error', !isValid);
    if (errorEl) errorEl.textContent = isValid ? '' : errorMsg;

    return isValid;
  }

  // Real-time field validation listeners
  form.querySelectorAll('.form-input, .form-select').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(input);
    });
  });

  /* ── Form Submission & Routing ───────────────────────────── */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullnameInput = form.querySelector('#fullname');
    const phoneInput = form.querySelector('#phone');
    const cityInput = form.querySelector('#city');
    const addressInput = form.querySelector('#address');
    const submitBtn = form.querySelector('#checkout-submit');
    const errorDiv = document.querySelector('#checkout-error');

    if (errorDiv) errorDiv.style.display = 'none';

    // Validate inputs
    const inputs = [fullnameInput, phoneInput, cityInput, addressInput].filter(Boolean);
    let isFormValid = true;
    inputs.forEach(input => {
      if (!validateField(input)) isFormValid = false;
    });

    // DO NOT REDIRECT IF FORM IS INVALID
    if (!isFormValid) {
      const firstError = form.querySelector('.form-input.error, .form-select.error');
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstError?.focus();
      return;
    }

    // PREVENT DOUBLE CLICK / DUPLICATE SUBMISSION
    if (submitBtn.disabled) return;
    const origBtnContent = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Traitement de votre commande...';

    const offer = OFFERS[currentPack];

    // Build structured order object
    const orderData = {
      orderId: 'ZV-' + Math.floor(100000 + Math.random() * 900000),
      customerName: fullnameInput.value.trim(),
      phone: phoneInput.value.trim(),
      city: cityInput.value,
      address: addressInput.value.trim(),
      productName: 'Magnesium Complex Gummies',
      productImage: 'product-main.png',
      packName: offer.label,
      packQuantity: offer.packSize,
      unitPrice: offer.price,
      pricePerPot: offer.perPot,
      subtotal: offer.price,
      deliveryFee: 0,
      total: offer.price,
      paymentMethod: 'Cash on Delivery',
      timestamp: new Date().toISOString()
    };

    try {
      // Analytics Lead Event
      try {
        if (typeof Analytics !== 'undefined') {
          Analytics.trackOrderSubmit(orderData);
        }
      } catch (e) {}

      // Fast transition delay
      await new Promise(resolve => setTimeout(resolve, 250));

      // SAVE ORDER DATA TO LOCALSTORAGE
      localStorage.setItem('zeenvaro_last_order', JSON.stringify(orderData));

      // Clear cart
      try {
        if (typeof Cart !== 'undefined') Cart.clear();
      } catch (e) {}

      // AUTOMATIC REDIRECT TO THANK YOU PAGE
      window.location.href = 'thank-you';

    } catch (err) {
      console.error('Order creation error:', err);

      // IF FAILURE: DO NOT REDIRECT. Re-enable button and display error.
      submitBtn.disabled = false;
      submitBtn.innerHTML = origBtnContent;

      if (errorDiv) {
        const errorText = errorDiv.querySelector('.cod-info-box__text');
        if (errorText) {
          errorText.textContent = "Nous n'avons pas pu enregistrer votre commande. Veuillez réessayer.";
        }
        errorDiv.style.display = 'flex';
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });

})();
