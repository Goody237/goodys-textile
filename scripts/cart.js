import { cartEnquiry } from './whatsapp.js';
import { unavailable, priceText, statusLabel } from './catalogue.js';

export const CART_KEY = 'goodys-textile-cart-v1';
let entries = [];
let products = [];
let settings = {};

function read() { try { entries = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); if (!Array.isArray(entries)) entries = []; } catch { entries = []; } }
function save() { localStorage.setItem(CART_KEY, JSON.stringify(entries)); }
function find(id) { return products.find(product => product.id === id); }
function count() { return entries.length; }
function syncCount() { document.querySelectorAll('[data-cart-count]').forEach(node => { node.textContent = count(); }); }
function valid(product, quantity) { return Number.isFinite(quantity) && quantity >= product.minimum_quantity && ((quantity - product.minimum_quantity) / product.quantity_step) % 1 === 0; }

export function initialiseCart(nextProducts, nextSettings) {
  products = nextProducts; settings = nextSettings; read();
  const legacyIds = new Map(products.flatMap(product => (product.legacy_ids || []).map(id => [id, product.id])));
  entries = entries.map(entry => legacyIds.has(entry.id) ? { ...entry, id: legacyIds.get(entry.id) } : entry);
  entries = entries.filter(entry => find(entry.id) && !unavailable(find(entry.id)) && valid(find(entry.id), Number(entry.quantity)));
  save(); syncCount();
}

export function addToCart(id, quantity) {
  const product = find(id); if (!product || unavailable(product)) return false;
  const nextQuantity = Number(quantity) || product.minimum_quantity;
  if (!valid(product, nextQuantity)) return false;
  const existing = entries.find(entry => entry.id === id);
  if (existing) existing.quantity = nextQuantity; else entries.push({ id, quantity: nextQuantity });
  save(); syncCount(); return true;
}

export function bindCartButtons(scope = document) {
  scope.querySelectorAll('[data-add]').forEach(button => button.addEventListener('click', () => {
    if (addToCart(button.dataset.add)) { button.textContent = 'Added'; setTimeout(() => { button.textContent = 'Add to cart'; }, 1000); }
  }));
}

function renderDrawer() {
  const list = document.querySelector('[data-cart-items]'); const notice = document.querySelector('[data-cart-notice]');
  if (!list) return;
  if (!entries.length) { list.innerHTML = '<p class="empty-state">Your cart is empty. Add fabrics from the shop to begin.</p>'; notice.textContent = ''; return; }
  list.innerHTML = entries.map(entry => {
    const product = find(entry.id); return `<div class="cart-line"><div><strong>${product.title}</strong><small>${priceText(product)} · ${statusLabel(product)}</small></div><label>Qty <input type="number" min="${product.minimum_quantity}" step="${product.quantity_step}" value="${entry.quantity}" data-quantity="${product.id}"></label><button class="icon-button" data-remove="${product.id}" aria-label="Remove ${product.title}">×</button></div>`;
  }).join('');
  notice.textContent = 'Prices and availability are confirmed by Goodys Textile on WhatsApp.';
  list.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => { entries = entries.filter(entry => entry.id !== button.dataset.remove); save(); syncCount(); renderDrawer(); }));
  list.querySelectorAll('[data-quantity]').forEach(input => input.addEventListener('change', () => { const product = find(input.dataset.quantity); const entry = entries.find(item => item.id === product.id); if (valid(product, Number(input.value))) { entry.quantity = Number(input.value); save(); } else input.value = entry.quantity; }));
}

export function openCart() { renderDrawer(); document.querySelector('[data-cart-drawer]')?.showModal(); }
export function bindCartDrawer() {
  document.querySelectorAll('[data-open-cart]').forEach(button => button.addEventListener('click', openCart));
  document.querySelector('[data-close-cart]')?.addEventListener('click', () => document.querySelector('[data-cart-drawer]')?.close());
  document.querySelector('[data-cart-checkout]')?.addEventListener('click', () => {
    const form = document.querySelector('[data-cart-form]'); if (!form?.reportValidity()) return;
    const customer = Object.fromEntries(new FormData(form));
    if (customer.fulfillment === 'delivery' && !customer.address?.trim()) { form.elements.address.required = true; form.reportValidity(); return; }
    window.open(cartEnquiry(settings, entries, products, customer), '_blank', 'noopener');
  });
}
