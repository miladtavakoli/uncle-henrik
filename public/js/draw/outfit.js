/* Clothes, hair, hats and belongings of the people. Same 100-unit box as people.js; o is a look from cast.js. */
import { el, mix, pa, rr } from './kit.js';

const dark = (color, k = 0.22) => mix(color, '#000000', k);

const LONG_BACK = 'M-16 -84Q-17 -100 0 -100Q17 -100 16 -84L18 -56Q9 -52 0 -53Q-9 -52 -18 -56z';
/** Behind the body. */
export function drawBack(c, o, bw) {
  if (o.do === 'long') pa(c, LONG_BACK, dark(o.hair, 0.12));
  if (o.pack) {
    rr(c, -bw - 5, -64, bw * 2 + 10, 32, 8, o.pack);
    rr(c, -bw - 5, -46, bw * 2 + 10, 14, 6, dark(o.pack));
  }
  if (o.cane) pa(c, `M${bw + 5} -1V-36Q${bw + 5} -42 ${bw + 11} -41`, '', '#6b4427', 2.8);
}

/** Patterns of the clothes; the caller has clipped to the body. */
const TOPS = {
  stripes(c, o) {
    c.fillStyle = o.c2;
    for (let y = -64; y < -12; y += 8) c.fillRect(-30, y, 60, 3.6);
  },
  check(c, o) {
    c.fillStyle = o.c2 + '99';
    for (let y = -66; y < -12; y += 9) c.fillRect(-30, y, 60, 3);
    for (let x = -19; x < 26; x += 9) c.fillRect(x, -72, 3, 60);
    c.fillStyle = dark(o.coat);
    c.fillRect(-0.6, -70, 1.2, 50);
  },
  dots(c, o) {
    for (let row = 0; row < 7; row++) for (let i = -3; i < 4; i++) el(c, i * 8 + (row % 2) * 4, -62 + row * 7.5, 1.7, 1.7, o.c2);
  },
  suit(c, o) {
    pa(c, 'M-7 -72L0 -38L7 -72z', o.c2);
    if (o.tie) pa(c, 'M-2.400 -65H2.400L1.600 -61L3 -46L0 -41L-3 -46L-1.600 -61z', o.tie);
    pa(c, 'M-7 -70L-11 -54L0 -37zM7 -70L11 -54L0 -37z', dark(o.coat));
    el(c, 0, -33.5, 1.4, 1.4, dark(o.coat, 0.4));
    pa(c, 'M6 -52H11V-55L8.500 -53.500z', o.tie || o.bow);
  },
  apron(c, o) {
    c.fillStyle = o.c2;
    c.fillRect(-8, -56, 16, 14);
    c.fillRect(-14, -43, 28, 40);
    pa(c, 'M-7 -55L-5 -70M7 -55L5 -70', '', o.c2, 2.2);
    pa(c, 'M-6 -36H6V-29Q0 -26 -6 -29z', dark(o.c2, 0.14));
  },
  overall(c, o) {
    c.fillStyle = o.c2;
    c.fillRect(-9, -54, 18, 14);
    c.fillRect(-30, -42, 60, 30);
    pa(c, 'M-8 -53L-9 -72M8 -53L9 -72', '', o.c2, 4);
    for (const x of [-7, 7]) el(c, x, -52, 1.7, 1.7, '#ffc531');
    rr(c, -5, -50, 10, 7, 1.5, dark(o.c2, 0.16));
  },
  vneck(c, o) {
    pa(c, 'M-7 -72L0 -56L7 -72z', o.c2);
    pa(c, 'M-7.500 -71L0 -54.500L7.500 -71', '', dark(o.coat), 2.4);
    pa(c, 'M-22 -44l5 -4 5 4 5 -4 5 4 5 -4 5 4 5 -4 5 4 5 -4', '', o.c2, 2);
  },
  number(c, o) {
    pa(c, 'M-5 -70Q0 -62 5 -70', '', o.c2, 2.6);
    pa(c, 'M-6 -52L-2.500 -55V-41M3 -54H8V-48H3.500V-41H8.500', '', o.c2, 2.4);
  },
  zip(c, o) {
    pa(c, 'M0 -66V-24', '', o.c2, 1.8);
    pa(c, 'M-8 -70L0 -61L8 -70', '', dark(o.coat), 4);
    c.fillStyle = o.c2;
    c.fillRect(-30, -45, 60, 2.6);
  },
  collar(c, o) {
    pa(c, 'M0 -62Q-9 -56 -10 -68L-4 -71zM0 -62Q9 -56 10 -68L4 -71z', o.c2);
    for (const y of [-55, -48, -41]) el(c, 0, y, 1.4, 1.4, o.c2);
  },
  belt(c, o) {
    c.fillStyle = o.c2;
    c.fillRect(-30, -45.5, 60, 4);
    rr(c, -3, -46.5, 6, 6, 1, dark(o.c2));
    pa(c, 'M-6 -71Q0 -58 6 -71', '', dark(o.coat), 2);
  },
  shawl(c, o) {
    pa(c, 'M-20 -72H20V-54L0 -40L-20 -54z', o.c2);
    pa(c, 'M-20 -58L0 -45L20 -58', '', dark(o.c2, 0.18), 1.8);
    el(c, 0, -52, 2.2, 2.2, '#ffc531');
  },
};
/** Returns false when the look has no pattern of its own. */
export function drawTop(c, o, bw) {
  if (!TOPS[o.top]) return false;
  TOPS[o.top](c, o);
  c.fillStyle = '#0000001a';
  c.fillRect(bw * 0.45, -74, 30, 64);
  return true;
}

