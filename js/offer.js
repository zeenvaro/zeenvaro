/* ============================================================
   ZEENVARO — OFFER.JS
   Dynamic offer selector logic for PDP
   ============================================================ */

const OfferSelector = (() => {

  const OFFERS = {
    1: { price: 199, perPot: 199,   label: '1 Pot',   badge: 'DÉCOUVERTE',    packLabel: '1 Pot' },
    2: { price: 279, perPot: 139.5,  label: '2 Pots',  badge: 'MOST POPULAR',  packLabel: '2 Pots' },
    3: { price: 399, perPot: 133,    label: '3 Pots',  badge: 'BEST VALUE',    packLabel: '3 Pots' },
  };

  let currentPack = 2; // Default: 2 pots

  function init() {
    const selectors = document.querySelectorAll('.offer-selector');
    if (selectors.length === 0) return;

    // Select default
    selectOffer(currentPack);

    // Bind clicks on all offer cards
    document.querySelectorAll('.offer-card').forEach(card => {
      card.addEventListener('click', () => {
        const pack = parseInt(card.dataset.pack, 10);
        selectOffer(pack);
      });
    });
  }

  function selectOffer(pack) {
    currentPack = pack;
    const offer = OFFERS[pack];
    if (!offer) return;

    // Update visual state of cards across page
    document.querySelectorAll('.offer-card').forEach(card => {
      const isSelected = parseInt(card.dataset.pack, 10) === pack;
      card.classList.toggle('offer-card--selected', isSelected);
      card.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    });

    // Update price displays
    updatePriceDisplay(offer);

    // Update main CTA button text & attributes
    updateCTAButton(offer);

    // Update sticky mobile bar
    updateStickyCTA(offer);

    // Fire custom event for cart & analytics
    document.dispatchEvent(new CustomEvent('offer:change', {
      detail: { pack, offer }
    }));
  }

  function updatePriceDisplay(offer) {
    document.querySelectorAll('[data-offer-price]').forEach(el => {
      el.textContent = offer.price + ' DH';
    });

    document.querySelectorAll('[data-offer-per-pot]').forEach(el => {
      el.textContent = offer.perPot + ' DH/pot';
    });

    document.querySelectorAll('[data-offer-pack-label]').forEach(el => {
      el.textContent = offer.label;
    });
  }

  function updateCTAButton(offer) {
    const ctaBtns = document.querySelectorAll('[data-add-to-cart]');
    ctaBtns.forEach(btn => {
      btn.dataset.packSize = currentPack;
      const ctaLabel = btn.querySelector('[data-cta-label]');
      if (ctaLabel) {
        ctaLabel.textContent = `Commander ${offer.label} · ${offer.price} DH`;
      }
    });

    const buyNowBtn = document.querySelector('#pdp-buy-now');
    if (buyNowBtn) {
      buyNowBtn.href = `checkout?pack=${currentPack}`;
    }
  }

  function updateStickyCTA(offer) {
    const stickyPack = document.querySelector('.sticky-cta__pack');
    const stickyPrice = document.querySelector('.sticky-cta__price');
    if (stickyPack) stickyPack.textContent = offer.label;
    if (stickyPrice) stickyPrice.textContent = offer.price + ' DH';
  }

  function getCurrentPack() { return currentPack; }
  function getCurrentOffer() { return OFFERS[currentPack]; }

  return { init, selectOffer, getCurrentPack, getCurrentOffer };

})();

document.addEventListener('DOMContentLoaded', OfferSelector.init);
