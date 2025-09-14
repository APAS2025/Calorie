import { z } from "zod";
import { pgTable, varchar, integer, timestamp, decimal, text, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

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

// Database Tables for Progress Tracking
export const calculationSessions = pgTable('calculation_sessions', {
  id: serial('id').primaryKey(),
  sessionDate: timestamp('session_date').defaultNow().notNull(),
  bodyWeight: integer('body_weight').notNull(), // User's weight in lbs
  exerciseType: varchar('exercise_type', { length: 50 }).notNull(), // e.g., 'walking', 'running'
  totalEatTime: integer('total_eat_time').notNull(), // Total minutes to eat all foods
  totalBurnTime: integer('total_burn_time').notNull(), // Total minutes to burn all calories
  totalCalories: integer('total_calories').notNull(), // Total calories from all foods
  averageRatio: decimal('average_ratio', { precision: 5, scale: 2 }).notNull(), // Avg burn-to-eat ratio
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const sessionFoods = pgTable('session_foods', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id').references(() => calculationSessions.id).notNull(),
  foodId: varchar('food_id', { length: 100 }).notNull(), // Reference to food item
  foodName: varchar('food_name', { length: 200 }).notNull(),
  calories: integer('calories').notNull(),
  eatTimeMinutes: integer('eat_time_minutes').notNull(),
  burnTimeMinutes: integer('burn_time_minutes').notNull(),
  ratio: decimal('ratio', { precision: 5, scale: 2 }).notNull(), // Individual food burn-to-eat ratio
});

// Relations
export const calculationSessionsRelations = relations(calculationSessions, ({ many }) => ({
  foods: many(sessionFoods),
}));

export const sessionFoodsRelations = relations(sessionFoods, ({ one }) => ({
  session: one(calculationSessions, {
    fields: [sessionFoods.sessionId],
    references: [calculationSessions.id],
  }),
}));

// Zod Schemas for Database Operations
export const insertCalculationSessionSchema = createInsertSchema(calculationSessions);
export const selectCalculationSessionSchema = createSelectSchema(calculationSessions);
export const insertSessionFoodSchema = createInsertSchema(sessionFoods);
export const selectSessionFoodSchema = createSelectSchema(sessionFoods);

// Types for Database Models
export type CalculationSession = typeof calculationSessions.$inferSelect;
export type InsertCalculationSession = typeof calculationSessions.$inferInsert;
export type SessionFood = typeof sessionFoods.$inferSelect;
export type InsertSessionFood = typeof sessionFoods.$inferInsert;
