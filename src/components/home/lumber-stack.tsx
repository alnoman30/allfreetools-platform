import { HEIGHT, Scene, WIDTH } from "@/components/home/scene";
import type { Board } from "@/lib/home/lumber";
import { look, path, type Flat, type Spot } from "@/lib/home/space";

/** More boards than this are too small to see. */
const MOST = 90;
const STICK = 0.7;
const GAP = 0.3;

interface Placed {
  /** Inches: from the end, across and up. */
  x: number;
  y: number;
  z: number;
  long: number;
  wide: number;
  thick: number;
}

interface Layer {
  /** The room between this layer and the one below. */
  stick: Placed;
  boards: readonly Placed[];
}

/** Puts the boards in layers with thin sticks between them, the way wood is stored. The long ones go below. */
function stack(boards: readonly Board[]) {
  const sorted = boards.toSorted((a, b) => b.length - a.length || b.thickness * b.width - a.thickness * a.width);
  const count = boards.reduce((sum, { pieces }) => sum + pieces, 0);
  const share = Math.min(1, MOST / count);
  const drawn = sorted.map((board) => ({ ...board, pieces: Math.max(1, Math.round(board.pieces * share)) }));
  const cut = drawn.reduce((sum, { pieces, thickness, width }) => sum + pieces * (thickness + STICK) * width, 0);
  const across = Math.max(...drawn.map(({ width }) => width), Math.sqrt(cut * 2.4));
  // Boards are far longer than they are wide. In the picture they are shorter, so the ends can be seen.
  const longest = Math.max(...drawn.map(({ length }) => length));
  const layers: { z: number; long: number; wide: number; thick: number; each: number; board: number }[] = [];
  let z = 0;
  for (const { pieces, thickness, width, length } of drawn) {
    const each = Math.max(1, Math.floor((across + GAP) / (width + GAP)));
    for (let left = pieces; left > 0; left -= each) {
      if (z) z += STICK;
      const row = Math.min(each, left);
      layers.push({ z, long: length / longest, wide: row * (width + GAP) - GAP, thick: thickness, each: row, board: width });
      z += thickness;
    }
  }
  const spread = Math.max(...layers.map(({ wide }) => wide));
  const long = Math.max(spread, z) * 1.7;
  return {
    // Every layer lies on the middle of the one below.
    layers: layers.map((layer): Layer => {
      const length = layer.long * long;
      const [x, y] = [(long - length) / 2, (spread - layer.wide) / 2];
      return {
        stick: { x, y, z: layer.z - STICK, long: length, wide: layer.wide, thick: STICK },
        boards: Array.from({ length: layer.each }, (_, index) => ({ x, y: y + index * (layer.board + GAP), z: layer.z, long: length, wide: layer.board, thick: layer.thick })),
      };
    }),
    spread,
    high: z,
    long,
    all: share === 1,
  };
}

/** The boards as a pile, in the color of the wood. */
export function LumberStack({ boards, color, faint, label }: { boards: readonly Board[]; color: string; faint?: boolean; label: string }) {
  const { layers, spread, high, long, all } = stack(boards);
  const box: Spot[] = [0, long].flatMap((x) => [0, spread].flatMap((y) => [0, high].map((z): Spot => [x, y, z])));
  const { at, scale } = look(box, { turn: 38, tilt: 27, width: WIDTH, height: HEIGHT, pad: 26 });
  const mix = (part: number, other: string) => `color-mix(in oklab, ${color} ${part}%, ${other})`;
  const line = Math.min(1.5, Math.max(0.5, scale * 0.12));

  const board = ({ x, y, z, long: length, wide, thick }: Placed, key: string) => {
    const corner = (a: number, b: number, c: number): Flat => at([x + a * length, y + b * wide, z + c * thick]);
    const top = [corner(0, 0, 1), corner(1, 0, 1), corner(1, 1, 1), corner(0, 1, 1)];
    const near = [corner(0, 1, 1), corner(1, 1, 1), corner(1, 1, 0), corner(0, 1, 0)];
    const end = [corner(1, 0, 1), corner(1, 1, 1), corner(1, 1, 0), corner(1, 0, 0)];
    const grain = (from: number, to: number, where: (a: number) => Flat) => `M${where(from).join(" ")}L${where(to).join(" ")}`;
    return (
      <g key={key} strokeLinejoin="round">
        <path d={path(near)} fill={mix(84, "black")} />
        <path d={path(end)} fill={mix(66, "black")} />
        <path d={path(top)} fill={color} stroke={mix(78, "black")} strokeWidth={line} />
        {wide * scale > 9 && (
          <path d={[0.3, 0.62].map((b, index) => grain(index ? 0.05 : 0.16, index ? 0.72 : 0.94, (a) => corner(a, b, 1))).join("")} stroke={mix(80, "black")} strokeWidth={line} fill="none" strokeLinecap="round" />
        )}
        {/* The rings of the tree, on the end */}
        {thick * scale > 7 && (
          <path d={[0.34, 0.68].map((c) => `M${corner(1, 0.08, c * 0.7).join(" ")}Q${corner(1, 0.5, c + 0.24).join(" ")} ${corner(1, 0.92, c * 0.7).join(" ")}`).join("")} stroke={mix(46, "black")} strokeWidth={line} fill="none" strokeLinecap="round" />
        )}
      </g>
    );
  };

  return (
    <Scene label={label} faint={faint} height="h-56 sm:h-76" note={all ? undefined : "The picture shows fewer boards than you have."}>
      {layers.map(({ stick, boards: row }, layer) => (
        <g key={layer}>
          {layer > 0 &&
            [0.12, 0.5, 0.88].map((part) => {
              const corner = (a: number, b: number, c: number): Flat => at([stick.x + stick.long * part + (a - 0.5) * 1.2, stick.y + b * stick.wide, stick.z + c * STICK]);
              return <path key={part} d={path([corner(0, 1, 1), corner(1, 1, 1), corner(1, 1, 0), corner(0, 1, 0)]) + path([corner(1, 0, 1), corner(1, 1, 1), corner(1, 1, 0), corner(1, 0, 0)])} fill={mix(38, "black")} />;
            })}
          {row.map((item, index) => board(item, `${layer}-${index}`))}
        </g>
      ))}
    </Scene>
  );
}
