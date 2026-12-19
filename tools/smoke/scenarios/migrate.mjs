export default async function ({ window, document, runFrames, vis, check }) {
  check('continue button visible for migrated save', vis('btnContinueGame'));
  document.getElementById('btnContinueGame').click(); runFrames(5);
  check('pineapple count restored from v2', document.getElementById('pineappleCount').textContent.startsWith('2 /'), document.getElementById('pineappleCount').textContent);
  check('clues restored from v2', document.getElementById('progressText').textContent.startsWith('2 /'), document.getElementById('progressText').textContent);
}
