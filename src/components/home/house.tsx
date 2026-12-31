"use client";

import { useRef, useState } from "react";
import { Rotate3d } from "lucide-react";

import { HEIGHT, Scene, WIDTH, type Mark } from "@/components/home/scene";
import type { Roof } from "@/lib/home/roof";
import { between, facing, look, path, type Flat, type Spot } from "@/lib/home/space";

const WALL = 9;
/** How the drawing stands at first, in degrees. */
const START = 32;

interface Side {
  corners: readonly Spot[];
  /** Two edges that the rows of shingles run between, from the bottom to the top. */
  rows?: readonly [low: readonly [Spot, Spot], high: readonly [Spot, Spot]];
}

/** The slopes of a roof and the walls below it. The house stands on its middle, with the ridge from left to right. */
function build({ kind, length, width, overhang, pitch }: Roof): { walls: Side[]; roof: Side[] } {
  const slope = pitch / 12;
  // The long side of a hip roof has the ridge, whichever way the house was measured.
  const turned = kind === "hip" && width > length;
  const [l, w] = turned ? [width / 2, length / 2] : [length / 2, width / 2];
  const [L, W] = [l + overhang, w + overhang];
  const wall = (corners: readonly Spot[]): Side => ({ corners });
  const spots = (list: readonly Spot[]): Spot[] => (turned ? list.map(([x, y, z]) => [-y, x, z]) : [...list]);
  const side = (low: readonly [Spot, Spot], high: readonly [Spot, Spot]): Side => {
    const [a, b] = spots(low);
    const [c, d] = spots(high);
    return { corners: c[0] === d[0] && c[1] === d[1] ? [a, b, c] : [a, b, d, c], rows: [[a, b], [c, d]] };
  };

  if (kind === "shed") {
    const at = (y: number) => WALL + (w - y) * slope;
    const [low, high] = [at(W), at(-W)];
    return {
      walls: [
        wall([[-l, w, 0], [l, w, 0], [l, w, at(w)], [-l, w, at(w)]]),
        wall([[l, w, 0], [l, -w, 0], [l, -w, at(-w)], [l, w, at(w)]]),
        wall([[l, -w, 0], [-l, -w, 0], [-l, -w, at(-w)], [l, -w, at(-w)]]),
        wall([[-l, -w, 0], [-l, w, 0], [-l, w, at(w)], [-l, -w, at(-w)]]),
      ],
      roof: [side([[-L, W, low], [L, W, low]], [[-L, -W, high], [L, -W, high]])],
    };
  }

  const eave = WALL - overhang * slope;
  const top = eave + W * slope;
  if (kind === "hip") {
    const R = L - W;
    const box = (list: readonly Spot[]) => wall(spots(list));
    return {
      walls: [
        box([[-l, w, 0], [l, w, 0], [l, w, WALL], [-l, w, WALL]]),
        box([[l, w, 0], [l, -w, 0], [l, -w, WALL], [l, w, WALL]]),
        box([[l, -w, 0], [-l, -w, 0], [-l, -w, WALL], [l, -w, WALL]]),
        box([[-l, -w, 0], [-l, w, 0], [-l, w, WALL], [-l, -w, WALL]]),
      ],
      roof: [
        side([[-L, W, eave], [L, W, eave]], [[-R, 0, top], [R, 0, top]]),
        side([[L, W, eave], [L, -W, eave]], [[R, 0, top], [R, 0, top]]),
        side([[L, -W, eave], [-L, -W, eave]], [[R, 0, top], [-R, 0, top]]),
        side([[-L, -W, eave], [-L, W, eave]], [[-R, 0, top], [-R, 0, top]]),
      ],
    };
  }

  const peak = WALL + w * slope;
  return {
    walls: [
      wall([[-l, w, 0], [l, w, 0], [l, w, WALL], [-l, w, WALL]]),
      wall([[l, w, 0], [l, -w, 0], [l, -w, WALL], [l, 0, peak], [l, w, WALL]]),
      wall([[l, -w, 0], [-l, -w, 0], [-l, -w, WALL], [l, -w, WALL]]),
      wall([[-l, -w, 0], [-l, w, 0], [-l, w, WALL], [-l, 0, peak], [-l, -w, WALL]]),
    ],
    roof: [side([[-L, W, eave], [L, W, eave]], [[-L, 0, top], [L, 0, top]]), side([[L, -W, eave], [-L, -W, eave]], [[L, 0, top], [-L, 0, top]])],
  };
}

/** Lighter where the side looks to the left, darker where it looks away. */
const paint = (color: string, light: number) => `color-mix(in oklab, ${color} ${Math.round(100 - light * 100)}%, white)`;

