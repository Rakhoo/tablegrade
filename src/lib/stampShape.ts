/** Tilt of a grade stamp in degrees: 1+ (0.7) at -5, 3 at 0, 6 at +5, linear in between. */
export function stampTilt(value: number) {
  const tilt = value < 3 ? (-5 * (3 - value)) / 2.3 : (5 * (value - 3)) / 3;
  return Math.max(-5, Math.min(5, tilt));
}

/** Tilt of the stamp at `index` in a row of `count`: from -5° on the left to +5° on the right. */
export const rowTilt = (index: number, count: number) =>
  count > 1 ? -5 + (10 * index) / (count - 1) : 0;

/** Seed of a grade's stamp edge: the same grade looks the same everywhere. */
export const stampSeed = (value: number) => Math.round(value * 10);

/** Seed from a text, e.g. a duty's name, so the same badge keeps its edge. */
export function textSeed(text: string) {
  let hash = 7;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 1000;
}

/** Small seeded random generator (mulberry32), so a seed always gets the same edge. */
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A rounded rectangle in the units of its view box. */
export type StampBox = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
};

/** The grade badges' square in their 24 × 24 view box. */
export const BADGE_BOX: StampBox = {
  x: 1.5,
  y: 1.5,
  width: 21,
  height: 21,
  radius: 2.5,
};

/** Point and outward normal on the outline of a rounded rectangle at the given perimeter length. */
function pointOnOutline(length: number, box: StampBox) {
  const { x, y, width, height, radius } = box;
  const sides = [width - 2 * radius, height - 2 * radius];
  const arc = (Math.PI * radius) / 2;
  let rest = length;
  let corner = 0;
  // Each side runs clockwise from the top, followed by its corner arc
  while (corner < 3 && rest >= sides[corner % 2] + arc) {
    rest -= sides[corner % 2] + arc;
    corner += 1;
  }
  const straight = sides[corner % 2];
  const angle =
    (corner - 1) * (Math.PI / 2) + Math.max(0, rest - straight) / radius;
  const nx = Math.cos(angle);
  const ny = Math.sin(angle);
  const centers = [
    [x + width - radius, y + radius],
    [x + width - radius, y + height - radius],
    [x + radius, y + height - radius],
    [x + radius, y + radius],
  ];
  const [cx, cy] = centers[corner];
  // On the straight part step back from the arc's start along the tangent (-ny, nx)
  const back = Math.max(0, straight - rest);
  return {
    x: cx + nx * radius + ny * back,
    y: cy + ny * radius - nx * back,
    nx,
    ny,
  };
}

/** Outlines already built, one per box and seed. */
const shapes = new Map<string, string>();

/**
 * SVG path of a stamp: the rounded rectangle with a slightly worn edge, like a real rubber
 * stamp. Only the outline varies, the area stays solid. The wear scales with the shorter side,
 * unless `wear` sets it.
 */
export function stampPath(
  seed: number,
  box: StampBox = BADGE_BOX,
  wear = Math.min(box.width, box.height) / 21,
) {
  const key = `${seed}:${box.x}:${box.y}:${box.width}:${box.height}:${box.radius}:${wear}`;
  const cached = shapes.get(key);
  if (cached) return cached;
  const random = createRandom(seed * 7919 + 17);
  const scale = wear;
  const perimeter =
    2 * (box.width + box.height - 4 * box.radius) + 2 * Math.PI * box.radius;
  const count = Math.max(24, Math.round(perimeter / (1.2 * scale)));
  let wobble = 0;
  const points = Array.from({ length: count }, (_, index) => {
    const { x, y, nx, ny } = pointOnOutline((index / count) * perimeter, box);
    // A smooth drift with a few small nicks into the edge
    wobble = wobble * 0.6 + (random() - 0.5) * 0.35;
    const nick = random() < 0.06 ? -0.35 - random() * 0.3 : 0;
    const offset = (wobble + nick) * scale;
    return `${(x + nx * offset).toFixed(2)} ${(y + ny * offset).toFixed(2)}`;
  });
  const path = `M${points.join("L")}Z`;
  shapes.set(key, path);
  return path;
}
