/* ============================================================
   SHE BLOOMS — Flower data + parametric SVG flower generator
   12 flowers, each rendered on-brand (e& red family), no images.
   Axes used for face→flower matching:
     e = elongation   (round 0 … long 1)
     s = softness     (angular 0 … soft/round 1)
     f = fullness     (delicate 0 … full/lush 1)
     p = petite       (bold features 0 … fine/delicate 1)
     r = radiance     (reserved 0 … open/glowing 1)
   ============================================================ */

/* --- Petal shape library (drawn from origin, growing "up" -y) --- */
const PETALS = {
  round:   (l, w) => `M0,0 C ${-w},${-l*0.35} ${-w*0.85},${-l*0.85} 0,${-l} C ${w*0.85},${-l*0.85} ${w},${-l*0.35} 0,0 Z`,
  point:   (l, w) => `M0,0 C ${-w},${-l*0.45} ${-w*0.45},${-l*0.92} 0,${-l} C ${w*0.45},${-l*0.92} ${w},${-l*0.45} 0,0 Z`,
  notch:   (l, w) => `M0,0 C ${-w},${-l*0.4} ${-w*0.95},${-l*0.86} ${-w*0.24},${-l*0.98} C ${-w*0.08},${-l*0.9} ${w*0.08},${-l*0.9} ${w*0.24},${-l*0.98} C ${w*0.95},${-l*0.86} ${w},${-l*0.4} 0,0 Z`,
  slender: (l, w) => `M0,0 C ${-w*0.7},${-l*0.4} ${-w*0.45},${-l*0.9} 0,${-l} C ${w*0.45},${-l*0.9} ${w*0.7},${-l*0.4} 0,0 Z`,
  ruffle:  (l, w) => `M0,0 C ${-w},${-l*0.3} ${-w*1.06},${-l*0.7} ${-w*0.3},${-l*0.95} C ${-w*0.1},${-l*1.02} ${w*0.1},${-l*1.02} ${w*0.3},${-l*0.95} C ${w*1.06},${-l*0.7} ${w},${-l*0.3} 0,0 Z`,
  spike:   (l, w) => `M0,0 L ${-w*0.5},${-l*0.55} L 0,${-l} L ${w*0.5},${-l*0.55} Z`,
};

