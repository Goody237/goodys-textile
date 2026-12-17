import { configureCurrency } from '../content/currency.js';

const json = path => fetch(path).then(response => {
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.json();
});

export const waLink = (number, message) =>
  `https://wa.me/${String(number || '').replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

export async function loadSiteSettings() {
  const fallback = await json('content/site.json');
  let settings = { ...fallback };
  try {
    const config = await import('../content/supabase-public-config.js');
    const baseUrl = config.SUPABASE_URL?.replace(/\/+$/, '');
    const key = config.SUPABASE_PUBLISHABLE_KEY?.trim();
    if (!baseUrl || !key) throw new Error('Public Supabase configuration is unavailable.');
    const response = await fetch(`${baseUrl}/rest/v1/storefront_settings_public?select=setting_key,setting_value`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }
    });
    if (!response.ok) throw new Error('Live settings could not be loaded.');
    const rows = await response.json();
    rows.forEach(row => { settings[row.setting_key] = row.setting_value; });
  } catch (error) {
    console.warn('Using local storefront settings.', error);
  }
  configureCurrency(settings);
  return settings;
}
