import type { Expression, Mood } from "../story/types";

/** Original 2D night-garden scene with a placeholder character. All art is CSS; no external assets. */
export function Scene({ mood, expression }: { mood: Mood; expression: Expression }) {
  return (
    <div className={`backdrop mood-${mood}`} data-testid="scene" aria-hidden="true">
      <div className="lanterns">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="lantern" style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
      </div>
      <div className="silhouette">
        <span className={`face face-${expression}`} />
      </div>
      <div className="ground" />
    </div>
  );
}
