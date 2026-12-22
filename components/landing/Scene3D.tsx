"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import {
  BackSide,
  type CanvasTexture,
  Color,
  type Group,
  MathUtils,
  type Mesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  MultiplyBlending,
} from "three";
import {
  CARD,
  cardBody,
  cardFace,
  cardFold,
  INDICES_PER_STEP,
  lockBody,
  lockShackle,
  penNib,
  RING_RADIUS,
  RING_STEPS,
  RING_TUBE,
  ringAngle,
  ringTrack,
  scoreRing,
} from "./shapes";
import {
  brandTexture,
  COLORS,
  CV_MARKS,
  cvTexture,
  JOB_MARKS,
  jobTexture,
  NUMBER_PX,
  numberTexture,
  PAGE_PX,
  scoreTexture,
  shadowTexture,
  TAG_HEIGHT,
  tagTexture,
  updateNumber,
} from "./textures";

const SCORE = 92;
const TURN = Math.PI * 2;

// The film script. Each line is a list of [scroll position, value]. Scroll position 0 is the hero,
// 1 paste, 2 scan, 3 score, 4 private; 1.5 is halfway between two sections. Between two points the
// value eases from one to the other, so scrolling back up plays everything in reverse.
type Track = readonly (readonly [at: number, value: number])[];
const SCRIPT = {
  // Whole scene: sideways (share of half the screen), up/down, size, and "two pages" (0 or 1).
  x: [
    [0.2, 0.48],
    [0.95, -0.47],
    [2.4, -0.47],
    [2.95, 0.46],
  ],
  y: [
    [0, -0.05],
    [0.5, 0.15],
    [1, -0.05],
  ],
  size: [
    [3.5, 1.02],
    [4, 0.94],
  ],
  pair: [
    [0.2, 0],
    [0.95, 1],
    [2.4, 1],
    [2.95, 0],
  ],
  // The card: half a turn shows the CV on its back, a full turn shows the score on its front.
  cardTurn: [
    [0.15, -0.42],
    [0.95, Math.PI + 0.2],
    [1.4, Math.PI + 0.2],
    [1.8, Math.PI],
    [2.42, Math.PI],
    [2.95, TURN - 0.22],
    [3.42, TURN - 0.22],
    [3.75, TURN + 1.2],
    [3.9, TURN + 1.2],
    [4.2, TURN - 0.3],
  ],
  cardTilt: [
    [0.15, 0.12],
    [0.95, 0.02],
    [3.4, 0.02],
    [4, 0.06],
  ],
  cardRoll: [
    [0.15, -0.1],
    [0.95, 0.05],
    [1.8, 0],
    [2.4, 0],
    [2.95, 0.03],
    [4.2, 0.04],
  ],
  cardX: [
    [0.6, 0],
    [1.05, -1.57],
    [1.4, -1.57],
    [1.8, -1.48],
    [2.42, -1.48],
    [2.72, 0],
  ],
  // The job advert: slides in, steps back so the turning card can't cut through it, then hides behind.
  jobX: [
    [0.6, 6],
    [1.05, 1.62],
    [1.4, 1.62],
    [1.8, 1.48],
    [2.42, 1.48],
    [2.72, 0],
  ],
  jobZ: [
    [1, 0.25],
    [1.8, 0],
    [2.4, 0],
    [2.52, -1.7],
    [2.74, -1.7],
    [2.98, -0.3],
  ],
  jobTurn: [
    [1.4, -0.2],
    [1.8, 0],
  ],
  jobRoll: [
    [1, -0.05],
    [1.8, 0],
  ],
  jobSize: [
    [2.5, 1],
    [2.95, 0.82],
  ],
  // Scan line, tags, score ring, lock.
  scan: [
    [1.8, 0],
    [2.32, 1],
  ],
  tagsIn: [
    [1.95, 0],
    [2.3, 1],
  ],
  tagsOut: [
    [2.42, 1],
    [2.6, 0],
  ],
  ring: [
    [2.85, 0],
    [3.35, 1],
  ],
  lockIn: [
    [3.62, 0],
    [3.86, 1],
  ],
  lockShut: [
    [4, 0],
    [4.18, 1],
  ],
  shadow: [
    [0.6, 1],
    [1.05, 2],
    [2.42, 2],
    [2.72, 1],
  ],
} satisfies Record<string, Track>;