/** Over the clothes. */
export function drawBelongings(c, o, bw) {
  if (o.pack) for (const s of [-1, 1]) pa(c, `M${s * 8} -66Q${s * 10} -50 ${s * 9} -38`, '', dark(o.pack), 3);
  if (o.bow) pa(c, 'M0 -64L-6 -67.500V-60.500zM0 -64L6 -67.500V-60.500z', o.bow);
  if (o.beads) for (let i = -3; i < 4; i++) el(c, i * 2.6, -61 - i * i * 0.6, 1.7, 1.7, o.beads);
  if (o.paper) {
    rr(c, -bw - 8, -44, 13, 17, 1, '#fff6e3');
    pa(c, `M${-bw - 6} -40h9M${-bw - 6} -36h9M${-bw - 6} -32h6`, '', '#6b7a8f', 1.4);
  }
}

/* ---- head ---- */
/** Hair behind the face. */
export function drawHairBack(c, o) {
  const { hair } = o;
  if (o.do === 'long') return el(c, 0, -84, 16.5, 16.5, hair);
  if (o.do === 'curly') {
    const n = o.f ? 11 : 9;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (o.f ? -0.28 + (1.56 * i) / (n - 1) : (1.0 * i) / (n - 1));
      el(c, Math.cos(a) * (o.f ? 17 : 14), -86 - Math.sin(a) * 14, 6.4, 6.4, hair);
    }
    return;
  }
  if (!o.f) return;
  el(c, 0, -83, 16.5, 17, hair);
  if (o.do === 'bun') {
    el(c, 0, -103, 8, 7.5, hair);
    pa(c, 'M-6 -99Q0 -96 6 -99', '', dark(hair), 1.6);
  } else if (o.do === 'pony') {
    pa(c, 'M10 -95Q28 -98 26 -76Q25 -66 19 -62Q21 -76 12 -84z', hair);
    el(c, 14, -93, 3, 3, '#ffc531');
  } else if (o.do === 'braids') {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) el(c, s * (14.5 + (i % 2)), -76 + i * 6, 4.4, 4.2, i % 2 ? dark(hair, 0.12) : hair);
      el(c, s * 15, -47.5, 3, 3, '#e0213f');
    }
  } else if (o.do !== 'short') for (const s of [-1, 1]) el(c, s * 12.5, -70, 5.5, 11, hair);
}
export function drawBeard(c, o) {
  if (o.beard === 'goatee') pa(c, 'M-6 -71Q0 -74 6 -71Q6.500 -60 0 -58Q-6.500 -60 -6 -71z', o.hair);
  else if (o.beard === 'long') pa(c, 'M-13.500 -80Q-14 -60 -5 -54Q0 -48 5 -54Q14 -60 13.500 -80Q9 -74 0 -75Q-9 -74 -13.500 -80z', o.hair);
  else if (o.beard) pa(c, 'M-13.500 -80Q-13 -62 0 -61Q13 -62 13.500 -80Q9 -74 0 -75Q-9 -74 -13.500 -80z', o.hair);
}
const FRINGE = {
  woman: 'M-15 -78Q-17 -99 0 -99Q17 -99 15 -78Q12 -91 1 -91Q-10 -91 -15 -78z',
  short: 'M-15 -76Q-18 -100 1 -100Q18 -99 15 -77Q13 -86 9 -90Q-2 -84 -12 -88Q-13 -82 -15 -76z',
  man: 'M-14.500 -82Q-17 -101 1 -101Q17 -101 14.500 -82Q12 -90 8 -91Q-4 -89 -10 -92Q-13 -88 -14.500 -82z',
  side: 'M-14.500 -82Q-17 -98 -6 -101Q17 -104 14.500 -82Q13 -88 10 -91Q-2 -90 -8 -96Q-9 -89 -13 -87z',
  spiky: 'M-14.500 -82L-17 -96L-10 -95L-10 -105L-3 -98L2 -107L6 -98L13 -103L12 -94L17 -92L14.500 -82Q12 -91 0 -91T-14.500 -82z',
  bald: 'M-14.500 -78Q-17 -86 -13 -90L-12 -80zM14.500 -78Q17 -86 13 -90L12 -80z',
};
const HATS = {
  brim: { crown: 'M-15 -88Q-16 -103 0 -103Q16 -103 15 -88z', trim: 'M-22 -88Q0 -94 22 -88Q0 -83 -22 -88z' },
  flat: { crown: 'M-15 -88Q-16 -103 0 -103Q16 -103 15 -88z', trim: 'M-15 -89Q4 -92 22 -86Q8 -84 -15 -86z' },
  cap: { crown: 'M-15 -88Q-16 -103 0 -103Q16 -103 15 -88z', trim: 'M-15 -89Q4 -92 22 -86Q8 -84 -15 -86z' },
  straw: { crown: 'M-13 -89L-11 -104Q0 -107 11 -104L13 -89z', trim: 'M-25 -88Q0 -97 25 -88Q0 -81 -25 -88z', band: '#e0213f' },
  beanie: { crown: 'M-15.500 -88Q-16 -106 0 -106Q16 -106 15.500 -88z', trim: 'M-16.500 -93H16.500V-86H-16.500z' },
  beret: { crown: 'M-16 -92Q-22 -104 0 -106Q26 -106 19 -93Q10 -96 0 -94Q-10 -93 -16 -92z', trim: 'M-15 -94Q0 -98 15 -94V-90Q0 -94 -15 -90z' },
  chef: {
    crown: 'M-13 -90V-99Q-22 -104 -15 -111Q-10 -116 -4 -113Q0 -118 5 -113Q12 -116 16 -110Q21 -103 13 -99V-90z',
    trim: 'M-14 -95H14V-88H-14z',
    soft: 0.08,
  },
};
/** Hair over the forehead, headscarf and hat. */
export function drawHairFront(c, o) {
  if (o.f) {
    pa(c, o.do === 'short' ? FRINGE.short : FRINGE.woman, o.hair);
    if (o.scarf) {
      pa(c, 'M-17 -76Q-19 -102 0 -102Q19 -102 17 -76Q13 -93 0 -93Q-13 -93 -17 -76z', o.scarf);
      pa(c, 'M-16 -78Q-14 -62 -4 -62L-12 -54zM16 -78Q14 -62 4 -62L12 -54z', o.scarf);
    }
    for (const x of [-14.5, 14.5]) el(c, x, -73, 1.5, 1.5, '#ffc531');
  } else if (o.do === 'bald') pa(c, FRINGE.bald, o.hair);
  else if (!o.hat) pa(c, FRINGE[o.do] || FRINGE.man, o.hair);
  else {
    c.fillStyle = o.hair;
    for (const x of [-14.5, 11]) c.fillRect(x, -86, 3.5, 8);
  }
  if (o.flower) {
    for (let i = 0; i < 5; i++) el(c, 12 + Math.cos(i * 1.257) * 3, -92 + Math.sin(i * 1.257) * 3, 2.6, 2.6, o.flower);
    el(c, 12, -92, 1.8, 1.8, '#fff6e3');
  }
  if (o.hat) {
    const [kind, color] = o.hat;
    const hat = HATS[kind];
    pa(c, hat.crown, color);
    if (hat.band) pa(c, 'M-13 -92Q0 -96 13 -92', '', hat.band, 3.4);
    pa(c, hat.trim, dark(color, hat.soft));
  }
  if (o.phones) {
    pa(c, 'M-15 -82Q-17 -103 0 -103Q17 -103 15 -82', '', o.phones, 2.8);
    for (const s of [-1, 1]) rr(c, s * 15.5 - 3, -86, 6, 11, 3, o.phones);
  }
}
