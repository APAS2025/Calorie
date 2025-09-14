import { type FoodItem } from "@shared/schema";

export interface IStorage {
  getFoods(): Promise<FoodItem[]>;
  getFoodById(id: string): Promise<FoodItem | undefined>;
}

export class MemStorage implements IStorage {
  private foods: FoodItem[] = [
    {
      id: "cookie",
      name: "Chocolate Chip Cookie",
      calories: 150,
      servingSize: "1 cookie",
      imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "dessert"
    },
    {
      id: "chips",
      name: "Potato Chips",
      calories: 160,
      servingSize: "1 oz (28g)",
      imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "snack"
    },
    {
      id: "chocolate",
      name: "Milk Chocolate Bar",
      calories: 220,
      servingSize: "1.5 oz (43g)",
      imageUrl: "https://images.unsplash.com/photo-1511381939415-e44015466834?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "dessert"
    },
    {
      id: "soda",
      name: "Cola Soda",
      calories: 140,
      servingSize: "12 fl oz",
      imageUrl: "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "beverage"
    },
    {
      id: "icecream",
      name: "Vanilla Ice Cream",
      calories: 270,
      servingSize: "1 cup (132g)",
      imageUrl: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "dessert"
    },
    {
      id: "fries",
      name: "French Fries",
      calories: 365,
      servingSize: "medium (115g)",
      imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "fast-food"
    },
    {
      id: "donut",
      name: "Glazed Donut",
      calories: 260,
      servingSize: "1 donut",
      imageUrl: "https://images.unsplash.com/photo-1551024506-0bccd828d307?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "dessert"
    },
    {
      id: "pizza",
      name: "Pepperoni Pizza Slice",
      calories: 285,
      servingSize: "1 slice",
      imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      category: "fast-food"
    }
  ];

  async getFoods(): Promise<FoodItem[]> {
    return [...this.foods];
  }

  async getFoodById(id: string): Promise<FoodItem | undefined> {
    return this.foods.find(food => food.id === id);
  }
}

export const storage = new MemStorage();
