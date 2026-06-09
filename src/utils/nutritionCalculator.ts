/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserProfile, CalorieResult } from '../types';

/**
 * Calculates high-accuracy BMR and TDEE using Mifflin-St Jeor Formula
 * and computes customized portion ratios for a single "BOWL UP!" meal.
 */
export function calculateStudentNutrition(profile: UserProfile): CalorieResult {
  const { weight, height, age, gender, activityLevel, program, mealsPerDay } = profile;

  // 1. Calculate Basal Metabolic Rate (BMR) - Mifflin-St Jeor
  let bmr = 0;
  if (gender === 'pria') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  // 2. Average Energy Expenditure (TDEE)
  const tdee = bmr * activityLevel;

  // 3. Target Calorie calculation depending on the physical program
  let targetCalories = tdee;
  if (program === 'cutting') {
    targetCalories = tdee - 500; // Safe daily calorie deficit
  } else if (program === 'bulking') {
    targetCalories = tdee + 400; // Clean muscle surplus
  } else {
    targetCalories = tdee; // Normal maintenance state
  }

  // Minimum safety boundaries: 1200 kcal for women, 1500 kcal for men
  const minSafety = gender === 'pria' ? 1500 : 1200;
  if (targetCalories < minSafety) {
    targetCalories = minSafety;
  }

  // 4. Macronutrient Ratios
  // Protein requirements: 2.0g per kg of body weight for active athletes doing gym program.
  let targetProtein = weight * 2.0; 
  // Ensure protein range is active
  if (targetProtein < 60) targetProtein = 60;
  if (targetProtein > 220) targetProtein = 220;

  // Fat requirement: ~22% of Total Caloric Requirement
  const fatCalories = targetCalories * 0.22;
  const targetFat = fatCalories / 9;

  // Carbohydrate requirement: Remaining calories
  const proteinCalories = targetProtein * 4;
  const remainingCalories = targetCalories - (proteinCalories + fatCalories);
  let targetCarbs = remainingCalories / 4;
  if (targetCarbs < 50) targetCarbs = 50; // Safety floor

  // 5. Apportioning for ONE individual Bowl (based on mealsPerDay - typically 2 or 3)
  const bowlPortionCalories = Math.round(targetCalories / mealsPerDay);
  const targetProteinPerMeal = targetProtein / mealsPerDay;
  const targetCarbsPerMeal = targetCarbs / mealsPerDay;
  
  // Convert target macronutrients to actual ingredient weights in grams
  // Cooked skinless chicken breast: approx 25g protein per 100g.
  // We model our specialty chicken recipe to provide 25% protein content.
  let bowlChickenGrams = Math.round((targetProteinPerMeal / 25) * 100);
  
  // Cooked brown/red rice (complex carb): approx 23g carbs per 100g.
  let bowlRiceGrams = Math.round((targetCarbsPerMeal / 23) * 100);

  // Green Salad Weight (fiber is crucial: high for cutting to boost volume, mid/low for bulking to avoid early satiety)
  let bowlSaladGrams = 80; // Baseline
  let dressingType = 'Citrus Sesame Dressing (Medium Cal)';

  if (program === 'cutting') {
    bowlSaladGrams = 120; // Extra fiber volume for fullness
    dressingType = 'Spiced Lime Vinaigrette (Low Cal - 15 Kcal)';
    // Cap rice for calorie deficit cut
    bowlRiceGrams = Math.round(bowlRiceGrams * 0.8);
    // Maintain or boost pure chicken protein
    bowlChickenGrams = Math.round(bowlChickenGrams * 1.05);
  } else if (program === 'bulking') {
    bowlSaladGrams = 60; // Less fiber volume to avoid getting full too early
    dressingType = 'Creamy Honey Peanut Sauce (Rich - 120 Kcal)';
    // Additional high calorie complex carb load
    bowlRiceGrams = Math.round(bowlRiceGrams * 1.25);
    // Increase protein target
    bowlChickenGrams = Math.round(bowlChickenGrams * 1.2);
  } else {
    bowlSaladGrams = 90;
    dressingType = 'Lemon Herb Garlic Olive Oil (Healthy Fat - 60 Kcal)';
  }

  // Absolute limits safeguards for kitchen portion boundaries
  if (bowlChickenGrams < 80) bowlChickenGrams = 80;
  if (bowlChickenGrams > 250) bowlChickenGrams = 250;
  if (bowlRiceGrams < 50) bowlRiceGrams = 50;
  if (bowlRiceGrams > 300) bowlRiceGrams = 300;

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    targetCalories: Math.round(targetCalories),
    targetProtein: Math.round(targetProtein),
    targetCarbs: Math.round(targetCarbs),
    targetFat: Math.round(targetFat),
    bowlPortionCalories,
    bowlChickenGrams,
    bowlRiceGrams,
    bowlSaladGrams,
    dressingType
  };
}

