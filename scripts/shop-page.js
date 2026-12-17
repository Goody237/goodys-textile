import { boot } from './page-common.js';
import { productCard } from './catalogue.js';
import { bindCartButtons } from './cart.js';

const { products } = await boot('shop');
const grid = document.querySelector('[data-shop-products]');
const search = document.querySelector('[data-shop-search]');
const category = document.querySelector('[data-shop-category]');
const sort = document.querySelector('[data-shop-sort]');
const count = document.querySelector('[data-shop-count]');
const categories = [...new Set(products.map(product => product.category))].sort();
category.insertAdjacentHTML('beforeend', categories.map(name => `<option value="${name}">${name}</option>`).join(''));
function render() {
  const term = search.value.trim().toLowerCase();
  let shown = products.filter(product => (category.value === 'all' || product.category === category.value) && `${product.title} ${product.category} ${product.description || ''}`.toLowerCase().includes(term));
  if (sort.value === 'name-asc') shown.sort((a, b) => a.title.localeCompare(b.title));
  if (sort.value === 'name-desc') shown.sort((a, b) => b.title.localeCompare(a.title));
  if (sort.value === 'featured') shown.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.title.localeCompare(b.title));
  count.textContent = `${shown.length} fabric${shown.length === 1 ? '' : 's'} found`;
  grid.innerHTML = shown.length ? shown.map(productCard).join('') : '<p class="empty-state">No fabrics match that search. Try another term or category.</p>';
  bindCartButtons(grid);
}
[search, category, sort].forEach(control => control.addEventListener('input', render));
render();
