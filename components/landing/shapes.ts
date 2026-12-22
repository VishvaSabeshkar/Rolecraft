import {
  BufferAttribute,
  Color,
  Curve,
  ExtrudeGeometry,
  Path,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { COLORS } from "./textures";

// The 3D forms of the landing scene, built in code: no model files to download, and no
// WebAssembly decoder that our Content-Security-Policy would block.

// The card, in three.js units. The corner that is folded over is CORNER wide.
export const CARD = { width: 2.7, height: 3.6, depth: 0.1 } as const;
const CORNER = 0.62;
const X = CARD.width / 2;
const Y = CARD.height / 2;

export const RING_RADIUS = 0.86;
export const RING_TUBE = 0.085;
// The ring is cut into this many slices along its length; showing fewer of them fills it partly.
export const RING_STEPS = 180;
const RING_SIDES = 14;
export const INDICES_PER_STEP = RING_SIDES * 6;

function cardShape(): Shape {
  const r = 0.2;
  const shape = new Shape();
  shape.moveTo(-X + r, -Y);
  shape.lineTo(X - r, -Y);
  shape.quadraticCurveTo(X, -Y, X, -Y + r);
  shape.lineTo(X, Y - CORNER);
  shape.lineTo(X - CORNER, Y);
  shape.lineTo(-X + r, Y);
  shape.quadraticCurveTo(-X, Y, -X, Y - r);
  shape.lineTo(-X, -Y + r);
  shape.quadraticCurveTo(-X, -Y, -X + r, -Y);
  return shape;
}

// The solid card with soft edges. Its faces are plain; the pictures lie just above them.
export function cardBody() {
  const body = new ExtrudeGeometry(cardShape(), {
    depth: CARD.depth,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 4,
    curveSegments: 10,
  });
  return body.translate(0, 0, -CARD.depth / 2);
}

// A flat sheet in the shape of the card, for one picture. We look at the back sheet from behind, so
// its picture is stored left-right swapped to read the right way round.
export function cardFace(side: "front" | "back") {
  const face = new ShapeGeometry(cardShape(), 8);
  const position = face.getAttribute("position");
  const uv = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    const across = position.getX(i) / CARD.width;
    uv[i * 2] = side === "back" ? 0.5 - across : 0.5 + across;
    uv[i * 2 + 1] = position.getY(i) / CARD.height + 0.5;
  }
  face.setAttribute("uv", new BufferAttribute(uv, 2));
  return face;
}

// The folded corner.
export function cardFold() {
  const shape = new Shape();
  shape.moveTo(X, Y - CORNER);
  shape.lineTo(X - CORNER, Y);
  shape.lineTo(X - CORNER, Y - CORNER + 0.14);
  shape.quadraticCurveTo(X - CORNER, Y - CORNER, X - CORNER + 0.14, Y - CORNER);
  return new ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false });
}

// The pen nib from brand/rolecraft-icon.svg, with its round hole.
export function penNib() {
  const x = (svgX: number) => (svgX - 114) * 0.0205;
  const y = (svgY: number) => (178 - svgY) * 0.0205; // SVG counts down, three.js counts up.
  const shape = new Shape();
  shape.moveTo(x(114), y(136));
  shape.bezierCurveTo(x(120), y(150), x(134), y(166), x(134), y(182));
  shape.bezierCurveTo(x(134), y(196), x(128), y(206), x(126), y(220));
  shape.lineTo(x(102), y(220));
  shape.bezierCurveTo(x(100), y(206), x(94), y(196), x(94), y(182));
  shape.bezierCurveTo(x(94), y(166), x(108), y(150), x(114), y(136));
  shape.holes.push(new Path().absarc(0, y(171), 0.1, 0, Math.PI * 2));
  return new ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelSize: 0.02,
    bevelThickness: 0.03,
    bevelSegments: 4,
    curveSegments: 24,
  });
}

// A circle that starts at the top and runs clockwise. part 1 = the whole circle.
class RingCurve extends Curve<Vector3> {
  constructor(private readonly part: number) {
    super();
  }
  override getPoint(t: number, target = new Vector3()) {
    const angle = ringAngle(t * this.part);
    return target.set(Math.cos(angle) * RING_RADIUS, Math.sin(angle) * RING_RADIUS, 0);
  }
}

export function ringAngle(part: number) {
  return Math.PI / 2 - part * Math.PI * 2;
}

export function ringTrack() {
  return new TubeGeometry(new RingCurve(1), 120, 0.045, 10);
}

// The score ring, coloured emerald to lime from start to end.
export function scoreRing(score: number) {
  const ring = new TubeGeometry(new RingCurve(score / 100), RING_STEPS, RING_TUBE, RING_SIDES);
  const count = ring.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  const from = new Color(COLORS.emerald);
  const to = new Color(COLORS.lime);
  const color = new Color();
  for (let i = 0; i < count; i++) {
    const step = Math.floor(i / (RING_SIDES + 1));
    color.lerpColors(from, to, step / RING_STEPS).toArray(colors, i * 3);
  }
  return ring.setAttribute("color", new BufferAttribute(colors, 3));
}

export function lockBody() {
  const [x, y, r] = [0.42, 0.33, 0.15];
  const shape = new Shape();
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2);
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return new ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 4,
  });
}

// The metal loop of the lock: straight up, half a circle, straight down.
class ShackleCurve extends Curve<Vector3> {
  constructor() {
    super();
  }
  override getPoint(t: number, target = new Vector3()) {
    const [radius, leg] = [0.25, 0.24];
    const length = leg * 2 + Math.PI * radius;
    const distance = t * length;
    if (distance < leg) return target.set(-radius, distance, 0);
    if (distance > length - leg) return target.set(radius, length - distance, 0);
    const angle = Math.PI - (distance - leg) / radius;
    return target.set(Math.cos(angle) * radius, leg + Math.sin(angle) * radius, 0);
  }
}

export function lockShackle() {
  return new TubeGeometry(new ShackleCurve(), 60, 0.065, 12);
}
