/* Installing on a phone. Browsers allow it only over HTTPS (or on localhost). */
import { $ } from './util.js';

const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const framed = window.self !== window.top;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function setupInstall() {
  if (framed || installed) return;
  if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (isIOS) $('iosHint').hidden = false;

  const button = $('bInstall');
  let prompt;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    prompt = e;
    button.hidden = false;
  });
  addEventListener('appinstalled', () => (button.hidden = true));
  button.onclick = async () => {
    button.hidden = true;
    await prompt.prompt();
  };
}