/* --- The 12 flowers --- */
export const FLOWERS = {
  rose: {
    name: "Rose", archetype: "The Icon",
    vibe: "You lead with heart — and command every room you enter.",
    traits: ["Passionate", "Magnetic", "Bold"],
    why: "Your full, beautifully balanced features carry the rose’s timeless, layered elegance.",
    chip: "#C8102E",
    grad: ["#C8102E", "#7A0C1C", "#EA5468"],
    layers: [
      { n: 8, shape: "round", len: 62, wid: 30, rot: 0 },
      { n: 8, shape: "round", len: 48, wid: 26, rot: 22, op: 0.98 },
      { n: 6, shape: "round", len: 34, wid: 22, rot: 10 },
      { n: 5, shape: "round", len: 22, wid: 18, rot: 30 },
    ],
    center: { type: "dot", r: 9 },
    axes: { e: 0.45, s: 0.55, f: 0.85, p: 0.35, r: 0.55 },
  },
  orchid: {
    name: "Orchid", archetype: "The Visionary",
    vibe: "Rare, refined and impossible to imitate.",
    traits: ["Elegant", "Independent", "Exotic"],
    why: "Your long, graceful lines echo the orchid’s exotic poise.",
    chip: "#C42A6B",
    grad: ["#C42A6B", "#6E1438", "#E86AA0"],
    layers: [
      { n: 5, shape: "round", len: 70, wid: 42, rot: 0 },
      { n: 5, shape: "point", len: 42, wid: 18, rot: 36, op: 0.9 },
    ],
    center: { type: "dot", r: 11 },
    axes: { e: 0.85, s: 0.50, f: 0.35, p: 0.55, r: 0.45 },
  },
  lotus: {
    name: "Lotus", archetype: "The Resilient",
    vibe: "You rise — serene, unshaken, above it all.",
    traits: ["Serene", "Strong", "Pure"],
    why: "Your composed, symmetrical features mirror the lotus’s quiet strength.",
    chip: "#E0577A",
    grad: ["#E0577A", "#8A1C3C", "#F2A0B6"],
    layers: [
      { n: 8, shape: "point", len: 78, wid: 30, rot: 0 },
      { n: 8, shape: "point", len: 58, wid: 26, rot: 22, op: 0.95 },
      { n: 6, shape: "point", len: 38, wid: 22, rot: 11 },
    ],
    center: { type: "dot", r: 8 },
    axes: { e: 0.60, s: 0.35, f: 0.45, p: 0.45, r: 0.42 },
  },
  cherry: {
    name: "Cherry Blossom", archetype: "The Gentle Spirit",
    vibe: "Soft power that makes the whole world pause.",
    traits: ["Gentle", "Graceful", "Hopeful"],
    why: "Your delicate, soft features bloom like cherry blossom in spring.",
    chip: "#F0859B",
    grad: ["#F0859B", "#C24A66", "#FCD0DA"],
    layers: [
      { n: 5, shape: "notch", len: 58, wid: 40, rot: 0 },
    ],
    center: { type: "stamen", r: 6, n: 9, len: 16, dot: 2.4 },
    axes: { e: 0.40, s: 0.80, f: 0.30, p: 0.85, r: 0.65 },
  },
  protea: {
    name: "Protea", archetype: "The Trailblazer",
    vibe: "Built to stand out — and to stand firm.",
    traits: ["Bold", "Brave", "Original"],
    why: "Your strong, architectural features match the protea’s daring form.",
    chip: "#A8172E",
    grad: ["#A8172E", "#5E0B18", "#D6485E"],
    layers: [
      { n: 18, shape: "spike", len: 80, wid: 20, rot: 0 },
      { n: 16, shape: "spike", len: 60, wid: 17, rot: 11, op: 0.95 },
      { n: 14, shape: "spike", len: 40, wid: 15, rot: 6 },
    ],
    center: { type: "tuft", r: 15, n: 22, len: 13 },
    axes: { e: 0.55, s: 0.20, f: 0.70, p: 0.20, r: 0.35 },
  },
  dahlia: {
    name: "Dahlia", archetype: "The Creative",
    vibe: "Endlessly layered, endlessly you.",
    traits: ["Creative", "Vivid", "Dignified"],
    why: "Your intricate, expressive features reflect the dahlia’s rich detail.",
    chip: "#C42148",
    grad: ["#C42148", "#7A0E2A", "#E8607E"],
    layers: [
      { n: 12, shape: "point", len: 74, wid: 24, rot: 0 },
      { n: 12, shape: "point", len: 60, wid: 22, rot: 15, op: 0.96 },
      { n: 10, shape: "point", len: 46, wid: 20, rot: 8 },
      { n: 8, shape: "point", len: 30, wid: 16, rot: 22 },
    ],
    center: { type: "dot", r: 8 },
    axes: { e: 0.50, s: 0.45, f: 0.80, p: 0.45, r: 0.70 },
  },
  peony: {
    name: "Peony", archetype: "The Heartful",
    vibe: "Warmth that quietly draws everyone in.",
    traits: ["Warm", "Generous", "Lush"],
    why: "Your soft, full features radiate the peony’s abundant warmth.",
    chip: "#E26288",
    grad: ["#E26288", "#A8324F", "#F7B8C8"],
    layers: [
      { n: 10, shape: "ruffle", len: 66, wid: 34, rot: 0 },
      { n: 10, shape: "ruffle", len: 54, wid: 32, rot: 18, op: 0.97 },
      { n: 8, shape: "ruffle", len: 40, wid: 30, rot: 10 },
      { n: 7, shape: "ruffle", len: 28, wid: 26, rot: 25 },
    ],
    center: { type: "dot", r: 7 },
    axes: { e: 0.35, s: 0.75, f: 0.95, p: 0.40, r: 0.60 },
  },
  sunflower: {
    name: "Sunflower", archetype: "The Radiant",
    vibe: "You turn every room toward the light.",
    traits: ["Joyful", "Loyal", "Uplifting"],
    why: "Your bright, open expression shines like a sunflower in full sun.",
    chip: "#E0552E",
    grad: ["#E0552E", "#A8331C", "#F0894C"],
    layers: [
      { n: 18, shape: "point", len: 74, wid: 18, rot: 0 },
      { n: 18, shape: "point", len: 74, wid: 18, rot: 10, op: 0.8 },
    ],
    center: { type: "disc", r: 30 },
    axes: { e: 0.45, s: 0.55, f: 0.60, p: 0.30, r: 0.95 },
  },
  jasmine: {
    name: "Jasmine", archetype: "The Enchantress",
    vibe: "Subtle, unforgettable, somehow everywhere at once.",
    traits: ["Charming", "Sweet", "Magnetic"],
    why: "Your fine, delicate features carry the jasmine’s quiet magnetism.",
    chip: "#D98098",
    grad: ["#E7AEBE", "#C45E78", "#FBE6EC"],
    layers: [
      { n: 6, shape: "slender", len: 60, wid: 26, rot: 0 },
    ],
    center: { type: "gold", r: 7 },
    axes: { e: 0.62, s: 0.70, f: 0.25, p: 0.90, r: 0.60 },
  },
  lily: {
    name: "Lily", archetype: "The Poised",
    vibe: "Effortless grace, with a spine of steel.",
    traits: ["Refined", "Confident", "Pure"],
    why: "Your elegant, elongated features hold the lily’s regal poise.",
    chip: "#D43E64",
    grad: ["#D43E64", "#8A1C3C", "#EE7A98"],
    layers: [
      { n: 6, shape: "point", len: 80, wid: 30, rot: 0 },
      { n: 6, shape: "point", len: 74, wid: 24, rot: 30, op: 0.82 },
    ],
    center: { type: "stamen", r: 5, n: 6, len: 30, dot: 3 },
    axes: { e: 0.80, s: 0.40, f: 0.40, p: 0.35, r: 0.50 },
  },
  tulip: {
    name: "Tulip", archetype: "The Optimist",
    vibe: "Fresh starts look impossibly good on you.",
    traits: ["Cheerful", "Open", "Genuine"],
    why: "Your fresh, open features echo the tulip’s cheerful grace.",
    chip: "#CE1E48",
    grad: ["#CE1E48", "#84102E", "#EC6584"],
    layers: [
      { n: 6, shape: "round", len: 70, wid: 30, rot: 0 },
      { n: 3, shape: "round", len: 44, wid: 22, rot: 60, op: 0.9 },
    ],
    center: { type: "dot", r: 7 },
    axes: { e: 0.70, s: 0.65, f: 0.45, p: 0.60, r: 0.72 },
  },
  magnolia: {
    name: "Magnolia", archetype: "The Timeless",
    vibe: "Quiet strength that never goes out of style.",
    traits: ["Dignified", "Nurturing", "Enduring"],
    why: "Your balanced, broad features reflect the magnolia’s timeless strength.",
    chip: "#E0809A",
    grad: ["#E0809A", "#A8485F", "#F5C8D2"],
    layers: [
      { n: 9, shape: "notch", len: 78, wid: 40, rot: 0 },
      { n: 9, shape: "notch", len: 58, wid: 34, rot: 20, op: 0.9 },
    ],
    center: { type: "dot", r: 9 },
    axes: { e: 0.50, s: 0.60, f: 0.72, p: 0.30, r: 0.45 },
  },
};

