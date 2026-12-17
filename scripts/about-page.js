import { boot } from './page-common.js';
const { settings } = await boot('about');
document.querySelector('[data-about-title]').textContent = settings.about_title || 'More than fabric. A better selection process.';
document.querySelector('[data-about-text]').textContent = settings.about_text || '';
