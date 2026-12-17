import { waLink } from './storefront-config.js';
import { priceText, statusLabel } from './catalogue.js';

export function productEnquiry(settings, product) {
  return waLink(settings.whatsapp, product.whatsapp_text || `Hello Goodys Textile, I am interested in ${product.title}.\nAvailability: ${statusLabel(product)}.`);
}

export function cartEnquiry(settings, entries, products, customer = {}) {
  const lines = ['Hello Goodys Textile, I would like to enquire about the following cart selection:', ''];
  entries.forEach((entry, index) => {
    const product = products.find(item => item.id === entry.id);
    if (product) lines.push(`${index + 1}. ${product.title} — ${entry.quantity} ${product.selling_unit || ''} (${priceText(product)})`);
  });
  if (customer.name) lines.push('', `Name: ${customer.name}`);
  if (customer.phone) lines.push(`Phone: ${customer.phone}`);
  if (customer.fulfillment) lines.push(`Fulfilment: ${customer.fulfillment === 'pickup' ? 'Shop pickup' : 'Delivery'}`);
  if (customer.address) lines.push(`Address: ${customer.address}`);
  if (customer.note) lines.push(`Note: ${customer.note}`);
  lines.push('', settings.order_whatsapp_message || 'Please confirm final availability and pricing. This is an enquiry, not a confirmed order.');
  return waLink(settings.whatsapp, lines.join('\n'));
}
