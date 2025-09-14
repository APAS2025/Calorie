import { z } from "zod";

export const foodItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  calories: z.number(),
  servingSize: z.string(),
  imageUrl: z.string(),
  category: z.string().optional(),
});

export const exerciseTypeSchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.string(),
  caloriesPerMinute: z.number(), // For 170lb person
  stepsPerMinute: z.number().optional(), // Only for walking/running
  description: z.string(),
});

export const selectedFoodSchema = z.object({
  foodId: z.string(),
  eatTimeMinutes: z.number(),
});

export const calculationResultSchema = z.object({
  food: foodItemSchema,
  exerciseType: exerciseTypeSchema,
  eatTimeMinutes: z.number(),
  burnTimeMinutes: z.number(),
  burnTimeHours: z.number(),
  burnTimeRemainingMinutes: z.number(),
  steps: z.number().optional(), // Only for walking/running
  ratio: z.number(),
});

export type FoodItem = z.infer<typeof foodItemSchema>;
export type ExerciseType = z.infer<typeof exerciseTypeSchema>;
export type SelectedFood = z.infer<typeof selectedFoodSchema>;
export type CalculationResult = z.infer<typeof calculationResultSchema>;
