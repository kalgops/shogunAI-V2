import { Component, lazy, Suspense, useMemo, type ReactNode } from "react";
import type { Expression, Mood } from "../story/types";

const Stage = lazy(() => import("../stage/Stage"));

export function webglAvailable(): boolean {
  if (new URLSearchParams(window.location.search).get("stage") === "off") return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** 2D stand-in used when WebGL is unavailable or the 3D stage crashes. The story stays playable. */
export function Backdrop({ mood, expression }: { mood: Mood; expression: Expression }) {
  return (
    <div className={`backdrop mood-${mood}`} data-testid="backdrop" aria-hidden="true">
      <div className="silhouette">
        <span className={`face face-${expression}`} />
      </div>
    </div>
  );
}

export function StageHost({
  mood,
  expression,
  onModelState,
}: {
  mood: Mood;
  expression: Expression;
  onModelState?: (s: "loading" | "vrm" | "placeholder") => void;
}) {
  const gl = useMemo(webglAvailable, []);
  const fallback = <Backdrop mood={mood} expression={expression} />;
  if (!gl) return fallback;
  return (
    <Boundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <div className="stage" data-testid="stage" aria-hidden="true">
          <Stage mood={mood} expression={expression} onModelState={onModelState} />
        </div>
      </Suspense>
    </Boundary>
  );
}
