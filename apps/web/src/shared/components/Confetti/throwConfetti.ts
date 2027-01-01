const COLORS = ['#ff73fa', '#ffc0ff', '#ffd836', '#ff9a15', '#a5f7de', '#51bc9d', '#aec7ff', '#3e70dd'];

export interface ConfettiOptions {
  /** How many come from each corner. */
  count?: number;

  /** Pixels around the corner that they start in. */
  spread?: number;
}

const GRAVITY = 980;

/** How much of the speed is left after a second in the air. */
const AIR = 0.25;

type Draw = (context: CanvasRenderingContext2D, size: number) => void;

interface Piece {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  size: number;
  color: string;
  angle: number;
  spin: number;

  /** How far it turned away from the viewer, which makes it look thinner. */
  tilt: number;

  draw: Draw;
}

const random = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <Item>(items: Item[]) => items[Math.floor(Math.random() * items.length)];

const SHAPES: Draw[] = [
  (context, size) => context.fillRect(-size / 2, -size / 4, size, size / 2),
  (context, size) => {
    context.beginPath();
    context.arc(0, 0, size / 2, 0, Math.PI * 2);
    context.fill();
  },
  (context, size) => {
    context.beginPath();
    context.moveTo(0, -size / 2);
    context.lineTo(size / 2, size / 2);
    context.lineTo(-size / 2, size / 2);
    context.fill();
  },
];

/** `direction` is 1 to fly to the right, and -1 to the left. */
const createPiece = (x: number, y: number, direction: 1 | -1, spread: number): Piece => ({
  x: x + random(-spread, spread),
  y: y + random(-spread, spread),
  speedX: random(200, 600) * direction,
  speedY: random(-600, -200),
  size: random(14, 28),
  color: pick(COLORS),
  angle: random(0, Math.PI * 2),
  spin: random(-8, 8),
  tilt: random(0, Math.PI * 2),
  draw: pick(SHAPES),
});

const move = (piece: Piece, seconds: number) => {
  const slowdown = AIR ** seconds;

  piece.speedX *= slowdown;
  piece.speedY = piece.speedY * slowdown + GRAVITY * seconds;
  piece.x += piece.speedX * seconds;
  piece.y += piece.speedY * seconds;
  piece.angle += piece.spin * seconds;
  piece.tilt += piece.spin * seconds;
};

const drawPiece = (context: CanvasRenderingContext2D, { x, y, angle, tilt, color, size, draw }: Piece) => {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(1, Math.cos(tilt));
  context.fillStyle = color;
  draw(context, size);
  context.restore();
};

/** Throws confetti from both upper corners until all of it fell out of the window. Call what it returns to stop. */
export const throwConfetti = (
  canvas: HTMLCanvasElement,
  { left, right, top }: DOMRect,
  { count = 80, spread = 100 }: ConfettiOptions = {},
) => {
  const context = canvas.getContext('2d');

  let pieces = Array.from({ length: count }, () => [
    createPiece(left, top, -1, spread),
    createPiece(right, top, 1, spread),
  ]).flat();

  let last = performance.now();
  let frame = 0;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const render = (now: number) => {
    context?.clearRect(0, 0, canvas.width, canvas.height);

    for (const piece of pieces) {
      move(piece, (now - last) / 1000);

      if (context) {
        drawPiece(context, piece);
      }
    }

    pieces = pieces.filter(({ y, size }) => y < canvas.height + size);
    last = now;

    if (pieces.length > 0) {
      frame = requestAnimationFrame(render);
    }
  };

  frame = requestAnimationFrame(render);

  return () => cancelAnimationFrame(frame);
};
