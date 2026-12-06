export type Expression = "neutral" | "happy" | "sad" | "surprised" | "relaxed";
export type Mood = "night" | "warm" | "cold";
export type Speaker = "narrator" | "mio" | "you";

export interface Choice {
  id: string;
  label: string;
  next: string;
}

export interface Ending {
  id: string;
  title: string;
  revelation: string;
  outcome: string;
}

interface BaseNode {
  id: string;
  speaker: Speaker;
  text: string;
  expression: Expression;
  mood: Mood;
}

export interface LineNode extends BaseNode {
  kind: "line";
  next: string;
}

export interface ChoiceNode extends BaseNode {
  kind: "choice";
  choices: [Choice, Choice];
}

export interface EndingNode extends BaseNode {
  kind: "ending";
  ending: Ending;
}

export type StoryNode = LineNode | ChoiceNode | EndingNode;

export interface Story {
  title: string;
  start: string;
  nodes: Record<string, StoryNode>;
}
