/** Calories, worked out with the formula of Mifflin and St Jeor (1990). Pure functions, without the page. */

export type Sex = "female" | "male";

export const LB = 0.45359237;
export const INCH = 2.54;

/** What a body uses in a day of rest. */
export const restingCalories = ({ sex, kg, cm, age }: { sex: Sex; kg: number; cm: number; age: number }) => 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);

/** The formula of Katch and McArdle, for people who know their body fat. */
export const restingFromLean = (kg: number, fat: number) => 370 + 21.6 * kg * (1 - fat / 100);

export const activities = [
  { id: "sitting", name: "Sitting", factor: 1.2, note: "Desk work and little exercise" },
  { id: "light", name: "Light", factor: 1.375, note: "Exercise on 1 to 3 days a week" },
  { id: "medium", name: "Medium", factor: 1.55, note: "Exercise on 3 to 5 days a week" },
  { id: "active", name: "Active", factor: 1.725, note: "Hard exercise on 6 or 7 days a week" },
  { id: "athlete", name: "Athlete", factor: 1.9, note: "Training twice a day, or heavy work and sport" },
] as const;

export type Activity = (typeof activities)[number]["id"];

/** Below this, the National Heart, Lung, and Blood Institute has no eating plan without a doctor. */
export const lowest = (sex: Sex) => (sex === "male" ? 1500 : 1200);

export const bmi = (kg: number, cm: number) => kg / (cm / 100) ** 2;

export const goals = [
  { id: "lose", name: "Lose about 1 lb a week", metric: "Lose about 0.5 kg a week", change: -500 },
  { id: "slow", name: "Lose about ½ lb a week", metric: "Lose about 0.25 kg a week", change: -250 },
  { id: "stay", name: "Stay as you are", metric: "Stay as you are", change: 0 },
  { id: "gain", name: "Gain about ½ lb a week", metric: "Gain about 0.25 kg a week", change: 250 },
] as const;

export type Macro = "carbs" | "protein" | "fat";
export type Split = Record<Macro, number>;

/** Calories in a gram, and the part of a day's calories that the National Academies advise for adults. */
export const macros: readonly { id: Macro; name: string; calories: number; range: readonly [number, number]; food: string }[] = [
  { id: "carbs", name: "Carbs", calories: 4, range: [45, 65], food: "Bread, rice, fruit, beans" },
  { id: "protein", name: "Protein", calories: 4, range: [10, 35], food: "Fish, eggs, chicken, tofu" },
  { id: "fat", name: "Fat", calories: 9, range: [20, 35], food: "Olive oil, nuts, avocado" },
];

export const splits = [
  { id: "balanced", name: "Balanced", split: { carbs: 50, protein: 20, fat: 30 } },
  { id: "protein", name: "More protein", split: { carbs: 40, protein: 30, fat: 30 } },
  { id: "endurance", name: "Endurance", split: { carbs: 60, protein: 15, fat: 25 } },
  { id: "low-carb", name: "Lower carb", split: { carbs: 30, protein: 30, fat: 40 } },
] as const;

export const gramsOf = (calories: number, percent: number, perGram: number) => (calories * percent) / 100 / perGram;

export const OUNCE = 29.5735;

export type Condition = "none" | "pregnant" | "nursing";

/**
 * Drinks for a day in fluid ounces: half an ounce for each pound, as many coaches say,
 * with more for sport, heat, a pregnancy or breastfeeding.
 */
export function drinksFor({ lb, minutes, hot, condition }: { lb: number; minutes: number; hot: boolean; condition: Condition }) {
  const parts = [
    { name: "For your weight", ounces: lb / 2 },
    { name: "For your exercise", ounces: (minutes / 60) * 24 },
    { name: "For a hot day", ounces: hot ? 16 : 0 },
    { name: condition === "pregnant" ? "For your pregnancy" : "For breastfeeding", ounces: condition === "pregnant" ? 8 : condition === "nursing" ? 32 : 0 },
  ];
  return { parts: parts.filter((part) => part.ounces > 0), ounces: parts.reduce((sum, part) => sum + part.ounces, 0) };
}
