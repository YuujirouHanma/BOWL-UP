/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ProgramType = 'cutting' | 'bulking' | 'maintenance';

export interface UserProfile {
  weight: number; // in kg
  height: number; // in cm
  age: number; // in years
  gender: 'pria' | 'wanita';
  activityLevel: number; // multiplier: 1.2 (sedentary) to 1.9 (extreme active)
  program: ProgramType;
  mealsPerDay: number;
}

export interface CalorieResult {
  bmr: number;
  tdee: number;
  targetCalories: number;
  targetProtein: number; // grams
  targetCarbs: number; // grams
  targetFat: number; // grams
  // Portion sizing details for our craft bowl
  bowlPortionCalories: number; // tailored calories per single bowl
  bowlChickenGrams: number; // recommended chicken portion in grams
  bowlRiceGrams: number; // recommended carb portion in grams
  bowlSaladGrams: number; // recommended green fiber portion in grams
  dressingType: string; // recommended low-cal vs rich sauce
}

export interface MenuVarian {
  id: string;
  name: string;
  description: string;
  baseCalories: number;
  baseProtein: number; // grams
  baseCarbs: number; // grams
  baseFat: number; // grams
  price: number; // in IDR
  imageName: string; // fallback style info
  sustainabilityScore: number; // 1-100
  carbonSavedGrams: number; // carbon offset saved through smart logistics / localized sourcing
  packagingEfficiency: string; // e.g., "100% Biodegradable Cassava Bag"
}

export interface CustomPortionRecommendation {
  menuId: string;
  name: string;
  program: ProgramType;
  adjustedCalories: number;
  adjustedProtein: number;
  adjustedCarbs: number;
  adjustedFat: number;
  chickenGrams: number;
  riceGrams: number;
  saladGrams: number;
  dressingType: string;
  price: number;
}

export interface ProgressLog {
  id: string;
  date: string; // YYYY-MM-DD
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  bowlName: string;
  method: 'QR Scan' | 'Manual Log';
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  frequency: 'harian' | '3-kali-seminggu' | 'mingguan-full' | 'bulanan';
  program: ProgramType;
  pricePerBowl: number;
  totalBowls: number;
  totalPrice: number;
  deliveryDays: string[];
}
