/* ============================================================
   ZEENVARO — ANALYTICS.JS
   Meta Pixel + TikTok Pixel + GA4 event helpers
   ============================================================ */

const Analytics = (() => {

  /* ── Helper ─────────────────────────────────────────────── */
  function fbq(...args) {
    if (typeof window.fbq === 'function') window.fbq(...args);
  }

  function ttq(...args) {
    if (typeof window.ttq !== 'undefined' && typeof window.ttq.track === 'function') {
      window.ttq.track(...args);
    }
  }

  function gtag(...args) {
    if (typeof window.gtag === 'function') window.gtag(...args);
  }

  /* ── Product Data ────────────────────────────────────────── */
  const PRODUCT_DATA = {
    'magnesium-gummies': {
      content_name: 'Magnésium Complex Gummies',
      content_category: 'Wellness / Supplements',
      currency: 'MAD',
    }
  };

  const PACK_PRICES = { 1: 199, 2: 279, 3: 399 };

  /* ── Events ──────────────────────────────────────────────── */

  /**
   * ViewContent — fire when PDP loads
   */
  function trackViewContent(productId = 'magnesium-gummies', packSize = 2) {
    const product = PRODUCT_DATA[productId] || {};
    const price = PACK_PRICES[packSize] || 279;

    // Meta Pixel
    fbq('track', 'ViewContent', {
      content_ids: [productId],
      content_name: product.content_name,
      content_category: product.content_category,
      content_type: 'product',
      value: price,
      currency: product.currency,
    });

    // TikTok Pixel
    ttq('ViewContent', {
      contents: [{ content_id: productId, content_name: product.content_name }],
      value: price,
      currency: product.currency,
    });

    // GA4
    gtag('event', 'view_item', {
      currency: product.currency,
      value: price,
      items: [{
        item_id: productId,
        item_name: product.content_name,
        item_category: product.content_category,
        price,
        quantity: packSize,
      }]
    });
  }

  /**
   * AddToCart — fire when user adds product to cart
   */
  function trackAddToCart(productId = 'magnesium-gummies', packSize = 2) {
    const product = PRODUCT_DATA[productId] || {};
    const price = PACK_PRICES[packSize] || 279;

    fbq('track', 'AddToCart', {
      content_ids: [productId],
      content_name: product.content_name,
      content_type: 'product',
      value: price,
      currency: product.currency,
    });

    ttq('AddToCart', {
      contents: [{ content_id: productId, content_name: product.content_name, quantity: packSize, price }],
      value: price,
      currency: product.currency,
    });

    gtag('event', 'add_to_cart', {
      currency: product.currency,
      value: price,
      items: [{
        item_id: productId,
        item_name: product.content_name,
        price,
        quantity: packSize,
      }]
    });
  }

  /**
   * InitiateCheckout — fire when checkout page loads
   */
  function trackInitiateCheckout(cartState) {
    const { subtotal, items } = cartState;

    fbq('track', 'InitiateCheckout', {
      value: subtotal,
      currency: 'MAD',
      num_items: items.length,
    });

    ttq('InitiateCheckout', {
      value: subtotal,
      currency: 'MAD',
    });

    gtag('event', 'begin_checkout', {
      currency: 'MAD',
      value: subtotal,
      items: items.map(i => ({
        item_id: i.productId,
        item_name: i.name,
        price: i.price,
        quantity: i.qty,
      }))
    });
  }

  /**
   * Lead — fire when COD order is submitted (form submit)
   * NOTE: Do NOT use "Purchase" here. Purchase fires only on confirmed delivery.
   */
  function trackOrderSubmit(orderData) {
    const { subtotal, productId } = orderData;

    fbq('track', 'Lead', {
      value: subtotal,
      currency: 'MAD',
      content_name: 'COD Order Submitted',
    });

    ttq('SubmitForm', {
      value: subtotal,
      currency: 'MAD',
    });

    gtag('event', 'generate_lead', {
      currency: 'MAD',
      value: subtotal,
    });

    // Custom event for internal tracking
    gtag('event', 'cod_order_submitted', {
      value: subtotal,
      currency: 'MAD',
    });
  }

  /**
   * Purchase — fire ONLY on confirmed delivery
   * (Handled server-side or via postback when order is delivered)
   */
  function trackPurchase(orderData) {
    const { orderId, subtotal } = orderData;

    fbq('track', 'Purchase', {
      value: subtotal,
      currency: 'MAD',
      transaction_id: orderId,
    });

    gtag('event', 'purchase', {
      transaction_id: orderId,
      value: subtotal,
      currency: 'MAD',
    });
  }

  return {
    trackViewContent,
    trackAddToCart,
    trackInitiateCheckout,
    trackOrderSubmit,
    trackPurchase,
  };

})();
