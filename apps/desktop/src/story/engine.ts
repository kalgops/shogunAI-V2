import type { Story, StoryNode } from "./types";

export interface GameState {
  nodeId: string;
  /** Ids of choices made, in order. */
  choices: string[];
  /** Number of nodes visited, used for the progress indicator. */
  step: number;
}

export type Action = { type: "advance" } | { type: "choose"; choiceId: string } | { type: "restart" };

export const initialState = (story: Story): GameState => ({ nodeId: story.start, choices: [], step: 0 });

export function currentNode(story: Story, state: GameState): StoryNode {
  const node = story.nodes[state.nodeId];
  if (!node) throw new Error(`Unknown story node: ${state.nodeId}`);
  return node;
}

/** Pure, deterministic transition. Invalid actions return the same state. */
export function reduce(story: Story, state: GameState, action: Action): GameState {
  if (action.type === "restart") return initialState(story);
  const node = currentNode(story, state);
  if (action.type === "advance" && node.kind === "line") {
    return { ...state, nodeId: node.next, step: state.step + 1 };
  }
  if (action.type === "choose" && node.kind === "choice") {
    const choice = node.choices.find((c) => c.id === action.choiceId);
    if (!choice) return state;
    return { nodeId: choice.next, choices: [...state.choices, choice.id], step: state.step + 1 };
  }
  return state;
}

/** Returns structural problems in the story graph (empty when valid). */
export function validateStory(story: Story): string[] {
  const errors: string[] = [];
  const targets = (n: StoryNode): string[] =>
    n.kind === "line" ? [n.next] : n.kind === "choice" ? n.choices.map((c) => c.next) : [];
  if (!story.nodes[story.start]) errors.push(`missing start node ${story.start}`);
  for (const [id, n] of Object.entries(story.nodes)) {
    if (n.id !== id) errors.push(`node key ${id} != id ${n.id}`);
    for (const t of targets(n)) if (!story.nodes[t]) errors.push(`${id} -> missing ${t}`);
  }
  const seen = new Set<string>();
  const stack = [story.start];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id) || !story.nodes[id]) continue;
    seen.add(id);
    stack.push(...targets(story.nodes[id]));
  }
  for (const id of Object.keys(story.nodes)) if (!seen.has(id)) errors.push(`unreachable node ${id}`);
  return errors;
}
