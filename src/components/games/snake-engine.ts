import { newSnake, step, turn, type Cell, type Snake } from "@/lib/games/snake";
import type { Direction } from "@/lib/games/grid-2048";
import { randomBelow } from "@/lib/random";

export const SPEEDS = { slow: 170, normal: 120, fast: 84 } as const;
export type Speed = keyof typeof SPEEDS;

/** As many squares as fit the shape of the screen: wide on a computer, tall on a phone. */
function shapeFor(width: number, height: number) {
  const limit = (value: number, least: number, most: number) => Math.min(most, Math.max(least, Math.round(value)));
  return width > height * 1.2 ? { cols: limit((13 * width) / height, 15, 33), rows: 13 } : { cols: 15, rows: limit((15 * height) / width, 13, 23) };
}

/** What the page has to know. Everything else stays in the picture. */
export interface View {
  phase: "ready" | "going" | "paused" | "over" | "full";
  score: number;
  /** Milliseconds from the crash until the snake is gone. */
  farewell: number;
  id: number;
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  age: number;
  life: number;
}

const START: View = { phase: "ready", score: 0, farewell: 0, id: 0 };
const HEAD = [0, 90, 86];
const TAIL = [58, 176, 166];
const GRAY = [150, 170, 167];
const FLASH = 420;
const TURN: Record<Direction, number> = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

const mix = (a: readonly number[], b: readonly number[], part: number) => a.map((value, index) => value + (b[index] - value) * part);
const paint = (color: readonly number[]) => `rgb(${color.map(Math.round).join(" ")})`;

/** Runs the game and draws it. The rules are in lib/games/snake. */
export class SnakeEngine {
  private snake: Snake = newSnake(27, 13, true);
  private view = START;
  private readonly listeners = new Set<() => void>();
  private pen?: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private frame = 0;
  private last = 0;
  /** Milliseconds since the last step. */
  private since = 0;
  private clock = 0;
  private crashedAt = 0;
  private appleAt = 0;
  private popped = 0;
  private bits: Bit[] = [];
  private rings: { x: number; y: number; at: number }[] = [];
  /** Apples on their way through the snake, in squares from the head. */
  private lumps: number[] = [];
  private angle = 0;
  private calm = false;
  private speed: Speed = "normal";
  private onEat?: (score: number) => void;
  private onEnd?: (view: View) => void;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  get = () => this.view;
  static first = () => START;

  private show(change: Partial<View>) {
    this.view = { ...this.view, ...change };
    this.listeners.forEach((listener) => listener());
  }

  /** Starts drawing. Returns what stops it again. */
  attach(canvas: HTMLCanvasElement) {
    this.pen = canvas.getContext("2d") ?? undefined;
    this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fit = () => {
      const scale = Math.min(3, window.devicePixelRatio);
      this.width = canvas.clientWidth;
      this.height = canvas.clientHeight;
      canvas.width = Math.round(this.width * scale);
      canvas.height = Math.round(this.height * scale);
      this.pen?.setTransform(scale, 0, 0, scale, 0, 0);
      // A game that is running keeps its squares.
      if (this.view.phase === "ready") this.lay();
    };
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    fit();
    this.last = performance.now();
    const loop = (now: number) => {
      this.tick(Math.min(100, now - this.last));
      this.last = now;
      this.draw();
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(this.frame);
      observer.disconnect();
    };
  }

  /** Lays out a new board in the shape of the screen. */
  private lay(walls = this.snake.walls) {
    const { cols, rows } = this.width ? shapeFor(this.width, this.height) : this.snake;
    this.snake = newSnake(cols, rows, walls);
  }

  /** `eat` is called for every apple, and `end` once a game is over. */
  listen(eat: (score: number) => void, end: (view: View) => void) {
    this.onEat = eat;
    this.onEnd = end;
  }

  reset({ walls = this.snake.walls, speed = this.speed } = {}) {
    this.speed = speed;
    this.lay(walls);
    this.since = 0;
    this.lumps = [];
    this.popped = 0;
    this.bits = [];
    this.appleAt = this.clock;
    this.angle = 0;
    this.show({ ...START, id: this.view.id + 1 });
  }

  /** A turn also starts the game, and ends a break. */
  steer(direction: Direction) {
    if (this.view.phase === "ready" || this.view.phase === "paused") this.go();
    if (this.view.phase === "going") this.snake = turn(this.snake, direction);
  }

