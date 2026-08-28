export type Gender = 'erkek' | 'kadın';

export type ActivityLevel = 'sedanter' | 'hafif' | 'orta' | 'aktif' | 'cok_aktif';

export type DietGoal = 'kilo_ver' | 'kilo_koru' | 'kilo_al';

export interface UserProfile {
  age: number;
  gender: Gender;
  height: number;
  weight: number;
  activityLevel: ActivityLevel;
  goal: DietGoal;
  bmr: number;
  tdee: number;
  dailyCalorieTarget: number;
  dailyWaterTarget: number; // in ml
  targetWeight?: number; // in kg
  competitionNickname?: string;
  joinedCompetitions?: string[];
  earnedBadges?: string[];
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number; // in g
  carbs: number; // in g
  fat: number; // in g
  servingSize: string; // e.g. "1 porsiyon", "100g"
}

export interface MealLogItem extends FoodItem {
  quantity: number; // Multiplier of servingSize
  loggedAt: string; // ISO string or timestamp
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  meals: {
    breakfast: MealLogItem[];
    lunch: MealLogItem[];
    dinner: MealLogItem[];
    snack: MealLogItem[];
  };
  waterIntake: number; // in ml
  weight?: number; // in kg
}

export interface WeightHistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number; // in kg
}

export interface SleepLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  duration: number; // hours
  quality: 'iyi' | 'orta' | 'kotu';
}

export interface MedReminder {
  id: string;
  name: string;
  dosage: string; // e.g. "1 Tablet", "1 Ölçek"
  time: string; // HH:MM
  type: 'ilac' | 'vitamin';
  active: boolean;
  takenDates: Record<string, boolean>; // YYYY-MM-DD -> boolean
}

export interface StepLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  steps: number;
}

