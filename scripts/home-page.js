import { boot } from './page-common.js';
import { productCard } from './catalogue.js';
import { bindCartButtons } from './cart.js';
import { waLink } from './storefront-config.js';

const { settings, products } = await boot('home');
document.querySelector('[data-hero-title]').textContent = settings.hero_title || 'Luxury fabrics. Endless possibilities.';
document.querySelector('[data-hero-text]').textContent = settings.hero_text || '';
document.querySelector('[data-about-title]').textContent = settings.about_title || 'More than fabric. A better selection process.';
document.querySelector('[data-about-text]').textContent = settings.about_text || '';
document.querySelector('[data-home-whatsapp]').href = waLink(settings.whatsapp, 'Hello Goodys Textile, I am looking for a fabric.');
const featured = products.filter(product => product.featured).slice(0, 4);
document.querySelector('[data-featured-products]').innerHTML = (featured.length ? featured : products.slice(0, 4)).map(productCard).join('');
bindCartButtons(document.querySelector('[data-featured-products]'));