  go() {
    if (this.view.phase === "ready") {
      this.snake = { ...this.snake, state: "going" };
      this.show({ phase: "going" });
    } else if (this.view.phase === "paused") this.show({ phase: "going" });
  }

  pause() {
    if (this.view.phase === "going") this.show({ phase: "paused" });
  }

  private tick(milliseconds: number) {
    this.clock += milliseconds;
    const seconds = milliseconds / 1000;
    for (const bit of this.bits) {
      bit.age += seconds;
      bit.vy += 620 * seconds;
      bit.x += bit.vx * seconds;
      bit.y += bit.vy * seconds;
    }
    this.bits = this.bits.filter((bit) => bit.age < bit.life);
    this.rings = this.rings.filter((ring) => this.clock - ring.at < 380);
    if (this.view.phase !== "going") return;
    this.since += milliseconds;
    const pace = SPEEDS[this.speed];
    while (this.since >= pace && this.view.phase === "going") {
      this.since -= pace;
      this.advance();
    }
  }

  private advance() {
    const before = this.snake;
    const after = step(before, randomBelow);
    this.snake = after;
    if (after.state === "crashed") {
      this.since = 0;
      this.crashedAt = this.clock;
      this.show({ phase: "over", farewell: this.calm ? 0 : FLASH + after.body.length * this.gap() + 260 });
      this.onEnd?.(this.view);
      return;
    }
    this.lumps = this.lumps.map((at) => at + 1).filter((at) => at < after.body.length);
    if (after.score === before.score) return;
    this.lumps.push(0);
    this.splash(before.apple, ["#e5432f", "#ff6b57", "#ffb3a6", "#5cab5a"], 14);
    this.rings.push({ x: before.apple.x, y: before.apple.y, at: this.clock });
    this.appleAt = this.clock;
    this.show({ score: after.score, ...(after.state === "full" && { phase: "full" as const }) });
    this.onEat?.(after.score);
    if (after.state === "full") this.onEnd?.(this.view);
  }

  /** Milliseconds between two pieces that burst. A long snake goes quicker. */
  private gap() {
    return Math.min(75, 1100 / this.snake.body.length);
  }

  private get unit() {
    return this.width / this.snake.cols;
  }

  private splash(cell: Cell, colors: readonly string[], count: number) {
    if (this.calm) return;
    const unit = this.unit;
    for (let index = 0; index < count; index++) {
      const angle = Math.random() * 2 * Math.PI;
      const speed = unit * (2 + Math.random() * 6);
      this.bits.push({ x: (cell.x + 0.5) * unit, y: (cell.y + 0.5) * unit, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - unit * 3, size: unit * (0.07 + Math.random() * 0.12), color: colors[index % colors.length], age: 0, life: 0.45 + Math.random() * 0.35 });
    }
  }

  /** From the head to the tail, one point for every square. The points run on past the edge instead of jumping back. */
  private spine() {
    const { body, left, cols, rows } = this.snake;
    const part = this.view.phase === "going" || this.view.phase === "paused" ? Math.min(1, this.since / SPEEDS[this.speed]) : 1;
    const way = (a: number, b: number, size: number) => (((b - a + size * 1.5) % size) + size) % size - size / 2;
    const move = (from: Cell, to: Cell, share: number) => ({ x: from.x + way(from.x, to.x, cols) * share, y: from.y + way(from.y, to.y, rows) * share });
    const points: Cell[] = [move(body[1], body[0], part)];
    let at: Cell = body[1];
    points.push(at);
    for (let index = 2; index < body.length; index++) {
      at = { x: at.x + way(body[index - 1].x, body[index].x, cols), y: at.y + way(body[index - 1].y, body[index].y, rows) };
      points.push(at);
    }
    const tail = body[body.length - 1];
    points.push({ x: at.x + way(tail.x, left.x, cols) * (1 - part), y: at.y + way(tail.y, left.y, rows) * (1 - part) });
    return points;
  }

