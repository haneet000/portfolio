/**
 * Shared mutable stage telemetry bridge for StageCanvas & CameraRig.
 * Stored outside React state so GSAP ScrollTrigger and R3F useFrame can read/write
 * at frame rate without triggering React component re-renders.
 */

export type StageId =
  | "hero"
  | "about"
  | "skills"
  | "experience"
  | "projects"
  | "contact";

export interface HoveredSkillInfo {
  name: string;
  category: string;
}

export interface StageState {
  scrollProgress: number;
  aboutProgress: number;
  skillsProgress: number;
  experienceProgress: number;
  experienceDetailProgress: number;
  deliveredProgress: number;
  deliveredDetailProgress: number;
  activeStage: StageId;
  activeStageIndex: number;
  holdIntensity: number;
  pointerX: number;
  pointerY: number;
  focusedSkillCategory: string | null;
  selectedSkillName: string | null;
  hoveredSkill: HoveredSkillInfo | null;
  selectedExperienceId: string;
  selectedDeliveredId: string;
  contactAcked: boolean;
}

export const stageState: StageState = {
  scrollProgress: 0,
  aboutProgress: 0,
  skillsProgress: 0,
  experienceProgress: 0,
  experienceDetailProgress: 0,
  deliveredProgress: 0,
  deliveredDetailProgress: 0,
  activeStage: "hero",
  activeStageIndex: 0,
  holdIntensity: 0,
  pointerX: 0,
  pointerY: 0,
  focusedSkillCategory: null,
  selectedSkillName: null,
  hoveredSkill: null,
  selectedExperienceId: "emiza",
  selectedDeliveredId: "quick-commerce",
  contactAcked: false,
};

export const STAGE_ORDER: StageId[] = [
  "hero",
  "about",
  "skills",
  "experience",
  "projects",
  "contact",
];

type SkillListener = (skill: HoveredSkillInfo | null) => void;
const skillListeners = new Set<SkillListener>();

export function subscribeHoveredSkill(listener: SkillListener): () => void {
  skillListeners.add(listener);
  return () => {
    skillListeners.delete(listener);
  };
}

export function publishHoveredSkill(skill: HoveredSkillInfo | null) {
  stageState.hoveredSkill = skill;
  skillListeners.forEach((fn) => fn(skill));
}

type CategoryListener = (categoryId: string | null) => void;
const categoryListeners = new Set<CategoryListener>();

export function subscribeSelectedCategory(listener: CategoryListener): () => void {
  categoryListeners.add(listener);
  return () => {
    categoryListeners.delete(listener);
  };
}

export function publishSelectedCategory(categoryId: string | null) {
  stageState.focusedSkillCategory = categoryId;
  categoryListeners.forEach((fn) => fn(categoryId));
}

type SelectedSkillListener = (skillName: string | null) => void;
const selectedSkillListeners = new Set<SelectedSkillListener>();

export function subscribeSelectedSkill(
  listener: SelectedSkillListener
): () => void {
  selectedSkillListeners.add(listener);
  return () => {
    selectedSkillListeners.delete(listener);
  };
}

export function publishSelectedSkill(skillName: string | null) {
  stageState.selectedSkillName = skillName;
  selectedSkillListeners.forEach((fn) => fn(skillName));
}

type SelectedExperienceListener = (experienceId: string) => void;
const selectedExperienceListeners = new Set<SelectedExperienceListener>();

export function subscribeSelectedExperience(
  listener: SelectedExperienceListener
): () => void {
  selectedExperienceListeners.add(listener);
  return () => {
    selectedExperienceListeners.delete(listener);
  };
}

export function publishSelectedExperience(experienceId: string) {
  stageState.selectedExperienceId = experienceId;
  selectedExperienceListeners.forEach((fn) => fn(experienceId));
}

type SelectedDeliveredListener = (outcomeId: string) => void;
const selectedDeliveredListeners = new Set<SelectedDeliveredListener>();

export function subscribeSelectedDelivered(
  listener: SelectedDeliveredListener
): () => void {
  selectedDeliveredListeners.add(listener);
  return () => {
    selectedDeliveredListeners.delete(listener);
  };
}

export function publishSelectedDelivered(outcomeId: string) {
  stageState.selectedDeliveredId = outcomeId;
  selectedDeliveredListeners.forEach((fn) => fn(outcomeId));
}
