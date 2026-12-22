import { CanvasTexture, SRGBColorSpace } from "three";

// The pictures printed on the 3D card: CV, job advert, score, tags. Each one is drawn on a hidden
// 2D canvas and handed to three.js as a texture, so there are no image files to download and the
// text uses our own font. Same colours as globals.css (a canvas can't read Tailwind classes).
export const COLORS = {
  surface: "#ffffff",
  tint: "#f3f9e3",
  line: "#dde3dc",
  ink: "#0b0b0b",
  inkMuted: "#586158",
  emerald: "#10b981",
  lime: "#a3e635",
  night: "#111311",
  link: "#047857",
} as const;

// Every page is drawn 360 wide and 480 high.
export const PAGE_PX = { width: 360, height: 480 } as const;

const SKILLS = ["Python", "SQL", "Power BI", "Statistics"] as const;

// Where the scan paints its lime markers: one box per skill, in page pixels.
type Mark = { x: number; y: number; width: number };
export const CV_MARKS: readonly Mark[] = [
  { x: 36, y: 262, width: 82 },
  { x: 128, y: 262, width: 60 },
  { x: 36, y: 300, width: 96 },
  { x: 142, y: 300, width: 104 },
];
export const JOB_MARKS: readonly Mark[] = [
  { x: 36, y: 196, width: 82 },
  { x: 36, y: 236, width: 60 },
  { x: 36, y: 276, width: 96 },
  { x: 36, y: 316, width: 104 },
];

export const TAG_HEIGHT = 56;

type Draw = (ctx: CanvasRenderingContext2D, font: string) => void;

// Draws at 3x size so text stays sharp when the card is large on screen.
function paint(width: number, height: number, draw: Draw, scale = 3): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(scale, scale);
    draw(ctx, getComputedStyle(document.body).fontFamily);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8; // Keeps text readable while the card is seen from the side.
  return texture;
}

// Front of the card in the hero: the gradient and bands of our logo.
export function brandTexture() {
  return paint(PAGE_PX.width, PAGE_PX.height, (ctx) => {
    const page = ctx.createLinearGradient(0, 0, 360, 480);
    page.addColorStop(0, COLORS.lime);
    page.addColorStop(0.5, COLORS.emerald);
    page.addColorStop(1, COLORS.link);
    ctx.fillStyle = page;
    ctx.fillRect(0, 0, 360, 480);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = COLORS.lime;
    polygon(ctx, [0, 130], [360, 330], [360, 420], [0, 220]);
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = COLORS.link;
    polygon(ctx, [0, 290], [360, 480], [0, 480]);
  });
}

export function cvTexture() {
  return paint(PAGE_PX.width, PAGE_PX.height, (ctx, font) => {
    ctx.fillStyle = COLORS.surface;
    ctx.fillRect(0, 0, 360, 480);
    const photo = ctx.createLinearGradient(44, 50, 88, 94);
    photo.addColorStop(0, COLORS.lime);
    photo.addColorStop(1, COLORS.link);
    ctx.fillStyle = photo;
    ctx.beginPath();
    ctx.arc(66, 72, 22, 0, Math.PI * 2);
    ctx.fill();
    write(ctx, "Your CV", 102, 70, `700 24px ${font}`, COLORS.ink);
    write(ctx, "Data analyst", 102, 92, `500 15px ${font}`, COLORS.inkMuted);
    write(ctx, "Experience", 36, 134, `700 16px ${font}`, COLORS.ink);
    [288, 260, 274, 190].forEach((width, i) => bar(ctx, 36, 150 + i * 18, width));
    write(ctx, "Skills", 36, 246, `700 16px ${font}`, COLORS.ink);
    CV_MARKS.forEach((mark, i) => {
      write(ctx, SKILLS[i] ?? "", mark.x + 12, mark.y + 20, `600 16px ${font}`, COLORS.ink);
    });
    write(ctx, "Education", 36, 368, `700 16px ${font}`, COLORS.ink);
    [240, 280, 160].forEach((width, i) => bar(ctx, 36, 384 + i * 18, width));
  });
}