function valueAt(scroll: number, track: Track): number {
  let before = track[0];
  if (!before) return 0;
  for (const point of track) {
    if (scroll < point[0]) {
      if (point === before) return point[1];
      const progress = MathUtils.smootherstep(scroll, before[0], point[0]);
      return MathUtils.lerp(before[1], point[1], progress);
    }
    before = point;
  }
  return before[1];
}

// Tag positions are measured from the middle of the two pages.
const TAGS = [
  { label: "Python", matched: true, width: 158, x: -1.35, y: 1.95, roll: -0.1 },
  { label: "SQL", matched: true, width: 122, x: 0.27, y: 2.12, roll: 0.06 },
  { label: "Power BI", matched: true, width: 178, x: 1.72, y: 1.86, roll: 0.1 },
  { label: "Statistics", matched: true, width: 188, x: -1.08, y: -2, roll: 0.07 },
  { label: "Airflow", matched: false, width: 160, x: 1.37, y: -1.98, roll: -0.07 },
] as const;
const TAG_SCALE = 0.0088;

const PX = CARD.width / PAGE_PX.width; // One page pixel in three.js units.
const FACE_Z = CARD.depth / 2 + 0.027; // Just above the card's surface.
const PAIR_WIDTH = CARD.width * 2 + 0.75;

const EMERALD = new Color(COLORS.emerald);
const LIME = new Color(COLORS.lime);

function createAssets() {
  return {
    shapes: {
      body: cardBody(),
      front: cardFace("front"),
      back: cardFace("back"),
      fold: cardFold(),
      nib: penNib(),
      track: ringTrack(),
      ring: scoreRing(SCORE),
      lock: lockBody(),
      shackle: lockShackle(),
    },
    pictures: {
      brand: brandTexture(),
      cv: cvTexture(),
      job: jobTexture(),
      score: scoreTexture(),
      number: numberTexture(),
      shadow: shadowTexture(),
    },
    tags: TAGS.map((tag) => tagTexture(tag.label, tag.matched, tag.width)),
  };
}

type SceneProps = { getScroll: () => number; onReady: () => void; onFail: () => void };

