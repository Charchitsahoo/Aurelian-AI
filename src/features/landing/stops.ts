import { History, Layers, Star, Zap } from "lucide-react";

import type { PhotoInfo } from "./commons";

export type Stop = {
  icon: typeof Zap;
  place: string;
  title: string;
  text: string;
  points: string[];
  photo?: PhotoInfo;
};

/** The places the guide walks to, in order. Each one shows off one feature. */
export const stops: Stop[] = [
  {
    icon: Zap,
    place: "Castle Rock",
    title: "Answers that arrive as you read",
    text: "Replies stream in as they are written.",
    points: ["Live, word by word", "Lists and tables laid out", "Code in tidy blocks"],
    photo: {
      file: "Castle Rock Edinburgh.jpg",
      alt: "Edinburgh Castle on its rock, seen from Princes Street Gardens",
      author: "Scglossop1",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  },
  {
    icon: History,
    place: "Calton Hill",
    title: "Every chat, where you left it",
    text: "Your conversations are saved for you.",
    points: ["Private to your account", "Reopen any time", "Delete when you like"],
    photo: {
      file: "View Of Edinburgh From Calton Hill Scotland United Kingdom (104800359).jpeg",
      alt: "Edinburgh at dusk from Calton Hill, with the Dugald Stewart Monument",
      author: "Giuseppe Milo",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    },
  },
  {
    icon: Layers,
    place: "Victoria Street",
    title: "Pick a model, with a backup ready",
    text: "Choose who answers you.",
    points: ["Gemini models", "OpenRouter free models", "If one is busy, the next answers"],
    photo: {
      file: "Victoria Street in Edinburgh, Scotland, United Kingdom - 50436347402.jpg",
      alt: "The curved, colourful shopfronts of Victoria Street",
      author: "Ralf Steinberger",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    },
  },
  {
    icon: Star,
    place: "Scott Monument",
    title: "Keep your best answers close",
    text: "Star a chat and find it in one tap.",
    points: ["A Favorite tab for starred chats", "Light and dark themes", "Works on your phone"],
  },
];
