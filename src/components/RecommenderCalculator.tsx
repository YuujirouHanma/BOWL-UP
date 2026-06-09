/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Dumbbell, 
  Flame, 
  Sparkles, 
  Check, 
  HelpCircle, 
  Utensils, 
  Scale, 
  ChevronRight,
  TrendingDown,
  TrendingUp,
  Activity,
  Heart,
  MessageSquare
} from 'lucide-react';
import { UserProfile, MenuVarian, CalorieResult } from '../types';
import { calculateStudentNutrition, LIST_VARIASI_CHICKEN } from '../utils/nutritionCalculator';

interface RecommenderCalculatorProps {
  onAddProgress: (bowlName: string, calories: number, protein: number, carbs: number, fat: number) => void;
  activeMenuId: string;
  setActiveMenuId: (id: string) => void;
  onCalorieResultChange?: (result: CalorieResult) => void;
}

const PROFILE_STORAGE_KEY = 'ccb_user_profile';

function loadSavedProfile(): UserProfile {
  try {
    const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (saved) return JSON.parse(saved) as UserProfile;
  } catch {}
  return { weight: 65, height: 170, age: 21, gender: 'pria', activityLevel: 1.55, program: 'cutting', mealsPerDay: 3 };
}

export default function RecommenderCalculator({ onAddProgress, activeMenuId, setActiveMenuId, onCalorieResultChange }: RecommenderCalculatorProps) {
  // 1. Initial State for Student Profile — loaded from localStorage
  const [profile, setProfile] = useState<UserProfile>(loadSavedProfile);

  // Persist profile to localStorage on every change
  useEffect(() => {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  // Selected Daily Menu
  const [selectedVariant, setSelectedVariant] = useState<MenuVarian>(
    LIST_VARIASI_CHICKEN.find(v => v.id === activeMenuId) || LIST_VARIASI_CHICKEN[0]
  );

  // Gemini / AI Coach Notes state
  const [aiNote, setAiNote] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Auto update selected menu when prop triggers
  useEffect(() => {
    const variant = LIST_VARIASI_CHICKEN.find(v => v.id === activeMenuId);
    if (variant) {
      setSelectedVariant(variant);
    }
  }, [activeMenuId]);

  // Synchronize variant change to activeMenuId
  const handleVariantChange = (variant: MenuVarian) => {
    setSelectedVariant(variant);
    setActiveMenuId(variant.id);
  };

  // 2. Perform math calculations locally
  const mathResults = calculateStudentNutrition(profile);

  // Lift CalorieResult ke parent (App.tsx) setiap kali profil berubah
  useEffect(() => {
    if (onCalorieResultChange) {
      onCalorieResultChange(calculateStudentNutrition(profile));
    }
  }, [profile, onCalorieResultChange]);

  // Custom calculations per single bowl for the selected menu
  const caloriesPerBowl = mathResults.bowlPortionCalories;
  // Protein: Chicken Breast is 25% protein. (bowlChickenGrams provides the protein target)
  const proteinPerBowl = Math.round(mathResults.bowlChickenGrams * 0.25);
  // Carbs: Rice is 23% carbs
  const carbsPerBowl = Math.round(mathResults.bowlRiceGrams * 0.23);
  // Fat calculation (keep ~20% of the calories from fat)
  const fatPerBowl = Math.round((caloriesPerBowl * 0.22) / 9);

  // Trigger server-side Gemini AI Recommendation Notes
  const fetchAiRecommendation = async () => {
    setLoadingAi(true);
    setAiNote('');
    try {
      const response = await fetch('/api/gemini/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile,
          menuItem: selectedVariant,
          calculatedMacros: {
            chickenGrams: mathResults.bowlChickenGrams,
            riceGrams: mathResults.bowlRiceGrams,
            saladGrams: mathResults.bowlSaladGrams,
            dressingType: mathResults.dressingType,
            caloriesPerBowl,
            proteinPerBowl
          }
        })
      });

      if (!response.ok) {
        throw new Error('Gagal memproses rekomendasi AI');
      }

      const data = await response.json();
      setAiNote(data.result);
    } catch (error) {
      console.error("AI Fetch Error:", error);
      // Fallback
      setAiNote(`Nutritionist Coach Fallback: Berdasarkan program ${profile.program.toUpperCase()}, porsi ayam ${mathResults.bowlChickenGrams}g memberikan pasokan protein kering esensial, sementara karbohidrat kompleks ${mathResults.bowlRiceGrams}g menjamin metabolisme Anda tetap stabil. Jangan lewatkan jam makan di kampus!`);
    } finally {
      setLoadingAi(false);
    }
  };

  // Fetch AI tips on program or weight change automatically only to provide high fidelity
  useEffect(() => {
    fetchAiRecommendation();
  }, [profile.program, profile.weight, selectedVariant.id]);

  // Formats customized WhatsApp Pre-Order message & opens click-to-chat link
  const sendWhatsAppOrder = () => {
    const formattedPhone = "6281295868724"; // Dummy business CS
    const message = `Halo BOWL UP!! 🥣🐔
Saya ingin memesan paket PRE-ORDER sehat berbasis data nutrisi presisi saya:

*PROFIL MAHASISWA DAN DIET KEEFEKTIFAN:*
- Target Program: ${profile.program.toUpperCase()}
- Berat Badan / Tinggi: ${profile.weight} kg / ${profile.height} cm
- Intensitas Olahraga: ${profile.activityLevel === 1.2 ? 'Sedentary' : profile.activityLevel === 1.375 ? 'Ringan (1-3x/minggu)' : profile.activityLevel === 1.55 ? 'Sedang/Gym (3-5x/minggu)' : 'Atlet Aktif (6-7x/minggu)'}
- Estimasi kebutuhan harian: ${mathResults.targetCalories} kcal (Protein: ${mathResults.targetProtein}g, Karbohidrat: ${mathResults.targetCarbs}g)

*KOMPOSISI PORSI YANG DISEPAKATI AI:*
- Menu Pilihan: ${selectedVariant.name}
- Takaran Olahan Ayam: ${mathResults.bowlChickenGrams} gram (Protein tinggi)
- Takaran Beras Merah/Cokelat: ${mathResults.bowlRiceGrams} gram (Kompleks)
- Sayuran Kubis/Brokoli: ${mathResults.bowlSaladGrams} gram (Fiber tinggi)
- Pilihan Dressing: ${mathResults.dressingType}
- Kandungan Gizi Bowl: ~${caloriesPerBowl} Kkal | ${proteinPerBowl}g Protein | ${carbsPerBowl}g Karbohidrat

*PAKET PEMESANAN:*
- Pre-order khusus ${profile.mealsPerDay} kali konsumsi sehari.
- Periode Langganan: [Harap isi: Mingguan / Bulanan]

Mohon bantuannya untuk diproses oleh Tim Kitchen. Terima kasih untuk nutrisi ramah dompet mahasiswa!`;

    const encodedText = encodeURIComponent(message);
    const waUrl = `https://wa.me/${formattedPhone}?text=${encodedText}`;
    window.open(waUrl, '_blank');
  };

  const handleSimulateEat = () => {
    onAddProgress(
      selectedVariant.name + ` (${profile.program === 'cutting' ? 'Cut' : profile.program === 'bulking' ? 'Bulk' : 'Fit'} Portion)`,
      caloriesPerBowl,
      proteinPerBowl,
      carbsPerBowl,
      fatPerBowl
    );
    setShowNotification(`Berhasil mencatatkan menu porsi kustom ke Daily Progress Tracker!`);
    setTimeout(() => setShowNotification(null), 3000);
  };

  const activityExplanations: Record<number, string> = {
    1.2: 'Sedentary (Kebanyakan belajar, jarang jalan jauh)',
    1.375: 'Light Active (Olahraga ringan / jogging 1-2x seminggu)',
    1.55: 'Moderate Active (Gym / Latihan beban intens 3-5x seminggu)',
    1.725: 'Extremely Active (Latihan berat / atlet kampus latihan 6x seminggu)'
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="calculator-section">
      {/* LEFT COLUMN: Input form & physical profile */}
      <div className="lg:col-span-5 bg-white border-3 border-black rounded-[32px] p-6 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]" id="calculator-input-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3.5 bg-orange-500 rounded-2xl text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Scale className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-wide uppercase font-display leading-tight">Kalkulator Kalori & Makro</h3>
            <p className="text-[10px] uppercase font-black tracking-wider text-slate-400 mt-0.5">Sesuaikan dengan data fisik mahasiswa</p>
          </div>
        </div>

        {/* Input Gender */}
        <div className="mb-5" id="input-gender-group">
          <label className="block text-xs font-black uppercase tracking-widest text-[#1A1A1A] mb-2">Jenis Kelamin</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              id="gender-pria-btn"
              type="button"
              onClick={() => setProfile({ ...profile, gender: 'pria' })}
              className={`py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider border-2 border-black transition-all ${
                profile.gender === 'pria'
                  ? 'bg-orange-500 text-white shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] translate-y-[-1px]'
                  : 'bg-white text-slate-600 hover:bg-orange-50'
              }`}
            >
              Pria
            </button>
            <button
              id="gender-wanita-btn"
              type="button"
              onClick={() => setProfile({ ...profile, gender: 'wanita' })}
              className={`py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider border-2 border-black transition-all ${
                profile.gender === 'wanita'
                  ? 'bg-orange-500 text-white shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] translate-y-[-1px]'
                  : 'bg-white text-slate-600 hover:bg-orange-50'
              }`}
            >
              Wanita
            </button>
          </div>
        </div>

        {/* Inputs row */}
        <div className="grid grid-cols-3 gap-3 mb-5" id="biometrics-inputs">
          <div>
            <label htmlFor="weight" className="block text-[10px] font-black uppercase tracking-widest text-[#1A1A1A] mb-1.5">Berat (kg)</label>
            <input
              id="weight"
              type="number"
              min="35"
              max="200"
              value={profile.weight}
              onChange={(e) => setProfile({ ...profile, weight: Number(e.target.value) })}
              className="w-full p-2.5 bg-slate-50 border-2 border-black rounded-xl font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label htmlFor="height" className="block text-[10px] font-black uppercase tracking-widest text-[#1A1A1A] mb-1.5">Tinggi (cm)</label>
            <input
              id="height"
              type="number"
              min="100"
              max="250"
              value={profile.height}
              onChange={(e) => setProfile({ ...profile, height: Number(e.target.value) })}
              className="w-full p-2.5 bg-slate-50 border-2 border-black rounded-xl font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label htmlFor="age" className="block text-[10px] font-black uppercase tracking-widest text-[#1A1A1A] mb-1.5">Umur (thn)</label>
            <input
              id="age"
              type="number"
              min="15"
              max="100"
              value={profile.age}
              onChange={(e) => setProfile({ ...profile, age: Number(e.target.value) })}
              className="w-full p-2.5 bg-slate-50 border-2 border-black rounded-xl font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Activity Level */}
        <div className="mb-5" id="activity-level-group">
          <label htmlFor="activityLevel" className="block text-xs font-black uppercase tracking-widest text-[#1A1A1A] mb-2">Tingkat Aktivitas Fisik</label>
          <select
            id="activityLevel"
            value={profile.activityLevel}
            onChange={(e) => setProfile({ ...profile, activityLevel: Number(e.target.value) })}
            className="w-full p-3 bg-slate-50 border-2 border-black rounded-xl text-xs font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value={1.2}>Sedentary - Jarang olahraga</option>
            <option value={1.375}>Light Active - Olahraga ringan 1-2x/minggu</option>
            <option value={1.55}>Moderate Active - Gym / Olahraga intens 3-5x/minggu</option>
            <option value={1.725}>Very Active - Olahraga berat 6-7x/minggu</option>
          </select>
          <p className="text-[10px] font-bold text-emerald-800 mt-2 flex items-center gap-1.5 bg-emerald-50 border border-black px-2.5 py-1.5 rounded-lg">
            <Activity className="w-3.5 h-3.5 text-emerald-600" />
            {activityExplanations[profile.activityLevel] || ''}
          </p>
        </div>

        {/* Target Program (The Core) */}
        <div className="mb-5" id="target-program-group">
          <label className="block text-xs font-black uppercase tracking-widest text-[#1A1A1A] mb-2">Target Program Diet</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'cutting', label: 'Cutting', icon: TrendingDown, color: 'from-orange-500 to-amber-500', desc: 'Kurangi lemak tubuh' },
              { id: 'maintenance', label: 'Maintenance', icon: Heart, color: 'from-emerald-500 to-teal-500', desc: 'Stabil bugar' },
              { id: 'bulking', label: 'Bulking', icon: TrendingUp, color: 'from-orange-600 to-red-500', desc: 'Kejar massa otot' },
            ].map((prog) => {
              const IconComp = prog.icon;
              const isSelected = profile.program === prog.id;
              return (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => setProfile({ ...profile, program: prog.id as any })}
                  className={`p-2.5 rounded-xl border-2 transition-all text-left ${
                    isSelected
                      ? 'bg-orange-500 border-black text-white shadow-[2.5px_2.5px_0px_0px_rgba(26,26,26,1)] translate-y-[-1px]'
                      : 'bg-white border-slate-300 text-[#1A1A1A] hover:bg-orange-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <IconComp className={`w-4 .5 h-4.5 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                    {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <span className="block text-[11px] font-black uppercase tracking-wide leading-none">{prog.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Meals per day */}
        <div className="mb-6" id="meals-per-day-group">
          <label className="block text-xs font-black uppercase tracking-widest text-[#1A1A1A] mb-2">Jumlah Makan Per Hari</label>
          <div className="grid grid-cols-3 gap-2">
            {[2, 3, 4].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setProfile({ ...profile, mealsPerDay: num })}
                className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider border-2 border-black transition-all ${
                  profile.mealsPerDay === num
                    ? 'bg-orange-500 text-white shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]'
                    : 'bg-white text-slate-600 hover:bg-orange-50'
                }`}
              >
                {num}x Harian
              </button>
            ))}
          </div>
        </div>

        {/* Selected Menu Item Customizer Panel */}
        <div className="mt-6 pt-5 border-t-2 border-black" id="selected-menu-display">
          <label className="block text-xs font-black uppercase tracking-widest text-[#1A1A1A] mb-2.5">Custom Olahan Porsi:</label>
          <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
            {LIST_VARIASI_CHICKEN.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleVariantChange(m)}
                className={`text-left p-2 rounded-xl text-xs font-bold border-2 transition-all truncate ${
                  selectedVariant.id === m.id
                    ? 'bg-amber-400 border-black text-slate-950 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-black'
                }`}
              >
                🍳 {m.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Portion Visualizer and AI Coach Notes */}
      <div className="lg:col-span-7 flex flex-col gap-6" id="calculator-dashboard">
        {/* Metric Overview (BMR, TDEE, Target) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="metabolic-results-row">
          <div className="bg-white border-2 border-black rounded-2xl p-4 flex flex-col justify-between shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]" id="bmr-card">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">BMR (Basal Rate)</span>
            <div className="flex items-baseline justify-between mt-2.5">
              <span className="text-2xl font-black text-slate-900 font-mono">{mathResults.bmr}</span>
              <span className="text-[10px] font-black text-slate-400 tracking-wider">KCAL</span>
            </div>
          </div>
          <div className="bg-white border-2 border-black rounded-2xl p-4 flex flex-col justify-between shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]" id="tdee-card">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">TDEE (Bakar Kalori)</span>
            <div className="flex items-baseline justify-between mt-2.5">
              <span className="text-2xl font-black text-slate-900 font-mono">{mathResults.tdee}</span>
              <span className="text-[10px] font-black text-slate-400 tracking-wider">KCAL</span>
            </div>
          </div>
          <div className="bg-[#EA580C] text-white border-2 border-black rounded-2xl p-4 flex flex-col justify-between shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]" id="target-calories-card">
            <span className="text-[10px] text-orange-200 uppercase tracking-widest font-black">Sasaran Gizi AI</span>
            <div className="flex items-baseline justify-between mt-2.5">
              <span className="text-2xl font-black text-white font-mono">{mathResults.targetCalories}</span>
              <span className="text-[10px] font-black text-orange-200 tracking-wider">KCAL/HARI</span>
            </div>
          </div>
        </div>

        {/* Portion Sizing comparison card (F&B Presisi vs Standar) */}
        <div className="bg-white border-3 border-black rounded-[32px] p-6 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] relative overflow-hidden" id="portions-comparison-card">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#FFFBEB]/40 rounded-bl-full border-l border-b border-black pointer-events-none hidden sm:block"></div>
          
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Utensils className="w-5 h-5 text-orange-600 stroke-[3]" />
              <h4 className="font-black text-slate-950 tracking-tight text-lg uppercase font-display italic">Porsi Presisi Chicken Bowl Kamu</h4>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider border-2 border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] ${
              profile.program === 'cutting' ? 'bg-orange-100 text-orange-700' :
              profile.program === 'bulking' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
            }`}>
              {profile.program}
            </span>
          </div>

          <div className="space-y-4">
            {/* INGREDIENT 1: Chicken Protein */}
            <div className="bg-orange-50 rounded-2xl p-4 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" id="portion-chicken">
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-3 h-3 rounded-full bg-orange-600 border border-black"></span>
                  <span className="text-xs font-black text-slate-900 uppercase tracking-wide">Protein Ayam Pilihan CCB ({selectedVariant.name})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 font-bold line-through">100g standard</span>
                  <span className="text-xs font-black text-orange-850 bg-amber-200 border border-black px-2 py-0.5 rounded text-right font-mono">
                    {mathResults.bowlChickenGrams}g
                  </span>
                </div>
              </div>
              <div className="w-full h-4 bg-slate-100 border-2 border-black rounded-full overflow-hidden">
                <div 
                  className="h-full bg-orange-500 border-r-2 border-black rounded-full transition-all duration-700" 
                  style={{ width: `${Math.min(100, (mathResults.bowlChickenGrams / 250) * 100)}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-slate-500 mt-1.5 flex justify-between font-bold">
                <span>Disesuaikan untuk {profile.weight}kg BB harian</span>
                <span className="text-orange-700 font-black uppercase tracking-wide">Penyuplai Rantai Asam Amino</span>
              </p>
            </div>

            {/* INGREDIENT 2: Complex Carbohydrates */}
            <div className="bg-amber-50 rounded-2xl p-4 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" id="portion-carbs">
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-3 h-3 rounded-full bg-amber-400 border border-black"></span>
                  <span className="text-xs font-black text-slate-900 uppercase tracking-wide">Nasi Merah Organik (Carbs Kompleks)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 font-bold line-through">120g standard</span>
                  <span className="text-xs font-black text-amber-900 bg-amber-200 border border-black px-2 py-0.5 rounded font-mono">
                    {mathResults.bowlRiceGrams}g
                  </span>
                </div>
              </div>
              <div className="w-full h-4 bg-slate-100 border-2 border-black rounded-full overflow-hidden">
                <div 
                  className="h-full bg-amber-500 border-r-2 border-black rounded-full transition-all duration-700" 
                  style={{ width: `${Math.min(100, (mathResults.bowlRiceGrams / 300) * 100)}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-slate-500 mt-1.5 flex justify-between font-bold">
                <span>Pelepasan energi bertahap penangkal kantuk kuliah</span>
                <span className="text-amber-800 font-black uppercase tracking-wide">{profile.program === 'cutting' ? 'Defisit Terkontrol' : 'Glikogen Otot Maksimal'}</span>
              </p>
            </div>

            {/* INGREDIENT 3: Greens Fiber */}
            <div className="bg-emerald-50 rounded-2xl p-4 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" id="portion-salad">
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-3 h-3 rounded-full bg-emerald-500 border border-black"></span>
                  <span className="text-xs font-black text-slate-900 uppercase tracking-wide">Sayur Brokoli & Greens (Micronutrients)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 font-bold line-through">80g standard</span>
                  <span className="text-xs font-black text-emerald-900 bg-emerald-200 border border-black px-2 py-0.5 rounded font-mono">
                    {mathResults.bowlSaladGrams}g
                  </span>
                </div>
              </div>
              <div className="w-full h-4 bg-slate-100 border-2 border-black rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 border-r-2 border-black rounded-full transition-all duration-700" 
                  style={{ width: `${Math.min(100, (mathResults.bowlSaladGrams / 200) * 100)}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-slate-500 mt-1.5 flex justify-between font-bold">
                <span>Pembersih pencernaan & pensuplai serat mikro</span>
                <span className="text-emerald-800 font-black uppercase tracking-wide">Anti-Inflamasi Organik</span>
              </p>
            </div>
          </div>

          {/* Caloric details of the customized bowl */}
          <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 border-2 border-black rounded-2xl p-3" id="macros-breakdown">
            <div className="text-center p-2 bg-white rounded-xl border border-slate-300">
              <span className="block text-[9px] uppercase font-black text-slate-400">Kalori Bowl</span>
              <span className="text-sm font-black text-orange-600 font-mono">{caloriesPerBowl} kcal</span>
            </div>
            <div className="text-center p-2 bg-white rounded-xl border border-slate-300">
              <span className="block text-[9px] uppercase font-black text-slate-400">Protein</span>
              <span className="text-sm font-black text-indigo-600 font-mono">{proteinPerBowl}g</span>
            </div>
            <div className="text-center p-2 bg-white rounded-xl border border-slate-300">
              <span className="block text-[9px] uppercase font-black text-slate-400">Karbohidrat</span>
              <span className="text-sm font-black text-amber-700 font-mono">{carbsPerBowl}g</span>
            </div>
            <div className="text-center p-2 bg-white rounded-xl border border-slate-300">
              <span className="block text-[9px] uppercase font-black text-slate-400">Saus Dressing</span>
              <span className="block text-[9px] font-black text-emerald-600 truncate mt-0.5">{mathResults.dressingType.split(' ')[0]}</span>
            </div>
          </div>

          {/* Actions: Simulate Eating and WA Direct Connect */}
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button
              id="eat-simulate-btn"
              type="button"
              onClick={handleSimulateEat}
              className="flex-1 py-3 px-4 bg-orange-100 hover:bg-orange-200 text-orange-950 rounded-2xl font-black uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 border-2 border-black shadow-[2.5px_2.5px_0px_0px_rgba(26,26,26,1)] hover:translate-y-[-1px] active:translate-y-[1px]"
            >
              <Utensils className="w-4 h-4" />
              Simulasi Makan (Catat Makro)
            </button>
            <button
              id="preorder-wa-btn"
              type="button"
              onClick={sendWhatsAppOrder}
              className="flex-1 py-3 px-4 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-black uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 border-2 border-black shadow-[2.5px_2.5px_0px_0px_rgba(26,26,26,1)] hover:translate-y-[-1px] active:translate-y-[1px]"
            >
              <MessageSquare className="w-4 h-4" />
              Pesan Porsi via WhatsApp
            </button>
          </div>
        </div>

        {/* AI Specialist Advisory Board Section */}
        <div className="bg-indigo-50 border-3 border-black rounded-[32px] p-6 shadow-[6px_6px_0px_0px_rgba(99,102,241,1)] relative" id="ai-coach-notes-container">
          <div className="absolute top-4 right-4 flex items-center text-[9px] font-black text-indigo-100 bg-indigo-600 px-3 py-1 rounded-full border border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
            <Sparkles className="w-3 h-3 animate-spin mr-1" />
            AI DRIVEN NUTRITIONIST
          </div>

          <h4 className="font-black text-indigo-950 tracking-tight flex items-center gap-2 mb-3 text-base uppercase font-display italic">
            <Flame className="w-5 h-5 text-orange-600" />
            Analisis Presisi: Coach AI
          </h4>

          {loadingAi ? (
            <div className="py-6 flex flex-col items-center justify-center gap-2" id="ai-loading-state">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-500 font-bold">Menganalisis biometrik dengan model AI-Chicken Coach...</p>
            </div>
          ) : (
            <div id="ai-notes-content">
              <p className="text-indigo-950 leading-relaxed text-xs sm:text-sm italic font-bold md:max-w-xl">
                "{aiNote || 'Memuat analisis pola makan presisi...'}"
              </p>
              <div className="mt-4 flex items-center gap-3 border-t border-indigo-200/50 pt-3">
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" 
                  alt="Specialist Coach Avatar" 
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-black" 
                />
                <div>
                  <span className="block text-xs font-black text-slate-850 leading-none">Yuka, B.Sc, M.Gizi</span>
                  <span className="block text-[10px] text-indigo-805 opacity-80 mt-1">VP Nutrition & Sourcing • BOWL UP!</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating alert notifications */}
      {showNotification && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] flex items-center gap-3 border-2 border-black z-50 animate-bounce">
          <div className="p-1 px-2 bg-emerald-500 text-slate-950 border border-black font-black text-[9px] uppercase tracking-wider rounded">SUKSES</div>
          <span className="text-xs font-bold font-mono text-emerald-400">{showNotification}</span>
        </div>
      )}
    </div>
  );
}