export const FLOWER_IDS = Object.keys(FLOWERS);

/* --- SVG generator --- */
let _uid = 0;

function centerSVG(c, dark, light) {
  if (!c) return "";
  if (c.type === "dot") {
    return `<circle cx="100" cy="100" r="${c.r}" fill="${dark}"/>
            <circle cx="${100 - c.r*0.3}" cy="${100 - c.r*0.3}" r="${c.r*0.4}" fill="${light}" fill-opacity="0.55"/>`;
  }
  if (c.type === "gold") {
    return `<circle cx="100" cy="100" r="${c.r}" fill="#E7A53B"/>
            <circle cx="${100 - c.r*0.3}" cy="${100 - c.r*0.3}" r="${c.r*0.45}" fill="#F6D06A"/>`;
  }
  if (c.type === "stamen") {
    let s = "";
    for (let i = 0; i < c.n; i++) {
      const a = (i * 360 / c.n) * Math.PI / 180;
      const x2 = 100 + Math.sin(a) * c.len, y2 = 100 - Math.cos(a) * c.len;
      s += `<line x1="100" y1="100" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${dark}" stroke-width="1.4" stroke-opacity="0.8"/>
            <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${c.dot}" fill="#E7A53B"/>`;
    }
    s += `<circle cx="100" cy="100" r="${c.r}" fill="${dark}"/>`;
    return s;
  }
  if (c.type === "disc") {
    let dots = "";
    for (let ring = 1; ring <= 4; ring++) {
      const rr = ring * 6, cnt = ring * 7;
      for (let i = 0; i < cnt; i++) {
        const a = (i * 360 / cnt + ring * 12) * Math.PI / 180;
        dots += `<circle cx="${(100 + Math.cos(a) * rr).toFixed(1)}" cy="${(100 + Math.sin(a) * rr).toFixed(1)}" r="1.5" fill="#3A1606" fill-opacity="0.7"/>`;
      }
    }
    return `<circle cx="100" cy="100" r="${c.r}" fill="#6B3410"/>
            <circle cx="100" cy="100" r="${c.r}" fill="none" stroke="#E7A53B" stroke-width="3"/>${dots}`;
  }
  if (c.type === "tuft") {
    let s = `<circle cx="100" cy="100" r="${c.r + 4}" fill="${light}"/>`;
    for (let i = 0; i < c.n; i++) {
      const a = (i * 360 / c.n) * Math.PI / 180;
      const x1 = 100 + Math.sin(a) * (c.r - 4), y1 = 100 - Math.cos(a) * (c.r - 4);
      const x2 = 100 + Math.sin(a) * (c.r + c.len), y2 = 100 - Math.cos(a) * (c.r + c.len);
      s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${dark}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.85"/>`;
    }
    return s;
  }
  return "";
}

