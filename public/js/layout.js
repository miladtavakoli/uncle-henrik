/* Where everything stands. Recomputed on resize and whenever the neighbourhood grows. */
import { cellar, tier, tierIndex } from './state.js';
import { clamp } from './util.js';

const BUBBLE = 90; // height of an order bubble with its gap
const ROW_BUBBLE = 68; // the compact bubble used with two rows
const ROW_FEET = 32; // room for the refuse button under the feet, two rows
const SHORT = 430; // a stage lower than this packs the two rows tighter

export const L = { W: 800, H: 500, cells: {}, slot: () => ({ x: 0, y: 0 }) };

export function computeLayout(W, H) {
  const { slots, zoom } = tier();
  const nar = W < 640;
  const road = Math.round((nar ? 26 : 40) * (0.6 + 0.4 * zoom));
  const hw = nar ? Math.max(84, W * 0.3 * zoom) : clamp(W * 0.32, 230, 400) * zoom;
  const free = W - hw - (nar ? 0 : 20);
  const minSlot = nar ? 64 : 94;
  const perRow = Math.floor(free / minSlot);
  const twoRows = slots > perRow && !(H < SHORT && slots < 5); // a short phone keeps one row a little longer
  const top = twoRows ? Math.min(perRow, Math.ceil(slots / 2)) : Math.min(slots, perRow);
  const bottom = twoRows ? Math.min(slots - top, Math.floor(W / minSlot)) : 0;
  const short = H < SHORT;
  const rowBubble = short ? ROW_BUBBLE - 4 : ROW_BUBBLE;
  const rowFeet = short ? ROW_FEET - 8 : ROW_FEET;
  const keys = cellar();

  let sh = Math.round(H * (twoRows ? (nar ? (short ? 0.69 : 0.65) : 0.62) : nar ? 0.5 : 0.54));
  let ch = clamp(sh * 0.4, 72, 150) * zoom;
  let gy;
  let gy2 = 0;
  if (twoRows) {
    ch = clamp((sh - 2 * (rowBubble + rowFeet) - 8) / 2, 34, 110 * zoom);
    gy2 = sh - rowFeet;
    gy = Math.round(gy2 - ch - rowBubble - rowFeet);
  } else {
    gy = sh - road - 6;
    ch = Math.max(44, Math.min(ch, gy - BUBBLE - 26));
  }
  const slotW = Math.min(free / top, bottom ? W / bottom : Infinity);
  const bubble = Math.floor(clamp(slotW - 5, 60, 124));

  const cols = keys.length > 4 ? (nar ? 3 : 6) : nar ? 2 : 4;
  const rows = Math.ceil(keys.length / cols);
  const cw = W / cols;
  const rh = (H - sh) / rows;
  const side = nar; // plate beside the machine instead of under it
  const cells = {};
  keys.forEach((k, i) => {
    const x = (cols - 1 - (i % cols)) * cw;
    const y = sh + ((i / cols) | 0) * rh;
    cells[k] = {
      x,
      y,
      w: cw,
      h: rh,
      px: x + (side ? cw * 0.76 : cw / 2),
      py: y + rh - (side ? 14 : 78),
      s: side ? Math.min(cw * 0.44, rh * 0.74) : Math.min(cw * 0.7, rh - 108),
    };
  });

  Object.assign(L, {
    refuseW: Math.min(78, bubble),
    refuseY: twoRows ? (short ? 20 : 14) : nar ? 26 : 18,
    W,
    H,
    nar,
    zoom,
    sh,
    road,
    gy,
    gy2,
    twoRows,
    ch,
    hw,
    free,
    top,
    bottom,
    bubble,
    cells,
    cols,
    slots: top + bottom,
    tier: tierIndex(),
    /** Feet of the customer in slot i. */
    slot: (i) => (i < top ? { x: (free * (i + 0.5)) / top + (nar ? 1 : 4), y: gy } : { x: (W * (i - top + 0.5)) / bottom, y: gy2 }),
  });
}
