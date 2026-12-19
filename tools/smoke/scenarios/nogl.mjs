export default async function ({ window, vis, check }) {
  check('WebGL fallback screen shows', vis('webglFallback'));
  window.dispatchEvent(new window.ErrorEvent('error', { error: new Error('WebGL unavailable'), message: 'WebGL unavailable' }));
  check('crash banner suppressed while fallback shows', !vis('crashBanner'));
}
