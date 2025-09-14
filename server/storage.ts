import { type FoodItem, type ExerciseType } from "@shared/schema";

export interface IStorage {
  getFoods(): Promise<FoodItem[]>;
  getFoodById(id: string): Promise<FoodItem | undefined>;
  getExerciseTypes(): Promise<ExerciseType[]>;
  getExerciseTypeById(id: string): Promise<ExerciseType | undefined>;
}

export class MemStorage implements IStorage {
  private exerciseTypes: ExerciseType[] = [
    {
      id: "walking",
      name: "Walking",
      icon: "🚶",
      caloriesPerMinute: 4.0, // 170lb person, moderate pace
      stepsPerMinute: 110,
      description: "Moderate pace (3.5 mph)"
    },
    {
      id: "running",
      name: "Running",
      icon: "🏃",
      caloriesPerMinute: 12.0, // 170lb person, 6 mph
      stepsPerMinute: 160,
      description: "Moderate pace (6 mph)"
    },
    {
      id: "cycling",
      name: "Cycling",
      icon: "🚴",
      caloriesPerMinute: 8.0, // 170lb person, 12-14 mph
      description: "Moderate pace (12-14 mph)"
    },
    {
      id: "swimming",
      name: "Swimming",
      icon: "🏊",
      caloriesPerMinute: 10.0, // 170lb person, moderate pace
      description: "Moderate pace freestyle"
    },
    {
      id: "dancing",
      name: "Dancing",
      icon: "💃",
      caloriesPerMinute: 6.0, // 170lb person, moderate intensity
      description: "Moderate intensity"
    },
    {
      id: "strength_training",
      name: "Strength Training",
      icon: "🏋️",
      caloriesPerMinute: 5.0, // 170lb person, general weight lifting
      description: "General weight lifting"
    }
  ];

  private foods: FoodItem[] = [
    {
      id: "bigmac",
      name: "Big Mac",
      calories: 550,
      servingSize: "1 burger",
      imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "fast-food"
    },
    {
      id: "frappuccino",
      name: "Large Caramel Frappuccino",
      calories: 470,
      servingSize: "16 fl oz",
      imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "beverage"
    },
    {
      id: "burrito",
      name: "Chipotle Chicken Burrito",
      calories: 800,
      servingSize: "1 burrito",
      imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "fast-food"
    },
    {
      id: "bagel",
      name: "Everything Bagel with Cream Cheese",
      calories: 500,
      servingSize: "1 large bagel",
      imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "breakfast"
    },
    {
      id: "cheesecake",
      name: "Slice of Cheesecake",
      calories: 600,
      servingSize: "1 slice",
      imageUrl: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "dessert"
    },
    {
      id: "muffin",
      name: "Large Blueberry Muffin",
      calories: 520,
      servingSize: "1 muffin",
      imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "breakfast"
    },
    {
      id: "icecream_pint",
      name: "Pint of Ben & Jerry's",
      calories: 1000,
      servingSize: "1 pint",
      imageUrl: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "dessert"
    },
    {
      id: "popcorn",
      name: "Large Movie Theater Popcorn",
      calories: 900,
      servingSize: "1 large",
      imageUrl: "https://images.unsplash.com/photo-1585647347483-22b66260dfff?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "snack"
    }
  ];

  async getFoods(): Promise<FoodItem[]> {
    return [...this.foods];
  }

  async getFoodById(id: string): Promise<FoodItem | undefined> {
    return this.foods.find(food => food.id === id);
  }

  async getExerciseTypes(): Promise<ExerciseType[]> {
    return [...this.exerciseTypes];
  }

  async getExerciseTypeById(id: string): Promise<ExerciseType | undefined> {
    return this.exerciseTypes.find(exercise => exercise.id === id);
  }
}

export const storage = new MemStorage();