export function jobTexture() {
  return paint(PAGE_PX.width, PAGE_PX.height, (ctx, font) => {
    ctx.fillStyle = COLORS.tint;
    ctx.fillRect(0, 0, 360, 480);
    ctx.fillStyle = COLORS.night;
    ctx.fillRect(0, 0, 360, 112);
    write(ctx, "Job description", 36, 48, `600 15px ${font}`, COLORS.lime);
    write(ctx, "Data analyst", 36, 80, `700 25px ${font}`, COLORS.surface);
    write(ctx, "What you'll need", 36, 164, `700 16px ${font}`, COLORS.ink);
    const lines = [150, 120, 160, 104];
    JOB_MARKS.forEach((mark, i) => {
      write(ctx, SKILLS[i] ?? "", mark.x + 12, mark.y + 20, `600 16px ${font}`, COLORS.ink);
      bar(ctx, 158, mark.y + 10, lines[i] ?? 120);
    });
    write(ctx, "Airflow", 48, 376, `600 16px ${font}`, COLORS.ink);
    bar(ctx, 158, 366, 130);
    [280, 220].forEach((width, i) => bar(ctx, 36, 412 + i * 18, width));
  });
}

// The dark result. The ring and the number are separate 3D parts placed on top of it.
export function scoreTexture() {
  return paint(PAGE_PX.width, PAGE_PX.height, (ctx, font) => {
    ctx.fillStyle = COLORS.night;
    ctx.fillRect(0, 0, 360, 480);
    const glow = ctx.createRadialGradient(330, 30, 0, 330, 30, 300);
    glow.addColorStop(0, "rgb(163 230 53 / 0.3)");
    glow.addColorStop(1, "rgb(163 230 53 / 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 360, 480);
    ctx.textAlign = "center";
    write(ctx, "Data analyst", 180, 380, `700 25px ${font}`, COLORS.surface);
    write(ctx, "4 skills matched, 1 missing", 180, 408, `500 16px ${font}`, COLORS.surface);
    write(ctx, "Sample result", 180, 440, `500 14px ${font}`, COLORS.surface);
  });
}

export const NUMBER_PX = { width: 200, height: 140 } as const;

export function numberTexture() {
  return paint(NUMBER_PX.width, NUMBER_PX.height, (ctx, font) => writeScore(ctx, font, 0));
}

// Redraws the number while the ring fills.
export function updateNumber(texture: CanvasTexture<HTMLCanvasElement>, score: number) {
  const ctx = texture.image.getContext("2d");
  if (!ctx) return;
  writeScore(ctx, getComputedStyle(document.body).fontFamily, score);
  texture.needsUpdate = true;
}

function writeScore(ctx: CanvasRenderingContext2D, font: string, score: number) {
  ctx.clearRect(0, 0, NUMBER_PX.width, NUMBER_PX.height);
  ctx.textAlign = "center";
  write(ctx, String(score), 100, 84, `800 84px ${font}`, COLORS.surface);
  write(ctx, "out of 100", 100, 116, `500 17px ${font}`, COLORS.surface);
}

// Same look as SkillChip: ✓ on white for matched, – on dark with a dashed edge for missing.
export function tagTexture(label: string, matched: boolean, width: number) {
  return paint(width, TAG_HEIGHT, (ctx, font) => {
    const color = matched ? COLORS.link : COLORS.surface;
    ctx.fillStyle = matched ? COLORS.surface : COLORS.night;
    ctx.beginPath();
    ctx.roundRect(3, 3, width - 6, 50, 25);
    ctx.fill();
    if (matched) {
      ctx.strokeStyle = COLORS.emerald;
      ctx.lineWidth = 3;
    } else {
      ctx.strokeStyle = "rgb(255 255 255 / 0.55)";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.roundRect(8, 8, width - 16, 40, 20);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (matched) {
      ctx.moveTo(22, 29);
      ctx.lineTo(29, 36);
      ctx.lineTo(41, 21);
    } else {
      ctx.moveTo(22, 28);
      ctx.lineTo(39, 28);
    }
    ctx.stroke();
    write(ctx, label, 52, 36, `700 22px ${font}`, color);
  });
}

// A soft round shadow behind the card. Much cheaper than real 3D shadows.
export function shadowTexture() {
  const draw: Draw = (ctx) => {
    const shadow = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    shadow.addColorStop(0, "rgb(17 19 17 / 0.42)");
    shadow.addColorStop(0.5, "rgb(17 19 17 / 0.16)");
    shadow.addColorStop(1, "rgb(17 19 17 / 0)");
    ctx.fillStyle = shadow;
    ctx.fillRect(0, 0, 256, 256);
  };
  return paint(256, 256, draw, 1);
}

function write(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// A grey bar that stands for a line of text.
function bar(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  ctx.fillStyle = COLORS.line;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 8, 4);
  ctx.fill();
}

function polygon(ctx: CanvasRenderingContext2D, ...points: [number, number][]) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.fill();
}
