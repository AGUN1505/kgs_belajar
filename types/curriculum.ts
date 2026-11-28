import type { QuestTestCase } from "./evaluator";

export type WorldSlug =
  | "html-village"
  | "css-workshop"
  | "layout-kingdom"
  | "responsive-city"
  | "creators-realm";

export type WorldAccentTone = "primary" | "secondary" | "purple" | "gold";

export interface WorldChapterPreview {
  order: number;
  title: string;
  topicTag: string;
  lessonSlug?: string;
  questSlug?: string;
}

export interface WorldOverview {
  slug: WorldSlug;
  order: number;
  name: string;
  subtitle: string;
  focusSummary: string;
  learningOutcome: string;
  topics: readonly string[];
  chapters: readonly WorldChapterPreview[];
  chapterCount: number;
  xpTotal: number;
  landingStatus: "available" | "coming_soon";
  prerequisiteWorldSlug?: WorldSlug | null;
  prerequisiteText: string;
  accentTone: WorldAccentTone;
  artworkSrc: string;
  artworkAlt: string;
  mapCoordinate: {
    x: number;
    y: number;
  };
}

export type LessonCharacterId = "aria" | "bima";

export interface DialogueLine {
  speaker: string;
  role: string;
  characterId: LessonCharacterId;
  text: string;
}

export interface LessonExplanationBlock {
  heading: string;
  paragraphs: readonly string[];
  codeInline?: readonly string[];
  tip?: string;
}

export interface LessonCodeExample {
  title: string;
  caption: string;
  htmlCode: string;
  cssCode?: string;
  previewHtml?: string;
  previewTheme?: "dark" | "light";
}

export interface LessonPracticeOption {
  id: string;
  label: string;
  isCode?: boolean;
  isCorrect: boolean;
  feedback: string;
}

export interface LessonQuickPractice {
  prompt: string;
  codeSnippet?: string;
  options: readonly LessonPracticeOption[];
  hint: string;
}

export interface StoryLesson {
  slug: string;
  questSlug: string;
  questTitle: string;
  worldSlug: WorldSlug;
  worldName: string;
  chapterOrder: number;
  title: string;
  estimatedMinutes: number;
  xpReward: number;
  storyIntro: {
    settingTag: string;
    title: string;
    narrative: string;
  };
  dialogue: readonly DialogueLine[];
  objectives: readonly string[];
  explanations: readonly LessonExplanationBlock[];
  codeExample: LessonCodeExample;
  quickPractice: LessonQuickPractice;
}

export interface QuestCriterionOverview {
  id: string;
  label: string;
  detail: string;
}

export interface QuestDefinition {
  slug: string;
  lessonSlug: string;
  worldSlug: WorldSlug;
  worldName: string;
  chapterOrder: number;
  title: string;
  summary: string;
  xpReward: number;
  estimatedMinutes: number;
  previewTheme: "dark" | "light";
  scenarioTag: string;
  brief: string;
  starterHtml: string;
  starterCss: string;
  criteria: readonly QuestCriterionOverview[];
  hints: readonly string[];
  testCases: readonly QuestTestCase[];
}
