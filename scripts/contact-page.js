import { boot } from './page-common.js';
import { waLink } from './storefront-config.js';
const { settings } = await boot('contact');
document.querySelector('[data-location]').textContent = settings.location || '';
const phone = document.querySelector('[data-phone]'); phone.textContent = settings.phone || settings.whatsapp || ''; phone.href = `tel:+${String(settings.whatsapp || '').replace(/\D/g, '')}`;
document.querySelector('[data-contact-whatsapp]').href = waLink(settings.whatsapp, 'Hello Goodys Textile, I would like to visit or make an order.');
