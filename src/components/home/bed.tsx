import { useId } from "react";

import { HEIGHT, Scene, WIDTH, type Mark } from "@/components/home/scene";
import type { Material } from "@/lib/home/gravel";
import { look, path, type Flat, type Spot } from "@/lib/home/space";

const TURN = 38;
const TILE = 132;

/** A bed of stone, seen from above and the side. Its depth is drawn larger than it is, or nobody could see it. */
export function Bed({ round, length, width, depth, material, marks, faint, label }: { round?: boolean; /** In feet */ length: number; width: number; /** In feet */ depth: number; material: Material; marks: { length?: string; width?: string; depth?: string }; faint?: boolean; label: string }) {
  const id = useId();
  // Very long drives are drawn shorter, so that both sides can be seen.
  const longest = Math.max(length, width);
  const long = Math.max(length / longest, 0.26);
  const wide = Math.max(width / longest, 0.26);
  const deep = Math.min(0.24, Math.max(0.045, 0.045 + depth * 0.2));

  const box: Spot[] = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, deep].map((z): Spot => [x * long, y * wide, z])));
  const { at, scale } = look(box, { turn: TURN, tilt: 33, width: WIDTH, height: HEIGHT, pad: 62 });

  // The way the ground runs in the picture, for the stones that lie on it.
  const origin = at([0, 0, deep]);
  const along = at([1 / scale, 0, deep]);
  const across = at([0, 1 / scale, deep]);
  const matrix = `matrix(${along[0] - origin[0]} ${along[1] - origin[1]} ${across[0] - origin[0]} ${across[1] - origin[1]} ${origin[0]} ${origin[1]})`;
  const [, high] = [at([0, 0, 1 / scale]), at([0, 0, 0])].map(([, y]) => y);
  const up = Math.abs(high - at([0, 0, 1 / scale])[1]);
  const front = `matrix(${along[0] - origin[0]} ${along[1] - origin[1]} 0 ${up} ${origin[0]} ${origin[1]})`;
  const side = `matrix(${across[0] - origin[0]} ${across[1] - origin[1]} 0 ${up} ${origin[0]} ${origin[1]})`;

  const corner = (x: number, y: number, z: number): Flat => at([x * long, y * wide, z]);
  const ring = (z: number) => Array.from({ length: 72 }, (_, index) => (index / 72) * 2 * Math.PI).map((angle): Flat => at([long / 2 + (Math.cos(angle) * long) / 2, wide / 2 + (Math.sin(angle) * wide) / 2, z]));
  const top = round ? path(ring(deep)) : path([corner(0, 0, deep), corner(1, 0, deep), corner(1, 1, deep), corner(0, 1, deep)]);
  // Around a circle, the edge is everything between the two rims.
  const rim = ring(deep);
  const base = ring(0);
  const left = rim.reduce((best, [x], index) => (x < rim[best][0] ? index : best), 0);
  const right = rim.reduce((best, [x], index) => (x > rim[best][0] ? index : best), 0);
  const lower = Array.from({ length: ((left - right + 72) % 72) + 1 }, (_, index) => (right + index) % 72);
  const band = path([...lower.map((index) => rim[index]), ...lower.toReversed().map((index) => base[index])]);
  const near = path([corner(0, 1, deep), corner(1, 1, deep), corner(1, 1, 0), corner(0, 1, 0)]);
  const end = path([corner(1, 0, deep), corner(1, 1, deep), corner(1, 1, 0), corner(1, 0, 0)]);

  const middle = (a: Flat, b: Flat): Flat => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const words: Mark[] = [];
  const [nearX, nearY] = middle(corner(0, 1, 0), corner(1, 1, 0));
  const [endX, endY] = middle(corner(1, 0, 0), corner(1, 1, 0));
  if (round) {
    const [x, y] = at([long / 2, wide / 2, deep]);
    if (marks.length) words.push({ x, y, text: marks.length });
  } else {
    if (marks.length) words.push({ x: nearX - 22, y: nearY + 26, text: marks.length });
    if (marks.width) {
      // A short end has no room for a label below it, so it stands above.
      const [x, y] = long > wide * 1.4 ? corner(1, 0, deep) : [endX + 38, endY + 42];
      words.push({ x: Math.min(WIDTH - 46, x), y: y - 30, text: marks.width });
    }
  }
  // Below the corner that is nearest, or beside it when the front is too short for two labels.
  const short = !round && wide > long * 1.4;
  const [cornerX, cornerY] = round ? base[lower[Math.floor(lower.length / 2)]] : corner(1, short ? 0 : 1, 0);
  if (marks.depth) words.push({ x: round ? cornerX : short ? Math.min(WIDTH - 136, cornerX) : cornerX - 34, y: Math.min(HEIGHT - 16, cornerY + (short ? 34 : 26)), text: marks.depth });

  const texture = (name: string, transform: string) => (
    <pattern id={`${id}${name}`} width={TILE} height={TILE} patternUnits="userSpaceOnUse" patternTransform={transform}>
      <image href={`/assets/gravel/${material}.svg`} width={TILE} height={TILE} />
    </pattern>
  );
  return (
    <Scene label={label} marks={words} faint={faint}>
      <defs>
        {texture("top", matrix)}
        {texture("near", front)}
        {texture("end", side)}
      </defs>
      {round ? (
        <>
          <path d={band} fill={`url(#${id}near)`} />
          <path d={band} fill="#16181d" opacity="0.32" />
        </>
      ) : (
        <>
          <path d={near} fill={`url(#${id}near)`} />
          <path d={near} fill="#16181d" opacity="0.26" />
          <path d={end} fill={`url(#${id}end)`} />
          <path d={end} fill="#16181d" opacity="0.42" />
        </>
      )}
      <path d={top} fill={`url(#${id}top)`} />
    </Scene>
  );
}