/**
 * Standard fixed menu items representing the daily recipe pool.
 */
export const LIST_VARIASI_CHICKEN: MenuVarian[] = [
  {
    id: 'lemon-garlic',
    name: 'Lemon Garlic BOWL UP!',
    description: 'Dada ayam bakar bumbu lemon segar, gurihnya bawang putih panggang, disajikan dengan quinoa/nasi merah gurih dan brokoli kukus.',
    baseCalories: 450,
    baseProtein: 35,
    baseCarbs: 45,
    baseFat: 10,
    price: 28000,
    imageName: 'lemon_garlic_chicken',
    sustainabilityScore: 92,
    carbonSavedGrams: 340,
    packagingEfficiency: 'Cassava Starch Bowl'
  },
  {
    id: 'sambal-matah',
    name: 'Sambal Matah Fit Chicken Bowl',
    description: 'Olahan ayam suwir rempah rendah minyak dipadukan dengan kesegaran cabai rawit merah, serai, daun jeruk purut khas Bali, berporsi pas.',
    baseCalories: 480,
    baseProtein: 34,
    baseCarbs: 50,
    baseFat: 12,
    price: 26000,
    imageName: 'sambal_matah_chicken',
    sustainabilityScore: 95,
    carbonSavedGrams: 420,
    packagingEfficiency: 'Bagasse Eco Cup & Cardboard Lid'
  },
  {
    id: 'honey-mustard',
    name: 'Honey Mustard Glaze Chicken Bowl',
    description: 'Paha ayam fillet panggang tanpa kulit dilumuri glaze madu murni dan mustard pilihan, ditemani sayuran wortel, jagung, buncis manis.',
    baseCalories: 510,
    baseProtein: 32,
    baseCarbs: 58,
    baseFat: 14,
    price: 29000,
    imageName: 'honey_mustard_chicken',
    sustainabilityScore: 89,
    carbonSavedGrams: 310,
    packagingEfficiency: 'Bamboo Fiber Compostable Box'
  },
  {
    id: 'creamy-spinach',
    name: 'Creamy Spinach Protein Bowl',
    description: 'Daging ayam panggang lembut bermandikan saus bayam creamy rendah lemak (nut milk-based), kaya zat besi dan mineral penting.',
    baseCalories: 530,
    baseProtein: 36,
    baseCarbs: 42,
    baseFat: 16,
    price: 32000,
    imageName: 'creamy_spinach_chicken',
    sustainabilityScore: 90,
    carbonSavedGrams: 380,
    packagingEfficiency: 'Cassava Starch Bowl'
  },
  {
    id: 'spicy-gochujang',
    name: 'Spicy Gochujang Protein Bowl',
    description: 'Kreasi pedas korea rendah sodium. Daging ayam panggang kuah merah gochujang, diselimuti taburan wijen sangrai, kol fermentasi kimci.',
    baseCalories: 490,
    baseProtein: 37,
    baseCarbs: 48,
    baseFat: 11,
    price: 28000,
    imageName: 'spicy_gochujang_chicken',
    sustainabilityScore: 94,
    carbonSavedGrams: 450,
    packagingEfficiency: 'Recycled Bamboo Fiber Cup'
  },
  {
    id: 'black-pepper',
    name: 'Black Pepper Chicken Stir-Fry Bowl',
    description: 'Ayam tumis lada hitam oriental, kaya protein dengan paprika manis tiga warna dan potongan bawang bombai renyah kaya antioksidan.',
    baseCalories: 470,
    baseProtein: 33,
    baseCarbs: 52,
    baseFat: 9,
    price: 27000,
    imageName: 'black_pepper_chicken',
    sustainabilityScore: 91,
    carbonSavedGrams: 360,
    packagingEfficiency: 'Bagasse Eco Cup'
  }
];
export interface MenuVarian {
  id: string;
  name: string;
  description: string;
  baseCalories: number;
  baseProtein: number;
  baseCarbs: number;
  baseFat: number;
  price: number;
  imageName: string;
  sustainabilityScore: number;
  carbonSavedGrams: number;
  packagingEfficiency: string;
}