  private draw() {
    const pen = this.pen;
    if (!pen || !this.width) return;
    const { cols, rows } = this.snake;
    const { unit } = this;
    const over = this.view.phase === "over";
    const dead = over ? this.clock - this.crashedAt : 0;
    pen.save();
    pen.clearRect(0, 0, this.width, this.height);
    // The squares fit the screen to the pixel, even if that makes them a hair wider than tall.
    pen.scale(1, this.height / (rows * unit));
    if (over && !this.calm && dead < 360) {
      const force = (1 - dead / 360) * unit * 0.34;
      pen.translate(Math.sin(dead / 17) * force, Math.cos(dead / 23) * force * 0.6);
    }
    // The meadow
    pen.fillStyle = "#e6f4e4";
    pen.fillRect(-unit, -unit, (cols + 2) * unit, (rows + 2) * unit);
    pen.fillStyle = "#d9edd7";
    for (let y = 0; y < rows; y++) for (let x = y % 2; x < cols; x += 2) pen.fillRect(x * unit, y * unit, unit, unit);

    if (this.view.phase !== "full") this.drawApple(pen, unit);
    for (const ring of this.rings) {
      const part = (this.clock - ring.at) / 380;
      pen.strokeStyle = `rgb(229 67 47 / ${(1 - part) * 0.55})`;
      pen.lineWidth = unit * 0.14 * (1 - part);
      pen.beginPath();
      pen.arc((ring.x + 0.5) * unit, (ring.y + 0.5) * unit, unit * (0.4 + part * 1.1), 0, 7);
      pen.stroke();
    }
    this.drawSnake(pen, unit, over, dead);
    for (const bit of this.bits) {
      pen.globalAlpha = Math.min(1, (bit.life - bit.age) * 4);
      pen.fillStyle = bit.color;
      pen.beginPath();
      pen.arc(bit.x, bit.y, bit.size, 0, 7);
      pen.fill();
    }
    pen.restore();
  }

  private drawApple(pen: CanvasRenderingContext2D, unit: number) {
    const { apple } = this.snake;
    const age = this.clock - this.appleAt;
    const grown = this.calm ? 1 : age < 260 ? 1 - (1 - age / 260) ** 3 * Math.cos((age / 260) * 5) : 1 + Math.sin(this.clock / 260) * 0.035;
    pen.save();
    pen.translate((apple.x + 0.5) * unit, (apple.y + 0.54) * unit);
    pen.fillStyle = "rgb(23 82 38 / 0.16)";
    pen.beginPath();
    pen.ellipse(0, unit * 0.36, unit * 0.3, unit * 0.09, 0, 0, 7);
    pen.fill();
    pen.scale(grown, grown);
    const skin = pen.createRadialGradient(-unit * 0.13, -unit * 0.16, unit * 0.04, 0, 0, unit * 0.42);
    skin.addColorStop(0, "#ff8a76");
    skin.addColorStop(0.45, "#ec4b36");
    skin.addColorStop(1, "#c42c1c");
    pen.fillStyle = skin;
    pen.beginPath();
    pen.arc(-unit * 0.12, 0, unit * 0.27, 0, 7);
    pen.arc(unit * 0.12, 0, unit * 0.27, 0, 7);
    pen.arc(0, unit * 0.07, unit * 0.27, 0, 7);
    pen.fill();
    pen.strokeStyle = "#6b4a33";
    pen.lineWidth = unit * 0.07;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(0, -unit * 0.2);
    pen.quadraticCurveTo(0, -unit * 0.34, unit * 0.07, -unit * 0.4);
    pen.stroke();
    pen.fillStyle = "#4da352";
    pen.beginPath();
    pen.ellipse(unit * 0.18, -unit * 0.33, unit * 0.14, unit * 0.07, -0.5, 0, 7);
    pen.fill();
    pen.restore();
  }

