import { describe, expect, it } from "vitest";
import { currentNode, initialState, reduce, validateStory, type GameState } from "../src/story/engine";
import { story } from "../src/story/promise";

function play(choiceId: string): GameState {
  let s = initialState(story);
  for (let i = 0; i < 100; i++) {
    const n = currentNode(story, s);
    if (n.kind === "ending") return s;
    s = n.kind === "choice" ? reduce(story, s, { type: "choose", choiceId }) : reduce(story, s, { type: "advance" });
  }
  throw new Error("story did not terminate");
}

describe("story graph", () => {
  it("is structurally valid", () => expect(validateStory(story)).toEqual([]));

  it("has exactly one choice and two endings", () => {
    const nodes = Object.values(story.nodes);
    expect(nodes.filter((n) => n.kind === "choice")).toHaveLength(1);
    expect(nodes.filter((n) => n.kind === "ending")).toHaveLength(2);
  });
});

describe("branches", () => {
  const trust = play("trust");
  const doubt = play("doubt");
  const endingOf = (s: GameState) => {
    const n = currentNode(story, s);
    if (n.kind !== "ending") throw new Error("not an ending");
    return n.ending;
  };

  it("trusting reaches the Promise Kept ending", () => {
    expect(trust.choices).toEqual(["trust"]);
    expect(endingOf(trust).id).toBe("kept-promise");
  });

  it("doubting reaches the Truth Unspoken ending", () => {
    expect(doubt.choices).toEqual(["doubt"]);
    expect(endingOf(doubt).id).toBe("honest-truth");
  });

  it("endings differ in revelation and outcome, not just wording", () => {
    const a = endingOf(trust);
    const b = endingOf(doubt);
    expect(a.revelation).not.toBe(b.revelation);
    expect(a.outcome).not.toBe(b.outcome);
    expect(a.revelation).toMatch(/promise was real/i);
    expect(b.revelation).toMatch(/no promise/i);
  });

  it("is deterministic", () => expect(play("trust")).toEqual(play("trust")));
});

describe("reducer", () => {
  it("ignores advance on a choice node and unknown choices", () => {
    let s = initialState(story);
    while (currentNode(story, s).kind === "line") s = reduce(story, s, { type: "advance" });
    expect(currentNode(story, s).id).toBe("decision");
    expect(reduce(story, s, { type: "advance" })).toBe(s);
    expect(reduce(story, s, { type: "choose", choiceId: "nope" })).toBe(s);
  });

  it("restart returns to the beginning from an ending", () => {
    expect(reduce(story, play("doubt"), { type: "restart" })).toEqual(initialState(story));
  });

  it("does not move past an ending", () => {
    const end = play("trust");
    expect(reduce(story, end, { type: "advance" })).toBe(end);
  });
});
