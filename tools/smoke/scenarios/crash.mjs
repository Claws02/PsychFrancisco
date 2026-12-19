export default async function ({ window, vis, check }) {
  window.dispatchEvent(new window.ErrorEvent('error', { error: new Error('boom'), message: 'boom' }));
  check('crash banner shows on a real script error', vis('crashBanner'));
}
