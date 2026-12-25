/* Small helpers shared by every module. */
export const $ = (id) => document.getElementById(id);
export const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const TAU = Math.PI * 2;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const rand = () => Math.random();
export const pick = (list) => list[(rand() * list.length) | 0];
/** Persian digits. */
const formats = [0, 1, 2].map((d) => new Intl.NumberFormat('fa-IR', { maximumFractionDigits: d }));
export const fa = (n, digits = 0) => formats[digits].format(n);
/** Money: the game counts in thousands of toman. */
export const mon = (n) => {
  if (n < 1000) return fa(Math.round(n)) + ' هزار';
  if (n < 1e6) return fa(n / 1000, n < 1e5 ? 2 : 0) + ' میلیون';
  return fa(n / 1e6, 2) + ' میلیارد';
};
/** Write only when the markup changed; keeps the per-frame HUD update cheap. */
export const setHTML = (el, html) => {
  if (el._html !== html) {
    el._html = html;
    el.innerHTML = html;
  }
};
export const cls = (el, name, on) => el.classList.toggle(name, !!on);
