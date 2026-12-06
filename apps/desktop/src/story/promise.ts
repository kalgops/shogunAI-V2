import type { ChoiceNode, EndingNode, LineNode, Story, StoryNode } from "./types";

type Line = Omit<LineNode, "kind">;

const line = (n: Line): LineNode => ({ kind: "line", ...n });

const nodes: StoryNode[] = [
  line({
    id: "open-1", speaker: "narrator", expression: "neutral", mood: "night", next: "open-2",
    text: "Past midnight. The shrine garden is empty except for a single row of paper lanterns, burning though no one has lit them in years. You came here without being able to say why.",
  }),
  line({
    id: "open-2", speaker: "mio", expression: "happy", mood: "night", next: "open-3",
    text: "You came. I wasn't sure you would. I'm Mio. You probably don't remember me.",
  }),
  line({
    id: "open-3", speaker: "you", expression: "neutral", mood: "night", next: "open-4",
    text: "I'm sorry. Do I know you?",
  }),
  line({
    id: "open-4", speaker: "mio", expression: "sad", mood: "night", next: "open-5",
    text: "Three autumns ago, on this exact night, you promised you'd meet me here once the lanterns were lit. You said you'd bring the other half of the charm.",
  }),
  line({
    id: "open-5", speaker: "narrator", expression: "sad", mood: "night", next: "open-6",
    text: "You search your memory and find nothing. No promise, no autumn, no girl. Yet a cracked wooden charm hangs from her sleeve, and your pocket feels strangely heavy.",
  }),
  line({
    id: "open-6", speaker: "mio", expression: "surprised", mood: "night", next: "decision",
    text: "There is a door behind the old shrine. Everything you've forgotten is behind it. Please, come with me. The lanterns won't last until dawn.",
  }),
  {
    kind: "choice", id: "decision", speaker: "narrator", expression: "neutral", mood: "night",
    text: "Mio holds out her hand. The door waits in the dark. What do you do?",
    choices: [
      { id: "trust", label: "Trust her and follow her through the door", next: "trust-1" },
      { id: "doubt", label: "Stay here and ask her to prove what happened", next: "doubt-1" },
    ],
  } satisfies ChoiceNode,

  line({
    id: "trust-1", speaker: "you", expression: "relaxed", mood: "warm", next: "trust-2",
    text: "Okay. I don't remember, but I'll come. Show me.",
  }),
  line({
    id: "trust-2", speaker: "narrator", expression: "relaxed", mood: "warm", next: "trust-3",
    text: "The door opens onto a small room. Hundreds of lanterns hang from the rafters, each with a name written on it. Every one is dark except a lantern at the center, which flickers.",
  }),
  line({
    id: "trust-3", speaker: "mio", expression: "happy", mood: "warm", next: "trust-4",
    text: "Each lantern is a promise someone made to the dead. People come, light one, and then forget, because remembering is too heavy. Yours is the one in the middle.",
  }),
  line({
    id: "trust-4", speaker: "narrator", expression: "surprised", mood: "warm", next: "trust-5",
    text: "The name on it is in your own handwriting. Beneath it, a line you wrote at ten years old: 'I will find you again.' You pull the other half of the charm from your pocket. You don't remember putting it there.",
  }),
  line({
    id: "trust-5", speaker: "mio", expression: "sad", mood: "warm", next: "trust-6",
    text: "I'm not the girl who waited three autumns. I'm what the promise became while you forgot it. Once it's kept, I don't get to stay.",
  }),
  line({
    id: "trust-6", speaker: "narrator", expression: "relaxed", mood: "warm", next: "trust-end",
    text: "You press the two halves of the charm together and they fit. The lantern flares gold, and then, one by one, every lantern in the room lights.",
  }),
  {
    kind: "ending", id: "trust-end", speaker: "mio", expression: "happy", mood: "warm",
    text: "Thank you for remembering me.",
    ending: {
      id: "kept-promise",
      title: "Ending 1: The Promise Kept",
      revelation: "The promise was real, and you made it as a child. Mio is the promise itself, kept alive by a memory you buried because it hurt.",
      outcome: "By trusting her you completed the charm and lit the lanterns. Mio fades into the warm light, finally at peace. You walk out into the dawn carrying the whole charm, and for the first time in years you remember her laugh.",
    },
  } satisfies EndingNode,

  line({
    id: "doubt-1", speaker: "you", expression: "neutral", mood: "cold", next: "doubt-2",
    text: "I'm not going through a door in the dark because a stranger asks me to. If I really promised something, tell me one thing only I would know.",
  }),
  line({
    id: "doubt-2", speaker: "narrator", expression: "surprised", mood: "cold", next: "doubt-3",
    text: "Mio's smile slips. For a long moment the only sound is the lanterns hissing in the cold wind. The hand she held out falls to her side.",
  }),
  line({
    id: "doubt-3", speaker: "mio", expression: "sad", mood: "cold", next: "doubt-4",
    text: "You always asked questions first. He did too. That's how I know you aren't him.",
  }),
  line({
    id: "doubt-4", speaker: "you", expression: "surprised", mood: "cold", next: "doubt-5",
    text: "Him? Who is 'he'?",
  }),
  line({
    id: "doubt-5", speaker: "mio", expression: "sad", mood: "cold", next: "doubt-6",
    text: "Your brother. Three autumns ago, he promised to meet me here and never came. You have his face and his voice. I wanted so badly for it to be you that I let myself believe it.",
  }),
  line({
    id: "doubt-6", speaker: "narrator", expression: "sad", mood: "cold", next: "doubt-7",
    text: "You have a brother? You've never had a brother. But the charm at her sleeve is stamped with your family's crest, and the heavy thing in your pocket is its missing half.",
  }),
  line({
    id: "doubt-7", speaker: "you", expression: "neutral", mood: "cold", next: "doubt-end",
    text: "I can't be who you're waiting for. But I'll keep this half until someone can tell me the truth.",
  }),
  {
    kind: "ending", id: "doubt-end", speaker: "mio", expression: "relaxed", mood: "cold",
    text: "Then at least I don't have to wait alone tonight.",
    ending: {
      id: "honest-truth",
      title: "Ending 2: The Truth Unspoken",
      revelation: "There was no promise between you. Mio mistook you for your missing brother, a brother your family never mentioned. The door was never meant for you.",
      outcome: "By asking for proof you broke the illusion, and Mio lets go of a wait that would never have ended. The door stays closed and the lanterns burn out one by one. You leave at dawn with half a charm and a question about the brother you never knew you had.",
    },
  } satisfies EndingNode,
];

export const story: Story = {
  title: "The Promise You Don't Remember",
  start: "open-1",
  nodes: Object.fromEntries(nodes.map((n) => [n.id, n])),
};
