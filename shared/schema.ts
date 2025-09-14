import { z } from "zod";

export const foodItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  calories: z.number(),
  servingSize: z.string(),
  imageUrl: z.string(),
  category: z.string().optional(),
});

export const selectedFoodSchema = z.object({
  foodId: z.string(),
  eatTimeMinutes: z.number(),
});

export const calculationResultSchema = z.object({
  food: foodItemSchema,
  eatTimeMinutes: z.number(),
  burnTimeMinutes: z.number(),
  burnTimeHours: z.number(),
  burnTimeRemainingMinutes: z.number(),
  steps: z.number(),
  ratio: z.number(),
});

export type FoodItem = z.infer<typeof foodItemSchema>;
export type SelectedFood = z.infer<typeof selectedFoodSchema>;
export type CalculationResult = z.infer<typeof calculationResultSchema>;
