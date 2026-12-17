import { boot } from './page-common.js';
import { productCard } from './catalogue.js';
import { bindCartButtons } from './cart.js';

const { products } = await boot('collections');
const grid = document.querySelector('[data-collection-products]');
const categories = [...new Set(products.map(product => product.category))].sort();
const filters = document.querySelector('[data-collection-filters]');
filters.innerHTML = `<button class="filter-chip is-active" data-category="all">All collections</button>${categories.map(category => `<button class="filter-chip" data-category="${category}">${category}</button>`).join('')}`;
function render(category = 'all') { grid.innerHTML = products.filter(product => category === 'all' || product.category === category).map(productCard).join(''); bindCartButtons(grid); }
filters.addEventListener('click', event => { const button = event.target.closest('[data-category]'); if (!button) return; filters.querySelectorAll('button').forEach(item => item.classList.toggle('is-active', item === button)); render(button.dataset.category); });
render();
