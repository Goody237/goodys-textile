import { formatCurrency } from '../content/currency.js';

const fallbackImage = 'assets/store-interior.jpg';
const isLiveProduct = product => product && typeof product.id === 'string';

function normalise(product) {
  return {
    ...product,
    id: String(product.id || product.supabase_id || ''),
    title: product.title || 'Goodys Textile fabric',
    category: product.category || 'Fabric collection',
    image: product.image_url || product.image || fallbackImage,
    gallery: Array.isArray(product.gallery) ? product.gallery : [],
    stock_status: product.stock_status || 'unconfirmed',
    price: Number(product.price),
    selling_unit: product.selling_unit || '',
    minimum_quantity: Number(product.minimum_quantity) || 1,
    quantity_step: Number(product.quantity_step) || 1
  };
}

export const statusLabel = product => ({
  in_stock: 'Available', out_of_stock: 'Out of stock', unconfirmed: 'Availability to be confirmed'
}[product.stock_status] || 'Availability to be confirmed');
export const unavailable = product => product.stock_status === 'out_of_stock';
export const priceText = product => Number.isFinite(product.price) && product.price > 0
  ? `${formatCurrency(product.price)}${product.selling_unit ? ` / ${product.selling_unit}` : ''}`
  : 'Contact for price';

export async function loadCatalogue() {
  let fallback = [];
  try {
    const data = await fetch('content/products.json').then(r => r.json());
    fallback = Array.isArray(data.products) ? data.products.map(normalise) : [];
  } catch (error) { console.warn('Local catalogue unavailable.', error); }
  try {
    const config = await import('../content/supabase-public-config.js');
    const baseUrl = config.SUPABASE_URL?.replace(/\/+$/, '');
    const key = config.SUPABASE_PUBLISHABLE_KEY?.trim();
    if (!baseUrl || !key) throw new Error('Public Supabase configuration is unavailable.');
    const response = await fetch(`${baseUrl}/rest/v1/catalogue_availability?select=*`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }
    });
    if (!response.ok) throw new Error('Live catalogue unavailable.');
    const live = (await response.json()).filter(isLiveProduct).map(normalise).map(product => ({
      ...product,
      legacy_ids: fallback
        .filter(local => String(local.supabase_id || '').toLowerCase() === product.id.toLowerCase())
        .map(local => String(local.id))
    }));
    return live.length ? live : fallback;
  } catch (error) {
    console.warn('Using local catalogue.', error);
    return fallback;
  }
}

export function productCard(product) {
  const safeTitle = product.title.replace(/[<>&"]/g, character => ({ '<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;' }[character]));
  return `<article class="product-card">
    <a class="product-image" href="product.html?id=${encodeURIComponent(product.id)}"><img src="${product.image}" alt="${safeTitle}" loading="lazy" decoding="async"></a>
    <div class="product-card-body"><p class="eyebrow">${product.category}</p><h3><a href="product.html?id=${encodeURIComponent(product.id)}">${safeTitle}</a></h3>
    <p class="product-price">${priceText(product)}</p><p class="availability ${unavailable(product) ? 'is-out' : ''}">${statusLabel(product)}</p>
    <div class="product-actions"><a class="text-link" href="product.html?id=${encodeURIComponent(product.id)}">View details</a><button class="button small" data-add="${product.id}" ${unavailable(product) ? 'disabled' : ''}>Add to cart</button></div></div>
  </article>`;
}
