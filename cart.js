// public/cart.js
// Shared cart state (localStorage) used by the catalog, stacks, and cart pages.
const CART_KEY = 'pepup_cart_v1';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
}
function saveCart(c) {
  localStorage.setItem(CART_KEY, JSON.stringify(c));
  updateCartCount();
}
function cartCount() {
  return getCart().reduce((n, i) => n + i.qty, 0);
}
function cartTotalCents() {
  return getCart().reduce((n, i) => n + i.priceCents * i.qty, 0);
}
function addToCart(item, qty = 1) {
  const c = getCart();
  const f = c.find((x) => x.code === item.code);
  if (f) { f.qty += qty; }
  else { c.push({ code: item.code, name: item.name, strength: item.strength, priceCents: item.priceCents, qty }); }
  saveCart(c);
}
function setQty(code, qty) {
  const c = getCart();
  const f = c.find((x) => x.code === code);
  if (!f) return;
  f.qty = Math.max(0, Math.floor(qty) || 0);
  if (f.qty === 0) { saveCart(c.filter((x) => x.code !== code)); return; }
  saveCart(c);
}
function removeFromCart(code) {
  saveCart(getCart().filter((x) => x.code !== code));
}
function clearCart() {
  saveCart([]);
}
function money(cents) {
  return '$' + (cents / 100).toFixed(2);
}
function updateCartCount() {
  const n = cartCount();
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = n ? `Cart (${n})` : 'Cart';
  });
}
document.addEventListener('DOMContentLoaded', updateCartCount);