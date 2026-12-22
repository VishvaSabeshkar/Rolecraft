"use client";

import dynamic from "next/dynamic";
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const SECTIONS = 5;

// Downloaded only when it is first rendered, so phones never load three.js. The font must be ready
// before the scene draws its text.
const Scene3D = dynamic(
  async () => {
    const [scene] = await Promise.all([import("./Scene3D"), document.fonts.ready]);
    return scene;
  },
  { ssr: false },
);

const WIDE = "(min-width: 768px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(WIDE), window.matchMedia(REDUCED_MOTION)];
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

function canRun3D(): boolean {
  if (!window.matchMedia(WIDE).matches || window.matchMedia(REDUCED_MOTION).matches) return false;
  // Some browsers don't tell how many cores there are; then the WebGL check decides.
  if ((navigator.hardwareConcurrency || 8) <= 4) return false;
  return hasFastWebGL();
}

let fastWebGL: boolean | undefined;

// Asked once. "failIfMajorPerformanceCaveat" says no when there is no real graphics card.
function hasFastWebGL(): boolean {
  if (fastWebGL === undefined) {
    const gl = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext(); // Free it again at once.
    fastWebGL = gl !== null;
  }
  return fastWebGL;
}

// Decides between the 3D card and the 2D pictures, and tells the CSS through data-mode:
// "flat" (2D), "loading" (3D is on its way, 2D still visible) or "3d". The server always sends
// "flat", so the page is complete before any JavaScript runs.
export function StoryStage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const capable = useSyncExternalStore(subscribe, canRun3D, () => false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const use3D = capable && !failed;

  // How far down the story we are, counted in sections: 0 = hero, 4 = the last one.
  const getScroll = useCallback(() => {
    if (!stage.current) return 0;
    const { top, height } = stage.current.getBoundingClientRect();
    return Math.max((-top / height) * SECTIONS, 0);
  }, []);

  return (
    <div
      ref={stage}
      data-mode={use3D ? (ready ? "3d" : "loading") : "flat"}
      className="group/story relative"
    >
      {use3D && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="sticky top-0 h-dvh opacity-0 transition-opacity duration-500 group-data-[mode=3d]/story:opacity-100">
            <SceneBoundary onFail={() => setFailed(true)}>
              <Scene onReadyChange={setReady}>
                <Scene3D
                  getScroll={getScroll}
                  onReady={() => setReady(true)}
                  onFail={() => setFailed(true)}
                />
              </Scene>
            </SceneBoundary>
          </div>
        </div>
      )}
      {children}
    </div>
  );
}

// When the 3D goes away (for example, the window becomes narrow), the 2D pictures must be ready
// to show again.
function Scene({
  onReadyChange,
  children,
}: {
  onReadyChange: (ready: boolean) => void;
  children: ReactNode;
}) {
  useEffect(() => () => onReadyChange(false), [onReadyChange]);
  return children;
}

// If the 3D code crashes or can't be downloaded, only the 3D disappears. The page stays.
class SceneBoundary extends Component<
  { onFail: () => void; children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    this.props.onFail();
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}