/** A house with its real proportions. It can be turned with the mouse or a finger. */
export function House({ roof, marks, faint, label }: { roof: Roof; marks: { length?: string; width?: string; pitch?: string }; faint?: boolean; label: string }) {
  const [turn, setTurn] = useState(START);
  const held = useRef<{ x: number; turn: number }>(undefined);
  // An extreme house is drawn a little calmer, so that it stays a house.
  const ratio = roof.length / roof.width;
  const drawn = { ...roof, length: ratio > 4 ? roof.width * 4 : roof.length, width: ratio < 0.25 ? roof.length * 4 : roof.width };
  const scaleTo = 34 / Math.max(drawn.length, drawn.width);
  const small = { ...drawn, length: drawn.length * scaleTo, width: drawn.width * scaleTo, overhang: Math.min(4, drawn.overhang * scaleTo) };
  const { walls, roof: slopes } = build(small);

  // The same scale from every direction, or the house would breathe while it turns.
  const half = Math.hypot(small.length / 2 + small.overhang, small.width / 2 + small.overhang);
  const highest = Math.max(...slopes.flatMap(({ corners }) => corners.map(([, , z]) => z)));
  const { at } = look([[-half, 0, 0], [half, 0, 0], [0, -half, highest], [0, half, 0]].flatMap(([x, y, z]) => [turnBack(x, y, z, turn)]), { turn, tilt: 26, width: WIDTH, height: HEIGHT, pad: 34 });
  const flat = (corners: readonly Spot[]) => corners.map(at);
  // A corner list runs around the outside, so the sides that are turned to us run against the clock.
  const seen = ({ corners }: Side) => facing(flat(corners)) < 0;
  const far = (side: Side) => Math.min(...flat(side.corners).map(([, y]) => y));

  const front = walls[0].corners;
  const flank = walls[1].corners;
  const shade = (index: number, count: number) => (count === 1 ? 0.12 : [0.16, 0, 0.1, 0.24][index % 4]);
  const middle = (a: Spot, b: Spot): Flat => at(between(a, b, 0.5));
  const words: Mark[] = [];
  const lowest = (options: readonly (readonly [Spot, Spot])[]) => options.map(([a, b]) => middle(a, b)).toSorted((a, b) => b[1] - a[1])[0];
  const outside = ([x, y]: Flat): Pick<Mark, "x" | "y"> => ({ x: Math.min(WIDTH - 46, Math.max(46, x + Math.sign(x - WIDTH / 2) * 22)), y: Math.min(HEIGHT - 16, y + 22) });
  if (marks.length) words.push({ ...outside(lowest([[front[0], front[1]], [walls[2].corners[0], walls[2].corners[1]]])), text: marks.length });
  if (marks.width) words.push({ ...outside(lowest([[flank[0], flank[1]], [walls[3].corners[0], walls[3].corners[1]]])), text: marks.width });

  return (
    <Scene
      label={label}
      marks={words}
      corner={marks.pitch}
      faint={faint}
      className="select-none"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        held.current = { x: event.clientX, turn };
      }}
      onPointerMove={(event) => {
        if (held.current) setTurn(held.current.turn - (event.clientX - held.current.x) * 0.5);
      }}
      onPointerUp={() => (held.current = undefined)}
      onPointerCancel={() => (held.current = undefined)}
      style={{ touchAction: "pan-y", cursor: "grab" }}
      note={
        <span className="inline-flex items-center gap-1.5">
          <Rotate3d aria-hidden className="size-4" strokeWidth={1.75} />
          Drag to look at it from another side.
        </span>
      }
    >
      {walls.map((side, index) => seen(side) && <path key={index} d={path(flat(side.corners))} fill={index % 2 ? "#dfe5d6" : "#fbfcf9"} stroke="#c6cfba" strokeWidth="1.5" strokeLinejoin="round" />)}
      {seen(walls[0]) && <Door front={front} at={at} />}
      {slopes
        .map((side, index) => ({ side, index }))
        .filter(({ side }) => seen(side))
        .toSorted((a, b) => far(a.side) - far(b.side))
        .map(({ side, index }) => {
          const color = paint("var(--bg-brand)", shade(index, slopes.length));
          const [low, high] = side.rows!;
          return (
            <g key={index}>
              <path d={path(flat(side.corners))} fill={color} stroke={color} strokeWidth="5" strokeLinejoin="round" />
              {Array.from({ length: 11 }, (_, row) => (row + 1) / 12).map((part) => (
                <path key={part} d={`M${at(between(low[0], high[0], part)).join(" ")}L${at(between(low[1], high[1], part)).join(" ")}`} stroke="white" strokeOpacity="0.28" strokeWidth="1.5" />
              ))}
            </g>
          );
        })}
    </Scene>
  );
}

/** Turns a point against the view, so it stands still in the picture. */
function turnBack(x: number, y: number, z: number, turn: number): Spot {
  const angle = (-turn * Math.PI) / 180;
  return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle), z];
}

/** A door and two windows tell how large the house is. */
function Door({ front, at }: { front: readonly Spot[]; at: (spot: Spot) => Flat }) {
  const [[left, y], [right]] = front;
  const long = right - left;
  const box = (from: number, to: number, low: number, high: number) => path([[from, y, low], [to, y, low], [to, y, high], [from, y, high]].map((spot) => at(spot as unknown as Spot)));
  const middle = (left + right) / 2;
  return (
    <>
      <path d={box(middle - 1.5, middle + 1.5, 0, 6.6)} fill="var(--bg-accent)" />
      {long > 16 && [-1, 1].map((side) => <path key={side} d={box(middle + side * long * 0.3 - 1.7, middle + side * long * 0.3 + 1.7, 3, 6.6)} fill="#c9dbe6" />)}
    </>
  );
}

/** The kinds, for the buttons. */
export function RoofIcon({ kind }: { kind: Roof["kind"] | "area" }) {
  const drawn = {
    gable: <path d="M3 13L9 5H19L21 13M3 13H15L9 5M15 13H21M5 13V19H19V13M13.5 13V19" />,
    hip: <path d="M2.5 13L8 6H16L21.5 13ZM8 6L14.5 13L16 6M5 13V19H19V13" />,
    shed: <path d="M2.5 12.5L6 5.5H21.5L18 12.5ZM5 12.5V19H18V12.5M18 19L20 17V8.5" />,
    area: <path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15M9 12H15M12 9V15" />,
  };
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" className="size-5.5">
      {drawn[kind]}
    </svg>
  );
}