function Story({ getScroll, onFail }: Omit<SceneProps, "onReady">) {
  const [{ shapes, pictures, tags }] = useState(createAssets);
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);

  const scene = useRef<Group>(null);
  const card = useRef<Group>(null);
  const job = useRef<Group>(null);
  const heroFace = useRef<Group>(null);
  const scoreFace = useRef<Group>(null);
  const cvMarks = useRef<Group>(null);
  const jobMarks = useRef<Group>(null);
  const scanLine = useRef<Group>(null);
  const tagGroup = useRef<Group>(null);
  const ring = useRef<Mesh>(null);
  const ringTip = useRef<Mesh>(null);
  const number = useRef<Mesh>(null);
  const lock = useRef<Group>(null);
  const shackle = useRef<Mesh>(null);
  const shadow = useRef<Mesh>(null);

  // What is on screen now. It follows the real scroll and mouse position a little late, which
  // makes the card feel like it has weight.
  const now = useRef({ scroll: -1, mouseX: 0, mouseY: 0, score: 0 });
  const mouse = useRef({ x: 0, y: 0 });

  // Nothing is drawn unless something moves (frameloop "demand"), so an idle page uses no battery.
  useEffect(() => {
    const wake = () => invalidate();
    const onPointerMove = (event: PointerEvent) => {
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (event.clientY / window.innerHeight) * 2 - 1;
      invalidate();
    };
    // The browser can take the graphics card away (driver crash, too many tabs): go back to 2D.
    canvas.addEventListener("webglcontextlost", onFail);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      canvas.removeEventListener("webglcontextlost", onFail);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [canvas, invalidate, onFail]);

  // Give the graphics memory back when the scene goes away.
  useEffect(() => {
    return () => {
      Object.values(shapes).forEach((shape) => shape.dispose());
      Object.values(pictures).forEach((picture) => picture.dispose());
      tags.forEach((tag) => tag.dispose());
    };
  }, [shapes, pictures, tags]);

  useFrame((state, delta) => {
    if (!scene.current || !card.current || !job.current) return;
    const target = getScroll();
    const seen = now.current;
    const step = Math.min(delta, 0.05); // After a pause, don't jump.
    if (seen.scroll < 0) seen.scroll = target; // First frame: start where the page already is.
    seen.scroll = MathUtils.damp(seen.scroll, target, 9, step);
    if (Math.abs(target - seen.scroll) < 0.0005) seen.scroll = target;
    seen.mouseX = MathUtils.damp(seen.mouseX, mouse.current.x, 5, step);
    seen.mouseY = MathUtils.damp(seen.mouseY, mouse.current.y, 5, step);
    const s = seen.scroll;

    // Whole scene: place it beside the text and make it fit the screen.
    const { width, height } = state.viewport;
    const float = 1 - MathUtils.smoothstep(s, 0, 0.35); // The card only floats in the hero.
    const oneCard = Math.min((height * 0.6) / CARD.height, (width * 0.27) / CARD.width);
    const twoPages = Math.min((height * 0.56) / CARD.height, (width * 0.43) / (PAIR_WIDTH - 0.45));
    scene.current.position.set(
      (valueAt(s, SCRIPT.x) * width) / 2,
      valueAt(s, SCRIPT.y) + Math.sin(state.clock.elapsedTime * 1.1) * 0.03 * float,
      0,
    );
    scene.current.scale.setScalar(
      MathUtils.lerp(oneCard * valueAt(s, SCRIPT.size), twoPages, valueAt(s, SCRIPT.pair)),
    );
    scene.current.rotation.set(seen.mouseY * 0.07, seen.mouseX * 0.1, 0);

    card.current.position.x = valueAt(s, SCRIPT.cardX);
    card.current.rotation.set(
      valueAt(s, SCRIPT.cardTilt),
      valueAt(s, SCRIPT.cardTurn),
      valueAt(s, SCRIPT.cardRoll),
    );
    // The front changes from logo to score while only the back can be seen.
    if (heroFace.current) heroFace.current.visible = s < 2;
    if (scoreFace.current) scoreFace.current.visible = s >= 2;

    job.current.visible = s > 0.6 && s < 2.98;
    job.current.position.set(valueAt(s, SCRIPT.jobX), 0, valueAt(s, SCRIPT.jobZ));
    job.current.rotation.set(0.02, valueAt(s, SCRIPT.jobTurn), valueAt(s, SCRIPT.jobRoll));
    job.current.scale.setScalar(valueAt(s, SCRIPT.jobSize));

    // Scan: the line goes from top to bottom, and each marker opens once the line has passed it.
    const lineY = CARD.height / 2 + 0.12 - valueAt(s, SCRIPT.scan) * (CARD.height + 0.24);
    if (scanLine.current) {
      scanLine.current.visible = s > 1.8 && s < 2.33;
      scanLine.current.position.y = lineY;
    }
    for (const group of [cvMarks.current, jobMarks.current]) {
      for (const mark of group?.children ?? []) {
        const passed = s > 1.8 ? mark.position.y - lineY : 0;
        mark.scale.x = Math.max(MathUtils.smoothstep(passed, 0, 0.35), 0.001);
      }
    }

    // Tags: pop out one after another, then fade away together.
    if (tagGroup.current) {
      tagGroup.current.visible = s > 1.95 && s < 2.6;
      const tagsIn = valueAt(s, SCRIPT.tagsIn) * 1.8;
      const tagsOut = valueAt(s, SCRIPT.tagsOut);
      tagGroup.current.children.forEach((child, i) => {
        const tag = TAGS[i];
        if (!tag) return;
        const out = MathUtils.smootherstep(tagsIn - i * 0.2, 0, 1) * tagsOut;
        child.position.set(tag.x * out, tag.y * MathUtils.lerp(0.55, 1, out), 0.2 + 0.4 * out);
        child.rotation.z = tag.roll * out;
        child.scale.setScalar(0.6 + 0.4 * out);
        ((child as Mesh).material as MeshBasicMaterial).opacity = out;
      });
    }

    // Score ring: show more slices, move the round tip along, count the number up.
    const filled = valueAt(s, SCRIPT.ring);
    const steps = Math.round(filled * RING_STEPS);
    ring.current?.geometry.setDrawRange(0, steps * INDICES_PER_STEP);
    if (ringTip.current) {
      const angle = ringAngle((steps / RING_STEPS) * (SCORE / 100));
      ringTip.current.position.set(Math.cos(angle) * RING_RADIUS, Math.sin(angle) * RING_RADIUS, 0);
      (ringTip.current.material as MeshStandardMaterial).color.lerpColors(EMERALD, LIME, filled);
    }
    const score = Math.round(filled * SCORE);
    if (number.current && score !== seen.score) {
      seen.score = score;
      const picture = (number.current.material as MeshBasicMaterial).map;
      updateNumber(picture as CanvasTexture<HTMLCanvasElement>, score);
    }

    // Lock: flies in from the front, then snaps shut.
    const lockIn = valueAt(s, SCRIPT.lockIn);
    if (lock.current && shackle.current) {
      lock.current.visible = lockIn > 0.01;
      lock.current.position.z = 0.32 + (1 - lockIn) * 0.9;
      lock.current.rotation.y = (lockIn - 1) * 1.2;
      lock.current.scale.setScalar(0.75 + 0.5 * lockIn);
      shackle.current.position.y = 0.3 + (1 - valueAt(s, SCRIPT.lockShut)) * 0.17;
    }

    shadow.current?.scale.set(valueAt(s, SCRIPT.shadow) * CARD.width * 1.7, CARD.height * 1.5, 1);

    // Ask for another frame only while something is still moving.
    const mouseMoving =
      Math.abs(seen.mouseX - mouse.current.x) + Math.abs(seen.mouseY - mouse.current.y) > 0.002;
    if (s !== target || float > 0 || mouseMoving) state.invalidate();
  });

  return (
    <group ref={scene}>
      <mesh ref={shadow} position={[0.12, -0.3, -2]}>
        <planeGeometry />
        <meshBasicMaterial map={pictures.shadow} transparent depthWrite={false} />
      </mesh>

      <group ref={card}>
        <mesh geometry={shapes.body}>
          <meshStandardMaterial color="#d6f5a3" roughness={0.45} />
        </mesh>

        {/* Front, in the hero: the logo. */}
        <group ref={heroFace} position-z={FACE_Z}>
          <mesh geometry={shapes.front}>
            <meshStandardMaterial map={pictures.brand} roughness={0.35} />
          </mesh>
          <mesh geometry={shapes.fold}>
            <meshStandardMaterial color={COLORS.tint} roughness={0.5} />
          </mesh>
          <mesh geometry={shapes.nib} position={[0, -0.42, 0.03]} scale={1.35}>
            <meshStandardMaterial color={COLORS.surface} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.02, 0.17]}>
            <boxGeometry args={[0.045, 0.62, 0.02]} />
            <meshStandardMaterial color={COLORS.link} />
          </mesh>
        </group>

        {/* Front, from the scan on: the score, its ring and the lock. */}
        <group ref={scoreFace} position-z={FACE_Z}>
          <mesh geometry={shapes.front}>
            <meshBasicMaterial map={pictures.score} />
          </mesh>
          <mesh geometry={shapes.fold} position-z={0.004}>
            <meshStandardMaterial color={COLORS.lime} roughness={0.5} />
          </mesh>
          <group position={[0, 0.34, 0.09]}>
            {/* A little deeper than the ring, so it can't poke through the ring's round ends. */}
            <mesh geometry={shapes.track} position-z={-0.06}>
              <meshStandardMaterial color="#3a4038" roughness={0.7} />
            </mesh>
            <mesh ref={ring} geometry={shapes.ring}>
              <meshStandardMaterial vertexColors roughness={0.35} />
            </mesh>
            <mesh position-y={RING_RADIUS}>
              <sphereGeometry args={[RING_TUBE, 20, 14]} />
              <meshStandardMaterial color={COLORS.emerald} roughness={0.35} />
            </mesh>
            <mesh ref={ringTip}>
              <sphereGeometry args={[RING_TUBE, 20, 14]} />
              <meshStandardMaterial roughness={0.35} />
            </mesh>
            <mesh ref={number}>
              <planeGeometry args={[NUMBER_PX.width * PX, NUMBER_PX.height * PX]} />
              <meshBasicMaterial map={pictures.number} transparent depthWrite={false} />
            </mesh>
          </group>
          <group ref={lock} position={[-CARD.width / 2 - 0.12, -CARD.height / 2 + 0.3, 0]}>
            <mesh geometry={shapes.lock}>
              <meshStandardMaterial color={COLORS.lime} roughness={0.35} />
            </mesh>
            <mesh ref={shackle} geometry={shapes.shackle} position-z={0.11}>
              <meshStandardMaterial color={COLORS.line} roughness={0.25} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.05, 0.27]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.085, 0.085, 0.03, 24]} />
              <meshStandardMaterial color={COLORS.night} />
            </mesh>
            <mesh position={[0, -0.09, 0.265]}>
              <boxGeometry args={[0.06, 0.2, 0.03]} />
              <meshStandardMaterial color={COLORS.night} />
            </mesh>
          </group>
        </group>

        {/* Back: the CV. Its markers live in a group that faces backwards too. */}
        <mesh geometry={shapes.back} position-z={-FACE_Z}>
          <meshBasicMaterial map={pictures.cv} side={BackSide} />
        </mesh>
        <group ref={cvMarks} rotation-y={Math.PI} position-z={-FACE_Z - 0.01}>
          <Markers marks={CV_MARKS} />
        </group>
      </group>

      <group ref={job}>
        <mesh geometry={shapes.body}>
          <meshStandardMaterial color="#e3edc9" roughness={0.5} />
        </mesh>
        <mesh geometry={shapes.front} position-z={FACE_Z}>
          <meshBasicMaterial map={pictures.job} />
        </mesh>
        <mesh geometry={shapes.fold} position-z={FACE_Z + 0.004}>
          <meshStandardMaterial color={COLORS.lime} roughness={0.5} />
        </mesh>
        <group ref={jobMarks} position-z={FACE_Z + 0.01}>
          <Markers marks={JOB_MARKS} />
        </group>
      </group>

      <group ref={scanLine} position-z={0.22}>
        <mesh>
          <planeGeometry args={[PAIR_WIDTH, 0.05]} />
          <meshBasicMaterial color={COLORS.emerald} />
        </mesh>
        <mesh position-y={0.22}>
          <planeGeometry args={[PAIR_WIDTH, 0.42]} />
          <meshBasicMaterial color={COLORS.lime} transparent opacity={0.22} depthWrite={false} />
        </mesh>
      </group>

      <group ref={tagGroup}>
        {TAGS.map((tag, i) => (
          <mesh key={tag.label} renderOrder={1}>
            <planeGeometry args={[tag.width * TAG_SCALE, TAG_HEIGHT * TAG_SCALE]} />
            <meshBasicMaterial map={tags[i]} transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// Lime highlighter strokes. "Multiply" tints the paper but leaves the dark text dark, like a real
// marker pen. Each one grows from its left edge.
function Markers({ marks }: { marks: typeof CV_MARKS }) {
  return marks.map((mark) => (
    <group
      key={`${mark.x}-${mark.y}`}
      position={[(mark.x - PAGE_PX.width / 2) * PX, (PAGE_PX.height / 2 - mark.y - 14) * PX, 0]}
    >
      <mesh position-x={(mark.width * PX) / 2}>
        <planeGeometry args={[mark.width * PX, 28 * PX]} />
        <meshBasicMaterial
          color="#c5f07a"
          transparent
          premultipliedAlpha
          blending={MultiplyBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  ));
}

// The 3D version of the story. StoryStage.tsx loads this file only on devices that can run it.
export default function Scene3D({ getScroll, onReady, onFail }: SceneProps) {
  return (
    <Canvas
      flat // Keep our exact colours: no film-style colour grading.
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 12], fov: 30 }}
      onCreated={onReady}
    >
      <hemisphereLight args={["#ffffff", "#dfeecb", 1.9]} />
      <directionalLight position={[-3, 5, 7]} intensity={1.7} />
      <directionalLight position={[6, -1, 3]} intensity={0.5} />
      <Story getScroll={getScroll} onFail={onFail} />
    </Canvas>
  );
}