  private drawSnake(pen: CanvasRenderingContext2D, unit: number, over: boolean, dead: number) {
    const points = this.spine();
    const length = points.length - 1;
    // After a crash the pieces burst from the head to the tail.
    let gone = 0;
    if (over && !this.calm && dead > FLASH) {
      gone = (dead - FLASH) / this.gap();
      while (this.popped < Math.min(gone, this.snake.body.length)) {
        this.splash(this.snake.body[this.popped], ["#96aaa7", "#b9c9c6", "#3ab0a6"], 6);
        this.popped++;
      }
      if (gone > length) return;
    }
    const blink = over && !this.calm && dead < FLASH && Math.floor(dead / 105) % 2 === 0;
    const colorAt = (at: number) => {
      const part = length < 2 ? 0 : at / length;
      const own = mix(HEAD, TAIL, part);
      return blink ? [255, 255, 255] : over ? mix(own, GRAY, 0.75) : own;
    };
    const widthAt = (at: number) => {
      const end = Math.min(1, (length - at) / 2.4);
      const lump = this.lumps.reduce((sum, place) => sum + Math.exp(-(((at - place - this.since / SPEEDS[this.speed]) / 0.62) ** 2)), 0);
      return unit * (0.19 + 0.18 * end + Math.min(0.13, lump * 0.12));
    };
    const samples: { x: number; y: number; at: number }[] = [];
    const STEPS = 7;
    for (let index = 0; index < length; index++) {
      for (let part = 0; part < STEPS; part++) {
        const share = part / STEPS;
        samples.push({ x: points[index].x + (points[index + 1].x - points[index].x) * share, y: points[index].y + (points[index + 1].y - points[index].y) * share, at: index + share });
      }
    }
    samples.push({ ...points[length], at: length });
    /** Draws at a place on the board, and again on the other side when it lies over the edge. */
    const everywhere = (x: number, y: number, draw: (x: number, y: number) => void) => {
      const { cols, rows, walls } = this.snake;
      if (walls) return draw((x + 0.5) * unit, (y + 0.5) * unit);
      const wrap = (value: number, size: number) => (((value + 0.5) % size) + size) % size - 0.5;
      const twice = (value: number, size: number) => (value < 0.5 ? [value, value + size] : value > size - 1.5 ? [value, value - size] : [value]);
      for (const px of twice(wrap(x, cols), cols)) for (const py of twice(wrap(y, rows), rows)) draw((px + 0.5) * unit, (py + 0.5) * unit);
    };
    const visible = samples.filter(({ at }) => at >= gone);
    pen.fillStyle = "rgb(23 82 38 / 0.13)";
    for (const { x, y, at } of visible) everywhere(x, y, (px, py) => dot(pen, px, py + unit * 0.13, widthAt(at)));
    for (const { x, y, at } of visible.toReversed()) {
      pen.fillStyle = paint(colorAt(at));
      everywhere(x, y, (px, py) => dot(pen, px, py, widthAt(at)));
    }
    // Lighter spots along the back
    pen.fillStyle = blink ? "transparent" : "rgb(255 255 255 / 0.26)";
    for (let index = 1; index < length; index++) if (index >= gone) everywhere(points[index].x, points[index].y, (px, py) => dot(pen, px, py, unit * 0.1));
    if (gone > 0) return;

    // The head looks where it goes, and turns there smoothly.
    const target = TURN[this.snake.heading];
    const off = Math.atan2(Math.sin(target - this.angle), Math.cos(target - this.angle));
    this.angle += this.calm ? off : off * 0.35;
    everywhere(points[0].x, points[0].y, (px, py) => {
      pen.save();
      pen.translate(px, py);
      pen.rotate(this.angle);
      const flick = (this.clock % 2600) / 320;
      if (!over && flick < 1) {
        pen.strokeStyle = "#d63a4f";
        pen.lineWidth = unit * 0.07;
        pen.lineCap = "round";
        const reach = unit * (0.4 + Math.sin(flick * Math.PI) * 0.34);
        pen.beginPath();
        pen.moveTo(unit * 0.3, 0);
        pen.lineTo(reach, 0);
        pen.lineTo(reach + unit * 0.1, -unit * 0.08);
        pen.moveTo(reach, 0);
        pen.lineTo(reach + unit * 0.1, unit * 0.08);
        pen.stroke();
      }
      pen.fillStyle = paint(colorAt(0));
      pen.beginPath();
      pen.ellipse(unit * 0.07, 0, unit * 0.46, unit * 0.42, 0, 0, 7);
      pen.fill();
      const shut = !over && this.clock % 3700 < 120;
      for (const side of [-1, 1]) {
        const y = side * unit * 0.2;
        pen.fillStyle = "#ffffff";
        pen.beginPath();
        pen.ellipse(unit * 0.16, y, unit * 0.15, unit * (shut ? 0.03 : 0.15), 0, 0, 7);
        pen.fill();
        if (over) {
          pen.strokeStyle = "#0a2e2d";
          pen.lineWidth = unit * 0.055;
          const size = unit * 0.075;
          pen.beginPath();
          pen.moveTo(unit * 0.16 - size, y - size);
          pen.lineTo(unit * 0.16 + size, y + size);
          pen.moveTo(unit * 0.16 + size, y - size);
          pen.lineTo(unit * 0.16 - size, y + size);
          pen.stroke();
        } else if (!shut) {
          pen.fillStyle = "#0a2e2d";
          dot(pen, unit * 0.215, y, unit * 0.075);
        }
      }
      pen.restore();
    });
  }
}

function dot(pen: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  pen.beginPath();
  pen.arc(x, y, Math.max(0, radius), 0, 7);
  pen.fill();
}
