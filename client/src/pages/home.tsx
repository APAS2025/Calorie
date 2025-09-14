import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Clock, Share, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { FoodItem, SelectedFood, CalculationResult, ExerciseType } from "@shared/schema";
import { api } from "@/lib/api";

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedFoods, setSelectedFoods] = useState<FoodItem[]>([]);
  const [timeEstimates, setTimeEstimates] = useState<Record<string, number>>({});
  const [selectedExerciseType, setSelectedExerciseType] = useState<string>("walking");
  const [bodyWeight, setBodyWeight] = useState<number>(170); // Default to 170 lbs
  const [results, setResults] = useState<CalculationResult[]>([]);
  const [showProgress, setShowProgress] = useState(false);
  const { toast } = useToast();

  const { data: foods = [], isLoading } = useQuery<FoodItem[]>({
    queryKey: ["/api/foods"],
    queryFn: async () => api.get("/api/foods"),
  });

  const { data: exerciseTypes = [] } = useQuery<ExerciseType[]>({
    queryKey: ["/api/exercise-types"],
    queryFn: async () => api.get("/api/exercise-types"),
  });

  // Progress tracking queries
  const { data: recentSessions = [], refetch: refetchSessions } = useQuery({
    queryKey: ["/api/sessions"],
    queryFn: async () => api.get("/api/sessions"),
    enabled: showProgress,
  });

  const { data: sessionStats } = useQuery({
    queryKey: ["/api/sessions/stats"],
    queryFn: async () => api.get("/api/sessions/stats"),
    initialData: { totalSessions: 0, totalCaloriesCalculated: 0, averageRatio: 0 },
    enabled: showProgress,
  });

  // Helper functions for visual serving size guides
  const getPortionContext = (food: FoodItem) => {
    if (food.calories >= 900) return "💣 Bomb";
    if (food.calories >= 700) return "🔥 High";
    if (food.calories >= 500) return "⚡ Med";
    return "📊 Low";
  };

  const getEatingTimeEstimate = (food: FoodItem) => {
    // Estimate based on food type and calories
    if (food.category === "beverage") return 3;
    if (food.category === "dessert") return food.calories > 800 ? 8 : 5;
    if (food.category === "fast-food") return food.calories > 700 ? 6 : 4;
    return Math.max(2, Math.round(food.calories / 200));
  };

  const getServingSizeContext = (food: FoodItem) => {
    const contexts: Record<string, string> = {
      "bigmac": "Size of your palm",
      "frappuccino": "Large coffee cup",
      "burrito": "Size of a paperback book", 
      "bagel": "Size of a hockey puck",
      "cheesecake": "Size of a deck of cards",
      "muffin": "Size of a tennis ball",
      "icecream_pint": "Size of a softball",
      "popcorn": "Size of a mixing bowl"
    };
    return contexts[food.id] || "Standard serving";
  };

  const calculateResults = () => {
    const exerciseType = exerciseTypes.find(et => et.id === selectedExerciseType);
    if (!exerciseType) return;
    
    // Scale calories per minute based on body weight (base is 170 lbs)
    const weightFactor = bodyWeight / 170;
    const personalizedCaloriesPerMinute = exerciseType.caloriesPerMinute * weightFactor;
    
    // Safety check for invalid calculations
    if (personalizedCaloriesPerMinute <= 0) {
      toast({
        title: "Invalid body weight",
        description: "Please enter a valid body weight between 50-500 lbs.",
        variant: "destructive",
      });
      return;
    }
    
    const calculatedResults = selectedFoods.map(food => {
      const eatTime = timeEstimates[food.id] || 2;
      const burnTimeMinutes = Math.round(food.calories / personalizedCaloriesPerMinute);
      const burnTimeHours = Math.floor(burnTimeMinutes / 60);
      const burnTimeRemainingMinutes = burnTimeMinutes % 60;
      const steps = exerciseType.stepsPerMinute ? Math.round(burnTimeMinutes * exerciseType.stepsPerMinute) : undefined;
      const ratio = Math.round(burnTimeMinutes / eatTime);

      return {
        food,
        exerciseType,
        eatTimeMinutes: eatTime,
        burnTimeMinutes,
        burnTimeHours,
        burnTimeRemainingMinutes,
        steps,
        ratio,
      };
    });

    setResults(calculatedResults);
    setCurrentStep(3);
  };

  const handleFoodSelect = (food: FoodItem) => {
    if (selectedFoods.length < 3 && !selectedFoods.find(f => f.id === food.id)) {
      setSelectedFoods([...selectedFoods, food]);
      setTimeEstimates(prev => ({ ...prev, [food.id]: getEatingTimeEstimate(food) }));
    }
  };

  const removeFoodSelection = (foodId: string) => {
    setSelectedFoods(selectedFoods.filter(food => food.id !== foodId));
    setTimeEstimates(prev => {
      const newEstimates = { ...prev };
      delete newEstimates[foodId];
      return newEstimates;
    });
  };

  const updateTimeEstimate = (foodId: string, time: number) => {
    setTimeEstimates(prev => ({ ...prev, [foodId]: time }));
  };

  const resetApp = () => {
    setCurrentStep(1);
    setSelectedFoods([]);
    setTimeEstimates({});
    setResults([]);
  };

  const saveSession = async () => {
    try {
      const totalEatTime = results.reduce((sum, result) => sum + result.eatTimeMinutes, 0);
      const totalBurnTime = results.reduce((sum, result) => sum + result.burnTimeMinutes, 0);
      const totalCalories = results.reduce((sum, result) => sum + result.food.calories, 0);
      const averageRatio = totalBurnTime / totalEatTime;

      const sessionData = {
        bodyWeight,
        exerciseType: selectedExerciseType,
        totalEatTime,
        totalBurnTime,
        totalCalories,
        averageRatio: averageRatio.toString(), // Convert to string for decimal field
      };

      const foodsData = results.map(result => ({
        foodId: result.food.id,
        foodName: result.food.name,
        calories: result.food.calories,
        eatTimeMinutes: result.eatTimeMinutes,
        burnTimeMinutes: result.burnTimeMinutes,
        ratio: result.ratio.toString(), // Convert to string for decimal field
      }));

      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session: sessionData,
          foods: foodsData,
        }),
      });

      if (response.ok) {
        toast({
          title: "Session saved!",
          description: "Your calculation has been saved to track your progress over time",
        });
        // Refetch sessions to update progress view
        refetchSessions();
      } else {
        throw new Error('Failed to save session');
      }
    } catch (error) {
      console.error('Error saving session:', error);
      toast({
        title: "Save failed",
        description: "Unable to save your session. Please try again.",
        variant: "destructive",
      });
    }
  };

  const shareResults = async () => {
    const totalEatTime = results.reduce((sum, result) => sum + result.eatTimeMinutes, 0);
    const totalBurnTime = results.reduce((sum, result) => sum + result.burnTimeMinutes, 0);
    const ratio = Math.round(totalBurnTime / totalEatTime);
    const exerciseName = results[0]?.exerciseType.name.toLowerCase() || 'walking';
    
    const shareText = `I just learned it takes ${totalEatTime} minutes to eat what requires ${totalBurnTime} minutes of ${exerciseName} to burn off - that's ${ratio}x longer! 🤯 Check out this eye-opening calorie reality check.`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Calorie Reality Check Results',
          text: shareText,
          url: window.location.href
        });
      } catch (error) {
        // User cancelled sharing
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText + ' ' + window.location.href);
        toast({
          title: "Results copied to clipboard!",
          description: "Share this eye-opening reality check with others.",
        });
      } catch (error) {
        toast({
          title: "Unable to copy",
          description: "Please copy the URL manually to share.",
          variant: "destructive",
        });
      }
    }
  };

  const progressPercentage = (currentStep / 3) * 100;


  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Clock className="text-primary-foreground" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Calorie Reality Check</h1>
                <p className="text-sm text-muted-foreground">Eat In Minutes, Burn In Hours</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Step {currentStep} of 3</div>
              <div className="w-32 h-2 bg-secondary rounded-full mt-1">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">Eat In Minutes</span><br />
              <span className="text-accent">Burn In Hours</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Discover the shocking reality of calorie consumption vs. burning through this eye-opening exercise.
            </p>
            <Card className="max-w-2xl mx-auto">
              <CardContent className="pt-6">
                <h3 className="text-lg font-semibold mb-4">What You'll Learn:</h3>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <span className="text-primary">🍽️</span>
                    <span>Time to consume calories</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-accent">🚶</span>
                    <span>Time to burn calories</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-destructive">📈</span>
                    <span>The dramatic imbalance</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Step 1: Food Selection */}
      {currentStep === 1 && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-4">Step 1: Choose Your Foods</h3>
                <p className="text-muted-foreground text-lg">Select 3 of your favorite calorie-rich, hyper-palatable foods</p>
              </div>

              {/* Food Database Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                {foods.map((food: FoodItem) => (
                  <Card 
                    key={food.id}
                    className={`food-item cursor-pointer hover:border-primary hover:shadow-lg transition-all duration-200 ${
                      selectedFoods.find(f => f.id === food.id) ? 'opacity-60 pointer-events-none' : ''
                    }`}
                    onClick={() => handleFoodSelect(food)}
                    data-testid={`food-item-${food.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="relative">
                        <img 
                          src={food.imageUrl} 
                          alt={food.name} 
                          className="w-full h-32 object-cover rounded-md mb-3" 
                        />
                        {/* Serving Size Visual Indicator */}
                        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                          {food.servingSize}
                        </div>
                        {/* Calorie Density Indicator */}
                        <div className={`absolute bottom-2 left-2 text-white text-xs px-2 py-1 rounded ${
                          food.calories >= 900 ? 'bg-red-600/90' :
                          food.calories >= 700 ? 'bg-orange-500/90' : 
                          food.calories >= 500 ? 'bg-yellow-500/90' : 'bg-green-500/90'
                        }`}>
                          {food.calories} cal
                        </div>
                      </div>
                      <h4 className="font-semibold text-sm">{food.name}</h4>
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                        <span>{getPortionContext(food)}</span>
                        <span className="bg-primary/10 px-2 py-1 rounded">
                          ~{getEatingTimeEstimate(food)} min
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <span>📏</span>
                          <span>{getServingSizeContext(food)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Selected Foods Display */}
              <Card>
                <CardContent className="p-6">
                  <h4 className="text-lg font-semibold mb-4">
                    Your Selected Foods <span className="text-sm text-muted-foreground">({selectedFoods.length}/3)</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[100px]">
                    {selectedFoods.length === 0 ? (
                      <div className="flex items-center justify-center text-muted-foreground text-sm border-2 border-dashed border-border rounded-lg p-4 col-span-full">
                        Click foods above to select
                      </div>
                    ) : (
                      selectedFoods.map((food) => (
                        <Card key={food.id} className="border border-border">
                          <CardContent className="p-4">
                            <img src={food.imageUrl} alt={food.name} className="w-full h-24 object-cover rounded-md mb-2" />
                            <h5 className="font-semibold text-sm">{food.name}</h5>
                            <p className="text-xs text-muted-foreground">{food.calories} calories</p>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="mt-2 text-destructive text-xs p-0 h-auto"
                              onClick={() => removeFoodSelection(food.id)}
                              data-testid={`remove-food-${food.id}`}
                            >
                              ✕ Remove
                            </Button>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                  <Button 
                    className="w-full mt-6" 
                    disabled={selectedFoods.length !== 3}
                    onClick={() => setCurrentStep(2)}
                    data-testid="continue-btn"
                  >
                    Continue to Time Estimates
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}

      {/* Step 2: Time Estimates & Exercise Selection */}
      {currentStep === 2 && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-4">Step 2: Set Your Parameters</h3>
                <p className="text-muted-foreground text-lg">Choose your exercise type and estimate eating times</p>
              </div>

              {/* Body Weight & Exercise Type Selection */}
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {/* Body Weight Input */}
                <Card>
                  <CardContent className="p-6">
                    <h4 className="text-lg font-semibold mb-4">Your Body Weight</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Weight (lbs):</label>
                        <Input
                          type="number"
                          min="50"
                          max="500"
                          value={bodyWeight}
                          onChange={(e) => {
                            const w = Number(e.target.value);
                            const clamped = Math.min(500, Math.max(50, isNaN(w) ? 170 : w));
                            setBodyWeight(clamped);
                          }}
                          className="w-full"
                          data-testid="body-weight-input"
                        />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <p>💡 Heavier people burn more calories per minute of exercise</p>
                        <p>• 130 lbs: burns ~25% fewer calories</p>
                        <p>• 170 lbs: baseline (reference point)</p>
                        <p>• 200 lbs: burns ~18% more calories</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Exercise Type Selection */}
                <Card>
                  <CardContent className="p-6">
                    <h4 className="text-lg font-semibold mb-4">Choose Your Exercise Type</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {exerciseTypes.map((exercise) => (
                        <Card 
                          key={exercise.id}
                          className={`cursor-pointer hover:border-primary transition-all duration-200 ${
                            selectedExerciseType === exercise.id ? 'border-primary bg-primary/5' : ''
                          }`}
                          onClick={() => setSelectedExerciseType(exercise.id)}
                          data-testid={`exercise-type-${exercise.id}`}
                        >
                          <CardContent className="p-3 text-center">
                            <div className="text-xl mb-1">{exercise.icon}</div>
                            <h5 className="font-semibold text-xs">{exercise.name}</h5>
                            <p className="text-xs text-muted-foreground mt-1">{exercise.description}</p>
                            <p className="text-xs text-primary mt-1">{exercise.caloriesPerMinute} cal/min*</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-3">*Rates shown for 170 lb person. Your rates will be adjusted for your weight.</p>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                {selectedFoods.map((food) => (
                  <Card key={food.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-4">
                        <img src={food.imageUrl} alt={food.name} className="w-16 h-16 object-cover rounded-lg" />
                        <div className="flex-1">
                          <h4 className="font-semibold">{food.name}</h4>
                          <p className="text-sm text-muted-foreground">{food.calories} calories per serving</p>
                        </div>
                        <div className="text-right">
                          <label className="block text-sm font-medium mb-2">Time to eat (minutes):</label>
                          <Input
                            type="number"
                            min="0.5"
                            max="30"
                            step="0.5"
                            value={timeEstimates[food.id] || 2}
                            onChange={(e) => updateTimeEstimate(food.id, parseFloat(e.target.value))}
                            className="w-20 text-center"
                            data-testid={`time-input-${food.id}`}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Button 
                className="w-full mt-8" 
                onClick={calculateResults}
                data-testid="calculate-btn"
              >
                Calculate Burn Time
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Step 3: Results Dashboard */}
      {currentStep === 3 && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-4">The Shocking Reality</h3>
                <p className="text-muted-foreground text-lg">Here's how long it takes to burn off what you just ate</p>
              </div>

              {/* Comparison Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {results.map((result) => (
                  <Card key={result.food.id} className="comparison-card shadow-lg">
                    <CardContent className="p-6">
                      <div className="text-center mb-4">
                        <img 
                          src={result.food.imageUrl} 
                          alt={result.food.name} 
                          className="w-20 h-20 object-cover rounded-lg mx-auto mb-3" 
                        />
                        <h4 className="font-semibold">{result.food.name}</h4>
                        <p className="text-sm text-muted-foreground">{result.food.calories} calories</p>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="bg-primary/10 rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold text-primary">{result.eatTimeMinutes} min</div>
                          <div className="text-xs text-muted-foreground">to eat</div>
                        </div>
                        
                        <div className="text-center text-muted-foreground">
                          <span className="text-destructive">↓</span>
                        </div>
                        
                        <div className="exercise-gradient text-white rounded-lg p-4 text-center">
                          <div className="text-2xl font-bold">
                            {result.burnTimeHours > 0 ? `${result.burnTimeHours}h ` : ''}
                            {result.burnTimeRemainingMinutes}m
                          </div>
                          <div className="text-xs opacity-90">to burn {result.exerciseType.name.toLowerCase()}</div>
                          {result.steps && (
                            <div className="text-xs opacity-75 mt-1">{result.steps.toLocaleString()} steps</div>
                          )}
                        </div>
                        
                        <div className="text-center">
                          <span className="inline-block bg-destructive text-destructive-foreground text-xs px-2 py-1 rounded-full font-semibold">
                            {result.ratio}x longer to burn
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-primary mb-2" data-testid="total-eat-time">
                      {results.reduce((sum, result) => sum + result.eatTimeMinutes, 0).toFixed(1)}
                    </div>
                    <div className="text-muted-foreground">Minutes to Eat</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-accent mb-2" data-testid="total-burn-time">
                      {results.reduce((sum, result) => sum + result.burnTimeMinutes, 0)}
                    </div>
                    <div className="text-muted-foreground">Minutes to Burn</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-destructive mb-2" data-testid="time-ratio">
                      {Math.round(
                        results.reduce((sum, result) => sum + result.burnTimeMinutes, 0) /
                        results.reduce((sum, result) => sum + result.eatTimeMinutes, 0)
                      )}x
                    </div>
                    <div className="text-muted-foreground">Times Longer to Burn</div>
                  </CardContent>
                </Card>
              </div>

              {/* Educational Message */}
              <Card className="bg-gradient-to-r from-destructive/10 to-primary/10 border-destructive/20">
                <CardContent className="p-8">
                  <div className="flex items-start space-x-4">
                    <div className="bg-destructive text-destructive-foreground rounded-full p-2 mt-1">
                      <AlertCircle size={20} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-3">The Imbalance is Real</h4>
                      <p className="text-muted-foreground mb-4">
                        These hyper-palatable foods are designed to be consumed quickly but require hours of exercise to burn off. 
                        Even worse, they're low in satiation, meaning you'll likely crave more shortly after eating them.
                      </p>
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <Card>
                          <CardContent className="p-4">
                            <h5 className="font-semibold mb-2 text-destructive">Why This Happens:</h5>
                            <ul className="space-y-1 text-muted-foreground">
                              <li>• High calorie density</li>
                              <li>• Low fiber and protein</li>
                              <li>• Engineered for rapid consumption</li>
                              <li>• Trigger dopamine responses</li>
                            </ul>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="p-4">
                            <h5 className="font-semibold mb-2 text-accent">Better Alternatives:</h5>
                            <ul className="space-y-1 text-muted-foreground">
                              <li>• Whole foods with fiber</li>
                              <li>• Protein-rich options</li>
                              <li>• Mindful eating practices</li>
                              <li>• Smaller portion sizes</li>
                            </ul>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="text-center mt-8 space-x-4">
                <Button variant="secondary" onClick={resetApp} data-testid="restart-btn">
                  <RotateCcw className="mr-2" size={16} />
                  Try Again
                </Button>
                <Button variant="outline" onClick={saveSession} data-testid="save-btn">
                  💾 Save Progress
                </Button>
                <Button variant="ghost" onClick={() => setShowProgress(!showProgress)} data-testid="view-progress-btn">
                  📊 View Progress
                </Button>
                <Button onClick={shareResults} data-testid="share-btn">
                  <Share className="mr-2" size={16} />
                  Share Results
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Progress Tracking Section */}
      {showProgress && (
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-4">Your Progress</h3>
                <p className="text-muted-foreground text-lg">Track your eat vs burn calculations over time</p>
              </div>

              {/* Progress Stats */}
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-primary">{sessionStats.totalSessions}</div>
                    <div className="text-sm text-muted-foreground">Total Sessions</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-primary">{sessionStats.totalCaloriesCalculated.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">Calories Calculated</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-primary">{Math.round(sessionStats.averageRatio)}x</div>
                    <div className="text-sm text-muted-foreground">Avg Burn:Eat Ratio</div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Sessions */}
              <Card>
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold mb-4">Recent Sessions</h4>
                  {recentSessions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No saved sessions yet. Complete a calculation and save it to start tracking your progress!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentSessions.map((session: any) => (
                        <Card key={session.id} className="border border-border">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-semibold">Session #{session.id}</span>
                                  <span className="text-xs bg-primary/10 px-2 py-1 rounded">
                                    {session.exerciseType}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {session.bodyWeight} lbs
                                  </span>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {new Date(session.createdAt).toLocaleDateString()} • 
                                  {session.totalCalories} calories • 
                                  {session.totalEatTime} min to eat • 
                                  {Math.floor(session.totalBurnTime / 60)}h {session.totalBurnTime % 60}m to burn
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-primary">
                                  {Math.round(session.averageRatio)}x
                                </div>
                                <div className="text-xs text-muted-foreground">ratio</div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}

      {/* Walking Calculator Reference */}
      <section className="py-12 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-8">Walking Calculator Reference</h3>
            <Card>
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-4">Calories Burned Walking (per minute)</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>150 lb person:</span>
                        <span className="font-semibold">3.5 cal/min</span>
                      </div>
                      <div className="flex justify-between">
                        <span>180 lb person:</span>
                        <span className="font-semibold">4.2 cal/min</span>
                      </div>
                      <div className="flex justify-between">
                        <span>200 lb person:</span>
                        <span className="font-semibold">4.7 cal/min</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-4">Steps per Minute</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Moderate pace:</span>
                        <span className="font-semibold">100-120 steps/min</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Brisk pace:</span>
                        <span className="font-semibold">120-140 steps/min</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Average stride:</span>
                        <span className="font-semibold">2.5 feet</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-accent/10 rounded-lg">
                  <p className="text-sm text-accent font-semibold mb-2">Note for this exercise:</p>
                  <p className="text-sm text-muted-foreground">
                    We're using an average of 4 calories burned per minute of walking for a 170lb person at a moderate pace. 
                    Actual calories burned vary by weight, pace, and individual metabolism.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground text-sm">
            This exercise is for educational purposes to demonstrate the calorie imbalance between consumption and burning.
            <br />
            Always consult healthcare professionals for personalized nutrition and fitness advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
