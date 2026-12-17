import { boot } from './page-common.js';
import { priceText, statusLabel, unavailable } from './catalogue.js';
import { addToCart } from './cart.js';
import { productEnquiry } from './whatsapp.js';

const { settings, products } = await boot('product');
const id = new URLSearchParams(location.search).get('id');
const product = products.find(item => item.id === id);
const page = document.querySelector('[data-product-page]');
if (!product) { page.innerHTML = '<section class="page-hero compact"><p class="eyebrow">CATALOGUE</p><h1>Fabric not found</h1><p>The item may no longer be published. Return to the shop to browse the current collection.</p><a class="button gold" href="shop.html">Browse the shop</a></section>'; }
else {
  const images = [product.image, ...product.gallery].filter(Boolean);
  page.innerHTML = `<section class="product-detail"><div class="product-gallery"><img src="${images[0]}" alt="${product.title}" width="900" height="900" decoding="async">${images.slice(1).map(image => `<img src="${image}" alt="" loading="lazy" decoding="async">`).join('')}</div><div class="product-info"><p class="eyebrow">${product.category}</p><h1>${product.title}</h1><p class="product-price large">${priceText(product)}</p><p class="availability ${unavailable(product) ? 'is-out' : ''}">${statusLabel(product)}</p><p>${product.description || 'Ask our team for details about this fabric.'}</p><dl><div><dt>Sold by</dt><dd>${product.selling_unit || 'Contact Goodys Textile'}</dd></div><div><dt>Minimum quantity</dt><dd>${product.minimum_quantity}${product.selling_unit ? ` ${product.selling_unit}` : ''}</dd></div></dl><label class="quantity-picker">Quantity <input type="number" min="${product.minimum_quantity}" step="${product.quantity_step}" value="${product.minimum_quantity}" data-product-quantity></label><div class="detail-actions"><button class="button gold" data-product-add ${unavailable(product) ? 'disabled' : ''}>Add to cart</button><a class="button outline" target="_blank" rel="noopener" href="${productEnquiry(settings, product)}">Enquire on WhatsApp</a></div></div></section>`;
  page.querySelector('[data-product-add]')?.addEventListener('click', () => { const quantity = Number(page.querySelector('[data-product-quantity]').value); if (addToCart(product.id, quantity)) page.querySelector('[data-product-add]').textContent = 'Added to cart'; });
}
