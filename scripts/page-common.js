import { loadSiteSettings } from './storefront-config.js';
import { loadCatalogue } from './catalogue.js';
import { initialiseCart, bindCartDrawer } from './cart.js';
import { renderShell } from './shared-ui.js';
import { scrollToTopOnNavigation } from './navigation.js';

export async function boot(page) {
  const [settings, products] = await Promise.all([loadSiteSettings(), loadCatalogue()]);
  renderShell(page, settings);
  initialiseCart(products, settings);
  bindCartDrawer();
  scrollToTopOnNavigation();
  return { settings, products };
}
