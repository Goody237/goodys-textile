import { boot } from './page-common.js';
import { priceText, unavailable } from './catalogue.js';
import { waLink } from './storefront-config.js';

const { settings, products } = await boot('wholesale');
const grid = document.querySelector('[data-wholesale-products]');
const selection = new Map();
function render() {
  grid.innerHTML = products.map(product => `<label class="wholesale-product"><input type="checkbox" data-select="${product.id}" ${unavailable(product) ? 'disabled' : ''}><span><strong>${product.title}</strong><small>${product.category} · ${priceText(product)}</small></span>${unavailable(product) ? '<em>Unavailable</em>' : ''}</label>`).join('');
  grid.querySelectorAll('[data-select]').forEach(input => input.addEventListener('change', () => { if (input.checked) selection.set(input.dataset.select, 1); else selection.delete(input.dataset.select); update(); }));
  update();
}
function update() { const panel = document.querySelector('[data-wholesale-selection]'); panel.innerHTML = selection.size ? [...selection].map(([id, qty]) => { const product = products.find(item => item.id === id); return `<label>${product.title}<input type="number" min="${product.minimum_quantity}" step="${product.quantity_step}" value="${qty}" data-wholesale-quantity="${id}"></label>`; }).join('') : '<p class="empty-state">Select fabrics to build your request.</p>'; panel.querySelectorAll('[data-wholesale-quantity]').forEach(input => input.addEventListener('change', () => selection.set(input.dataset.wholesaleQuantity, Number(input.value) || 1))); }
document.querySelector('[data-wholesale-form]').addEventListener('submit', event => { event.preventDefault(); const form = event.currentTarget; if (!form.reportValidity() || !selection.size) { document.querySelector('[data-wholesale-note]').textContent = selection.size ? 'Complete the required contact fields.' : 'Select at least one fabric first.'; return; } const customer = Object.fromEntries(new FormData(form)); const lines = ['Hello Goodys Textile, I would like to request a wholesale quote:', '']; [...selection].forEach(([id, quantity], index) => { const product = products.find(item => item.id === id); lines.push(`${index + 1}. ${product.title} — quantity: ${quantity}`); }); lines.push('', `Name: ${customer.name}`, `Phone: ${customer.phone}`, `Business: ${customer.business || 'Not provided'}`, `Location: ${customer.location}`, customer.requirements ? `Requirements: ${customer.requirements}` : '', '', settings.wholesale_whatsapp_message || 'Please confirm wholesale pricing and availability.'); window.open(waLink(settings.whatsapp, lines.filter(Boolean).join('\n')), '_blank', 'noopener'); });
render();
