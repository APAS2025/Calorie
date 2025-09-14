import type { Express } from "express";
import { createServer, type Server } from "http";
import { IStorage } from "./storage";
import { insertCalculationSessionSchema, insertSessionFoodSchema } from "@shared/schema";

// Create derived schemas that omit server-generated fields
const clientSessionSchema = insertCalculationSessionSchema.omit({ 
  id: true, 
  createdAt: true, 
  sessionDate: true 
});
const clientFoodSchema = insertSessionFoodSchema.omit({ 
  id: true, 
  sessionId: true 
});

export async function registerRoutes(app: Express, storage: IStorage): Promise<Server> {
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

  // Progress Tracking Routes

  // Save a calculation session with results
  app.post("/api/sessions", async (req, res) => {
    try {
      const { session, foods } = req.body;
      
      // Validate session data using client schemas (omitting server-generated fields)
      const validatedSession = clientSessionSchema.parse(session);
      const validatedFoods = foods.map((food: any) => clientFoodSchema.parse(food));
      
      const savedSession = await storage.saveCalculationSession(validatedSession, validatedFoods);
      res.json(savedSession);
    } catch (error) {
      console.error("Error saving session:", error);
      // Return 400 for validation errors, 500 for server errors
      if (error instanceof Error && error.message.includes('ZodError')) {
        res.status(400).json({ message: "Invalid request data", error: error.message });
      } else {
        res.status(500).json({ message: "Failed to save calculation session" });
      }
    }
  });

  // Get recent calculation sessions
  app.get("/api/sessions", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const sessions = await storage.getRecentSessions(limit);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  // Get a specific session with its foods
  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.id);
      const session = await storage.getSessionById(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Error fetching session:", error);
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  // Get progress statistics
  app.get("/api/sessions/stats", async (req, res) => {
    try {
      const stats = await storage.getSessionStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
