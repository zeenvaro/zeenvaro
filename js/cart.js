/* ============================================================
   ZEENVARO — CART.JS
   Cart state management via localStorage
   ============================================================ */

const Cart = (() => {

  const STORAGE_KEY = 'zeenvaro_cart';
  const PRODUCTS = {
    magnesium: {
      id: 'magnesium-gummies',
      name: 'Magnésium Complex Gummies',
      image: 'product-main.png',
      offers: {
        1: { qty: 1, price: 199, perPot: 199,   label: '1 Pot',   badge: null },
        2: { qty: 2, price: 279, perPot: 139.5,  label: '2 Pots',  badge: 'MOST POPULAR' },
        3: { qty: 3, price: 399, perPot: 133,    label: '3 Pots',  badge: 'BEST VALUE' }
      }
    }
  };

  /* ── State ─────────────────────────────────────────────────── */
  let state = load();

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { items: [] };
    } catch {
      return { items: [] };
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateUI();
    dispatchChange();
  }

  function dispatchChange() {
    document.dispatchEvent(new CustomEvent('cart:change', { detail: getState() }));
  }

  /* ── Public API ─────────────────────────────────────────────── */

  function addItem(productId, packSize) {
    const product = PRODUCTS[productId];
    if (!product) return;
    const offer = product.offers[packSize];
    if (!offer) return;

    const existingIdx = state.items.findIndex(
      i => i.productId === productId && i.packSize === packSize
    );

    if (existingIdx > -1) {
      // Already in cart — replace instead of stacking (one offer at a time)
      state.items[existingIdx].qty = 1;
    } else {
      state.items.push({
        productId,
        packSize,
        qty: 1,
        name: product.name,
        image: product.image,
        packLabel: offer.label,
        price: offer.price,
        perPot: offer.perPot,
      });
    }

    save();
    return offer;
  }

  function removeItem(productId, packSize) {
    state.items = state.items.filter(
      i => !(i.productId === productId && i.packSize === packSize)
    );
    save();
  }

  function updateQty(productId, packSize, newQty) {
    if (newQty < 1) { removeItem(productId, packSize); return; }
    const item = state.items.find(
      i => i.productId === productId && i.packSize === packSize
    );
    if (item) { item.qty = newQty; save(); }
  }

  function clear() {
    state = { items: [] };
    save();
  }

  function getState() {
    const items = state.items;
    const subtotal = items.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const totalItems = items.reduce((sum, i) => sum + i.qty, 0);
    return { items, subtotal, totalItems };
  }

  function getProducts() { return PRODUCTS; }

  /* ── UI Updates ─────────────────────────────────────────────── */
  function updateUI() {
    const { totalItems } = getState();
    document.querySelectorAll('.cart-badge').forEach(badge => {
      badge.textContent = totalItems;
      badge.classList.toggle('visible', totalItems > 0);
    });
  }

  /* ── Init ───────────────────────────────────────────────────── */
  function init() {
    updateUI();
  }

  return { init, addItem, removeItem, updateQty, clear, getState, getProducts };

})();

// Auto-init
document.addEventListener('DOMContentLoaded', Cart.init);
