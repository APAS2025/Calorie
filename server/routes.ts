import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all available foods
  app.get("/api/foods", async (req, res) => {
    try {
      const foods = await storage.getFoods();
      res.json(foods);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch foods" });
    }
  });

  // Get specific food by ID
  app.get("/api/foods/:id", async (req, res) => {
    try {
      const food = await storage.getFoodById(req.params.id);
      if (!food) {
        return res.status(404).json({ message: "Food not found" });
      }
      res.json(food);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch food" });
    }
  });

  // Get all available exercise types
  app.get("/api/exercise-types", async (req, res) => {
    try {
      const exerciseTypes = await storage.getExerciseTypes();
      res.json(exerciseTypes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exercise types" });
    }
  });

  // Get specific exercise type by ID
  app.get("/api/exercise-types/:id", async (req, res) => {
    try {
      const exerciseType = await storage.getExerciseTypeById(req.params.id);
      if (!exerciseType) {
        return res.status(404).json({ message: "Exercise type not found" });
      }
      res.json(exerciseType);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exercise type" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
