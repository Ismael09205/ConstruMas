// Tiny helpers to author Lottie (bodymovin 5.x) JSON by code.
// Coordinates are in pixels of the composition; times are frames at 60 fps.

export const FPS = 60;

// Positivus palette (Figma "Positivus Landing Page"): lime, dark, grey, white.
export const color = {
  dark: hex('#191A23'),
  darkLight: hex('#3A3B47'),
  grey: hex('#F3F3F3'),
  white: hex('#FFFFFF'),
  green: hex('#B9FF66'),
  error: hex('#D92D20'),
};

const EASE_OUT = { i: [0.2, 1], o: [0.4, 0] };
const EASE_IN_OUT = { i: [0.6, 1], o: [0.4, 0] };
const EASE_IN = { i: [0.8, 1], o: [0.6, 0] };
export const ease = { out: EASE_OUT, inOut: EASE_IN_OUT, in: EASE_IN };

function hex(value) {
  const n = Number.parseInt(value.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1].map((c) => Math.round(c * 1000) / 1000);
}

export function still(value) {
  return { a: 0, k: value };
}

/** keyframes: [[frame, value, easing?], ...]; easing applies from that key to the next. */
export function animated(keyframes) {
  return {
    a: 1,
    k: keyframes.map(([t, value, easing = EASE_IN_OUT], index) => {
      const s = Array.isArray(value) ? value : [value];
      if (index === keyframes.length - 1) return { t, s };
      return { t, s, i: { x: [easing.i[0]], y: [easing.i[1]] }, o: { x: [easing.o[0]], y: [easing.o[1]] } };
    }),
  };
}

function prop(value) {
  return value && typeof value === 'object' && 'a' in value ? value : still(value);
}

export function transform({ position = [0, 0], anchor = [0, 0], scale = [100, 100], rotation = 0, opacity = 100 } = {}) {
  return { ty: 'tr', p: prop(position), a: prop(anchor), s: prop(scale), r: prop(rotation), o: prop(opacity), sk: still(0), sa: still(0) };
}

export function group(name, items, transformOptions) {
  return { ty: 'gr', nm: name, it: [...items, transform(transformOptions)] };
}

export const rect = (size, roundness = 0, position = [0, 0]) => ({ ty: 'rc', d: 1, p: prop(position), s: prop(size), r: prop(roundness) });
export const ellipse = (size, position = [0, 0]) => ({ ty: 'el', d: 1, p: prop(position), s: prop(size) });
export const fill = (fillColor, opacity = 100) => ({ ty: 'fl', c: prop(fillColor), o: prop(opacity), r: 1 });
export const stroke = (strokeColor, width, opacity = 100) => ({ ty: 'st', c: prop(strokeColor), o: prop(opacity), w: prop(width), lc: 2, lj: 2, ml: 4 });
export const trim = (end, start = 0) => ({ ty: 'tm', s: prop(start), e: prop(end), o: still(0), m: 1 });

/** Polyline or bezier: points [[x, y, inTangent?, outTangent?], ...]. */
export function shapeData(points, closed = false) {
  return {
    v: points.map(([x, y]) => [x, y]),
    i: points.map(([, , inTangent = [0, 0]]) => inTangent),
    o: points.map(([, , , outTangent = [0, 0]]) => outTangent),
    c: closed,
  };
}

export function path(points, closed = false) {
  return { ty: 'sh', ks: still(shapeData(points, closed)) };
}

/** keyframes: [[frame, points, easing?], ...] with the same number of points each. */
export function morphingPath(keyframes, closed = false) {
  return {
    ty: 'sh',
    ks: animated(keyframes.map(([t, points, easing]) => [t, [shapeData(points, closed)], easing])),
  };
}

let nextIndex = 1;

export function shapeLayer(name, shapes, { ip = 0, op, parent, ...transformOptions } = {}) {
  const t = transform(transformOptions);
  return {
    ddd: 0,
    ind: nextIndex++,
    ty: 4,
    nm: name,
    sr: 1,
    ...(parent ? { parent } : {}),
    ks: { o: t.o, r: t.r, p: t.p, a: t.a, s: t.s },
    ao: 0,
    shapes,
    ip,
    op,
    st: 0,
    bm: 0,
  };
}

export function nullLayer(name, { op, ...transformOptions }) {
  const t = transform(transformOptions);
  return { ddd: 0, ind: nextIndex++, ty: 3, nm: name, sr: 1, ks: { o: still(0), r: t.r, p: t.p, a: t.a, s: t.s }, ao: 0, ip: 0, op, st: 0, bm: 0 };
}

/** Layers are listed top-most first, as Lottie draws them. */
export function composition(name, { width, height, frames, layers }) {
  return {
    v: '5.7.4',
    fr: FPS,
    ip: 0,
    op: frames,
    w: width,
    h: height,
    nm: name,
    ddd: 0,
    assets: [],
    layers: layers.map((layer) => ({ ...layer, op: layer.op ?? frames })),
  };
}

export function resetLayerIndex() {
  nextIndex = 1;
}

/** Quarter-circle bezier handle length for a radius. */
export const arc = (radius) => radius * 0.5523;