/**
 * Build a complete <svg> string for a flower.
 * @param {string} id   flower id (key in FLOWERS)
 * @param {number} size pixel size of the square svg
 */
export function flowerSVG(id, size = 240) {
  const f = FLOWERS[id];
  if (!f) return "";
  const uid = `fl${++_uid}`;
  const [mid, dark, light] = f.grad;

  let petals = "";
  f.layers.forEach((L) => {
    const shape = PETALS[L.shape];
    for (let i = 0; i < L.n; i++) {
      const a = (L.rot || 0) + i * 360 / L.n;
      petals += `<path d="${shape(L.len, L.wid)}" transform="translate(100 100) rotate(${a.toFixed(2)})" `
        + `fill="url(#g_${uid})" fill-opacity="${L.op ?? 1}" stroke="${dark}" stroke-opacity="0.22" stroke-width="0.6"/>`;
    }
  });

  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" class="flower-svg" aria-label="${f.name}">
    <defs>
      <radialGradient id="g_${uid}" cx="50%" cy="50%" r="62%">
        <stop offset="0%" stop-color="${light}"/>
        <stop offset="55%" stop-color="${mid}"/>
        <stop offset="100%" stop-color="${dark}"/>
      </radialGradient>
    </defs>
    <g class="flower-petals">${petals}</g>
    ${centerSVG(f.center, dark, light)}
  </svg>`;
}
