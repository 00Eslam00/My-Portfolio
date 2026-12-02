/** Dimetric projection used by the architecture drawings. One unit is `U` pixels. */
const U = 26;
const A = U * 0.866;
const B = U * 0.42;
const C = U * 0.9;

export type Point = readonly [x: number, y: number];

export const project = (x: number, y: number, z = 0): Point => [(x - y) * A, (x + y) * B - z * C];

const pair = ([x, y]: Point) => `${x.toFixed(1)},${y.toFixed(1)}`;

/** SVG polygon points for a list of 3D corners. */
export const polygon = (corners: readonly (readonly [number, number, number])[]) =>
  corners.map(([x, y, z]) => pair(project(x, y, z))).join(" ");

/** The three visible faces of a box. */
export function boxFaces(x: number, y: number, w: number, d: number, h: number, z = 0) {
  const x2 = x + w;
  const y2 = y + d;
  const z2 = z + h;
  return {
    top: polygon([
      [x, y, z2],
      [x2, y, z2],
      [x2, y2, z2],
      [x, y2, z2],
    ]),
    left: polygon([
      [x, y2, z],
      [x2, y2, z],
      [x2, y2, z2],
      [x, y2, z2],
    ]),
    right: polygon([
      [x2, y, z],
      [x2, y2, z],
      [x2, y2, z2],
      [x2, y, z2],
    ]),
  };
}

/** A circle lying flat on a plane, as ellipse radii. */
export const flatCircle = (r: number) => ({ rx: r * A * Math.SQRT2, ry: r * B * Math.SQRT2 });

export const height = (h: number) => h * C;

/** Grid lines on a square plane, as one path. */
export function gridPath(half: number, step: number) {
  let path = "";
  for (let i = -half; i <= half + 0.001; i += step) {
    path += `M${pair(project(i, -half))}L${pair(project(i, half))}`;
    path += `M${pair(project(-half, i))}L${pair(project(half, i))}`;
  }
  return path;
}

/** A line across a plane through the given flat points. */
export const tracePath = (points: readonly (readonly [number, number])[]) =>
  points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${pair(project(x, y))}`).join("");
