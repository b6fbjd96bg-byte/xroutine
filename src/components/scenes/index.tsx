import type { ComponentType } from "react";
import { SceneFrame, type SceneProps } from "./kit";
import {
  AboutScene, AdhdScene, BlogScene, ClaudeScene, CoachScene, CompareScene, FaqScene, FeaturesScene, FitnessScene, HabitLoopScene,
  MorningScene, PricingScene, StackingScene, StudentsScene, TrophyScene,
} from "./marketing";
import { ContactScene, EarnScene, KeyScene, LostScene, PrivacyScene, RefundsScene, ShippingScene, SignInScene, SignUpScene, TermsScene } from "./utility";

const SCENES = {
  pricing: PricingScene,
  features: FeaturesScene,
  coach: CoachScene,
  claude: ClaudeScene,
  about: AboutScene,
  faq: FaqScene,
  blog: BlogScene,
  "habit-loop": HabitLoopScene,
  stacking: StackingScene,
  trophy: TrophyScene,
  compare: CompareScene,
  adhd: AdhdScene,
  morning: MorningScene,
  students: StudentsScene,
  fitness: FitnessScene,
  privacy: PrivacyScene,
  terms: TermsScene,
  refunds: RefundsScene,
  shipping: ShippingScene,
  contact: ContactScene,
  earn: EarnScene,
  signin: SignInScene,
  signup: SignUpScene,
  key: KeyScene,
  lost: LostScene,
} satisfies Record<string, ComponentType<SceneProps>>;

export type SceneName = keyof typeof SCENES;

const BY_PATH: Record<string, SceneName> = {
  "/pricing": "pricing",
  "/features": "features",
  "/ai-coach": "coach",
  "/claude": "claude",
  "/about": "about",
  "/faq": "faq",
  "/blog": "blog",
  "/blog/how-to-build-a-habit-that-sticks": "habit-loop",
  "/blog/habit-stacking-beginners-guide": "stacking",
  "/blog/best-habit-trackers-2026": "trophy",
  "/use-cases/adhd-routine-app": "adhd",
  "/use-cases/morning-routine-app": "morning",
  "/use-cases/habit-tracker-for-students": "students",
  "/use-cases/fitness-habit-tracker": "fitness",
  "/privacy": "privacy",
  "/terms": "terms",
  "/refunds": "refunds",
  "/shipping": "shipping",
  "/contact": "contact",
  "/earn": "earn",
};

export const sceneFor = (path: string): SceneName =>
  BY_PATH[path] ?? (path.startsWith("/compare/") ? "compare" : path.startsWith("/blog/") ? "blog" : "features");

const TONE: Partial<Record<SceneName, "paper" | "sky" | "mint">> = { about: "sky", morning: "sky", signup: "mint", lost: "sky", earn: "mint", shipping: "sky" };

/** The animated illustration for a page. label: extra text some scenes use (the other app's name on compare pages). */
export function Scene({ name, label, className }: { name: SceneName; label?: string; className?: string }) {
  const S: ComponentType<SceneProps> = SCENES[name];
  return (
    <SceneFrame className={className} tone={TONE[name] ?? "paper"}>
      {(on) => <S on={on} label={label} />}
    </SceneFrame>
  );
}
