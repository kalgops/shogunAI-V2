import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { currentNode, initialState, reduce, type Action, type GameState } from "./story/engine";
import { story } from "./story/promise";
import { StageHost } from "./components/StageHost";

const SPEAKER: Record<string, string> = { narrator: "", mio: "Mio", you: "You" };

export function App() {
  const [state, dispatch] = useReducer((s: GameState, a: Action) => reduce(story, s, a), story, initialState);
  const [started, setStarted] = useState(false);
  const [model, setModel] = useState<"loading" | "vrm" | "placeholder">("loading");
  const node = currentNode(story, state);
  const primary = useRef<HTMLButtonElement>(null);

  const restart = useCallback(() => {
    dispatch({ type: "restart" });
    setStarted(false);
  }, []);

  useEffect(() => {
    // Deferred so the Enter keypress that caused this change isn't also delivered to the new button.
    const t = setTimeout(() => primary.current?.focus({ preventScroll: true }), 60);
    return () => clearTimeout(t);
  }, [state.nodeId, started]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!started || e.ctrlKey || e.metaKey || e.altKey) return;
      if (node.kind === "choice" && (e.key === "1" || e.key === "2")) {
        dispatch({ type: "choose", choiceId: node.choices[Number(e.key) - 1].id });
      } else if (node.kind === "ending" && e.key.toLowerCase() === "r") {
        restart();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [node, started, restart]);

  const speaker = SPEAKER[node.speaker];

  return (
    <main className={`game mood-${node.mood}`} data-node={node.id} data-model={model}>
      <StageHost mood={node.mood} expression={node.expression} onModelState={setModel} />

      {!started ? (
        <section className="panel title" aria-labelledby="title">
          <p className="eyebrow">Shogun AI &middot; a short mystery</p>
          <h1 id="title">{story.title}</h1>
          <p>One night, one stranger, one choice. About 4 minutes. Works offline.</p>
          <button ref={primary} className="btn primary" onClick={() => setStarted(true)}>
            Begin
          </button>
        </section>
      ) : node.kind === "ending" ? (
        <section className="panel ending" aria-labelledby="end-title" data-ending={node.ending.id}>
          <p className="quote">
            <strong>Mio:</strong> &ldquo;{node.text}&rdquo;
          </p>
          <h2 id="end-title">{node.ending.title}</h2>
          <p>
            <strong>What you learned.</strong> {node.ending.revelation}
          </p>
          <p>
            <strong>What happened.</strong> {node.ending.outcome}
          </p>
          <button ref={primary} className="btn primary" onClick={restart}>
            Restart <span className="hint">(R)</span>
          </button>
        </section>
      ) : (
        <section className="panel dialogue" aria-label="Dialogue">
          <div aria-live="polite" aria-atomic="true">
            {speaker && <p className={`speaker speaker-${node.speaker}`}>{speaker}</p>}
            <p className={`text ${node.speaker === "narrator" ? "narration" : ""}`}>{node.text}</p>
          </div>
          {node.kind === "choice" ? (
            <div className="choices" role="group" aria-label="Choose what to do">
              {node.choices.map((c, i) => (
                <button
                  key={c.id}
                  ref={i === 0 ? primary : undefined}
                  className="btn choice"
                  data-choice={c.id}
                  onClick={() => dispatch({ type: "choose", choiceId: c.id })}
                >
                  <span className="hint">{i + 1}</span> {c.label}
                </button>
              ))}
            </div>
          ) : (
            <button ref={primary} className="btn primary" onClick={() => dispatch({ type: "advance" })}>
              Continue
            </button>
          )}
        </section>
      )}
    </main>
  );
}
