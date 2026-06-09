/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  Utensils,
  Plus,
  BarChart2,
  Info,
  Clock,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { ProgressLog, CalorieResult } from '../types';

interface NutritionTrackerProps {
  progressHistory: ProgressLog[];
  onAddProgress: (bowlName: string, calories: number, protein: number, carbs: number, fat: number) => void;
  onClearProgress: () => void;
  targetProtein: number;
  targetCalories: number;
  calorieResult: CalorieResult | null;
}

export default function QRScannerTracker({
  progressHistory,
  onAddProgress,
  onClearProgress,
  targetProtein,
  targetCalories,
  calorieResult,
}: NutritionTrackerProps) {

  // Form state
  const [manualName,     setManualName]     = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [manualProtein,  setManualProtein]  = useState('');
  const [manualCarbs,    setManualCarbs]    = useState('');
  const [manualFat,      setManualFat]      = useState('');
  const [formError,      setFormError]      = useState('');
  const [justAdded,      setJustAdded]      = useState(false);

  // Nilai per porsi — SAMA PERSIS dengan yang ditampilkan di "Porsi Presisi Chicken Bowl Kamu"
  const perPortionCalories = calorieResult ? calorieResult.bowlPortionCalories                           : Math.round(targetCalories / 3);
  const perPortionProtein  = calorieResult ? Math.round(calorieResult.bowlChickenGrams * 0.25)           : Math.round(targetProtein / 3);
  const perPortionCarbs    = calorieResult ? Math.round(calorieResult.bowlRiceGrams * 0.23)              : Math.round(250 / 3);
  const perPortionFat      = calorieResult ? Math.round((calorieResult.bowlPortionCalories * 0.22) / 9) : Math.round(55 / 3);

  const userProgram = calorieResult
    ? calorieResult.dressingType.includes('Low Cal') ? 'CUTTING'
      : calorieResult.dressingType.includes('Rich')  ? 'BULKING'
      : 'MAINTENANCE'
    : null;

  // Target harian = langsung dari hasil kalkulasi profil (sama dengan yang tampil di banner atas)
  const dailyTargetProtein = calorieResult ? calorieResult.targetProtein : targetProtein;
  const dailyTargetCarbs   = calorieResult ? calorieResult.targetCarbs   : 250;
  const dailyTargetFat     = calorieResult ? calorieResult.targetFat     : 55;

  // Auto-fill form dari Porsi Presisi setiap kali calorieResult berubah (profil diupdate)
  useEffect(() => {
    if (calorieResult) {
      setManualCalories(String(calorieResult.bowlPortionCalories));
      setManualProtein(String(Math.round(calorieResult.bowlChickenGrams * 0.25)));
      setManualCarbs(String(Math.round(calorieResult.bowlRiceGrams * 0.23)));
      setManualFat(String(Math.round((calorieResult.bowlPortionCalories * 0.22) / 9)));
    }
  }, [calorieResult]);

  // Tombol refresh manual
  const fillFromPorsiPresisi = () => {
    if (!calorieResult) return;
    setManualCalories(String(perPortionCalories));
    setManualProtein(String(perPortionProtein));
    setManualCarbs(String(perPortionCarbs));
    setManualFat(String(perPortionFat));
    setFormError('');
  };

  const handleManualAdd = () => {
    if (!manualName.trim()) {
      setFormError('Nama makanan wajib diisi');
      return;
    }
    const cal  = Math.max(0, Number(manualCalories) || 0);
    const prot = Math.max(0, Number(manualProtein)  || 0);
    const carb = Math.max(0, Number(manualCarbs)    || 0);
    const fat  = Math.max(0, Number(manualFat)      || 0);
    if (cal === 0 && prot === 0) {
      setFormError('Masukkan setidaknya nilai kalori atau protein');
      return;
    }
    onAddProgress(manualName.trim(), cal, prot, carb, fat);
    setManualName('');
    setManualCalories('');
    setManualProtein('');
    setManualCarbs('');
    setManualFat('');
    setFormError('');
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  // Aggregated totals
  const totalEatenCalories = progressHistory.reduce((sum, item) => sum + item.calories, 0);
  const totalEatenProtein  = progressHistory.reduce((sum, item) => sum + item.protein,  0);
  const totalEatenCarbs    = progressHistory.reduce((sum, item) => sum + item.carbs,    0);
  const totalEatenFat      = progressHistory.reduce((sum, item) => sum + item.fat,      0);

  const calorieProgressPct = Math.min(100, Math.round((totalEatenCalories / targetCalories)    * 100));
  const proteinProgressPct = Math.min(100, Math.round((totalEatenProtein  / dailyTargetProtein) * 100));
  const carbsProgressPct   = Math.min(100, Math.round((totalEatenCarbs    / dailyTargetCarbs)   * 100));
  const fatProgressPct     = Math.min(100, Math.round((totalEatenFat      / dailyTargetFat)     * 100));

  // Chart dinamis — hanya entri yang sudah di-log
  const chartData = progressHistory.slice(0, 7).map((item) => ({
    name:    item.bowlName.length > 14 ? item.bowlName.substring(0, 13) + '…' : item.bowlName,
    kalori:  item.calories,
    protein: item.protein,
  }));
  const perMealCalorieTarget = perPortionCalories;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="tracking-section">

      {/* LEFT: Form Input Gizi Manual */}
      <div className="lg:col-span-5 bg-slate-950 text-white rounded-[32px] p-6 border-3 border-black shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] relative overflow-hidden" id="manual-input-card">
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Utensils className="w-5 h-5 text-orange-400 stroke-[3]" />
            <h4 className="font-extrabold text-white tracking-wide uppercase font-display text-sm">Catat Asupan Makan</h4>
          </div>
          <span className="text-[9px] font-black text-amber-400 bg-amber-400/20 px-3 py-1 rounded-full uppercase tracking-widest border border-amber-400/40">
            Manual Log
          </span>
        </div>

        <p className="text-xs text-slate-400 mb-5 leading-relaxed font-bold">
          Masukkan nilai gizi dari makanan yang kamu konsumsi. Semua data akan terekam di tracker harian kamu.
        </p>

        {/* Quick fill dari Porsi Presisi */}
        {calorieResult && (
          <div className="bg-orange-950/40 border border-orange-700/60 rounded-2xl p-3 mb-5">
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3 h-3 text-orange-400 animate-pulse" />
              <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest">
                Porsi Presisi Kamu &bull; {userProgram}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center font-mono mb-2.5">
              <div className="bg-slate-950 p-1.5 rounded-lg border border-orange-900/60">
                <span className="block text-[7px] text-slate-500 uppercase font-black">Kal</span>
                <span className="text-[10px] font-black text-orange-300">{perPortionCalories}</span>
              </div>
              <div className="bg-slate-950 p-1.5 rounded-lg border border-orange-900/60">
                <span className="block text-[7px] text-indigo-400 uppercase font-black">Prot</span>
                <span className="text-[10px] font-black text-indigo-400">{perPortionProtein}g</span>
              </div>
              <div className="bg-slate-950 p-1.5 rounded-lg border border-orange-900/60">
                <span className="block text-[7px] text-amber-500 uppercase font-black">Karbo</span>
                <span className="text-[10px] font-black text-amber-400">{perPortionCarbs}g</span>
              </div>
              <div className="bg-slate-950 p-1.5 rounded-lg border border-orange-900/60">
                <span className="block text-[7px] text-emerald-400 uppercase font-black">Lemak</span>
                <span className="text-[10px] font-black text-emerald-400">{perPortionFat}g</span>
              </div>
            </div>
            <button
              type="button"
              onClick={fillFromPorsiPresisi}
              className="w-full py-2 bg-orange-500/20 hover:bg-orange-500/40 border border-orange-600/50 rounded-xl text-[9px] font-black text-orange-300 uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3 h-3" />
              Isi Form dari Porsi Presisi Ini
            </button>
          </div>
        )}

        {/* Form input */}
        <div className="space-y-3">
          {/* Nama makanan */}
          <div>
            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
              Nama Makanan / Menu
            </label>
            <input
              type="text"
              value={manualName}
              onChange={(e) => { setManualName(e.target.value); setFormError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && handleManualAdd()}
              placeholder="Contoh: Nasi Goreng, Lemon Garlic Bowl..."
              className="w-full px-3 py-2.5 bg-slate-900 border-2 border-slate-700 focus:border-orange-500 rounded-xl text-xs text-white placeholder-slate-600 font-bold outline-none transition-colors"
            />
          </div>

          {/* Grid makro 2x2 */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                Kalori (kcal)
              </label>
              <input
                type="number"
                min="0"
                value={manualCalories}
                onChange={(e) => { setManualCalories(e.target.value); setFormError(''); }}
                placeholder="cth: 450"
                className="w-full px-3 py-2.5 bg-slate-900 border-2 border-slate-700 focus:border-orange-500 rounded-xl text-xs text-orange-300 font-black font-mono outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                Protein (g)
              </label>
              <input
                type="number"
                min="0"
                value={manualProtein}
                onChange={(e) => { setManualProtein(e.target.value); setFormError(''); }}
                placeholder="cth: 35"
                className="w-full px-3 py-2.5 bg-slate-900 border-2 border-slate-700 focus:border-indigo-500 rounded-xl text-xs text-indigo-400 font-black font-mono outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                Karbohidrat (g)
              </label>
              <input
                type="number"
                min="0"
                value={manualCarbs}
                onChange={(e) => { setManualCarbs(e.target.value); setFormError(''); }}
                placeholder="cth: 45"
                className="w-full px-3 py-2.5 bg-slate-900 border-2 border-slate-700 focus:border-amber-500 rounded-xl text-xs text-amber-400 font-black font-mono outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                Lemak (g)
              </label>
              <input
                type="number"
                min="0"
                value={manualFat}
                onChange={(e) => { setManualFat(e.target.value); setFormError(''); }}
                placeholder="cth: 10"
                className="w-full px-3 py-2.5 bg-slate-900 border-2 border-slate-700 focus:border-emerald-500 rounded-xl text-xs text-emerald-400 font-black font-mono outline-none transition-colors"
              />
            </div>
          </div>

          {/* Error message */}
          {formError && (
            <p className="text-[9px] font-black text-red-400 bg-red-950/30 border border-red-700/50 rounded-xl px-3 py-2">
              ⚠ {formError}
            </p>
          )}

          {/* Submit */}
          <button
            type="button"
            onClick={handleManualAdd}
            className={`w-full py-3 px-4 rounded-xl font-black uppercase text-xs border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] active:translate-y-[1px] transition-all flex items-center justify-center gap-2 ${
              justAdded
                ? 'bg-emerald-500 text-white'
                : 'bg-orange-500 hover:bg-orange-600 text-slate-950'
            }`}
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            {justAdded ? 'Berhasil Ditambahkan!' : 'Tambah ke Tracker'}
          </button>
        </div>
      </div>

      {/* RIGHT: Daily Progress Tracker */}
      <div className="lg:col-span-7 bg-white border-3 border-black rounded-[32px] p-6 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] flex flex-col gap-5" id="progress-tracker-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-orange-600 stroke-[3]" />
            <h4 className="font-extrabold text-slate-900 tracking-wide uppercase font-display text-base">Daily Progress Tracker</h4>
          </div>
          {calorieResult ? (
            <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border-2 border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] ${
              userProgram === 'CUTTING'  ? 'bg-orange-100 text-orange-700' :
              userProgram === 'BULKING'  ? 'bg-red-100 text-red-700' :
                                          'bg-emerald-100 text-emerald-700'
            }`}>
              {userProgram}
            </span>
          ) : (
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
              Database Personal
            </span>
          )}
        </div>

        {/* Banner profil aktif */}
        {calorieResult ? (
          <div className="bg-orange-50 border-2 border-black rounded-2xl p-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-1.5 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-orange-500" />
              <span className="text-[9px] font-black text-orange-700 uppercase tracking-widest">Target Harian dari Profil AI Recommender</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center font-mono mb-2">
              <div className="bg-white border border-black rounded-xl p-1.5">
                <span className="block text-[7px] text-slate-400 uppercase font-black">BMR</span>
                <span className="text-[10px] font-black text-slate-700">{calorieResult.bmr} kcal</span>
                <span className="block text-[7px] text-slate-400">metabolisme dasar</span>
              </div>
              <div className="bg-white border border-black rounded-xl p-1.5">
                <span className="block text-[7px] text-slate-400 uppercase font-black">TDEE</span>
                <span className="text-[10px] font-black text-slate-700">{calorieResult.tdee} kcal</span>
                <span className="block text-[7px] text-slate-400">BMR × aktivitas</span>
              </div>
              <div className="bg-orange-500 border border-black rounded-xl p-1.5">
                <span className="block text-[7px] text-orange-200 uppercase font-black">Target/hari</span>
                <span className="text-[10px] font-black text-white">{calorieResult.targetCalories} kcal</span>
                <span className="block text-[7px] text-orange-200">
                  {userProgram === 'CUTTING' ? 'TDEE −500' : userProgram === 'BULKING' ? 'TDEE +400' : 'TDEE'}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center font-mono">
              <div className="bg-white border border-black rounded-xl p-1.5">
                <span className="block text-[7px] text-orange-500 uppercase font-black">Kalori</span>
                <span className="text-[10px] font-black text-slate-800">{calorieResult.targetCalories} kcal</span>
              </div>
              <div className="bg-white border border-black rounded-xl p-1.5">
                <span className="block text-[7px] text-indigo-500 uppercase font-black">Protein</span>
                <span className="text-[10px] font-black text-slate-800">{calorieResult.targetProtein}g</span>
                <span className="block text-[6px] text-slate-400">2g × BB/kg</span>
              </div>
              <div className="bg-white border border-black rounded-xl p-1.5">
                <span className="block text-[7px] text-amber-600 uppercase font-black">Karbo</span>
                <span className="text-[10px] font-black text-slate-800">{calorieResult.targetCarbs}g</span>
                <span className="block text-[6px] text-slate-400">sisa kalori ÷4</span>
              </div>
              <div className="bg-white border border-black rounded-xl p-1.5">
                <span className="block text-[7px] text-emerald-600 uppercase font-black">Lemak</span>
                <span className="text-[10px] font-black text-slate-800">{calorieResult.targetFat}g</span>
                <span className="block text-[6px] text-slate-400">22% kcal ÷9</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-3 flex items-center gap-2">
            <Info className="w-4 h-4 text-slate-400 shrink-0" />
            <p className="text-[10px] text-slate-400 font-bold">
              Isi profil di tab <span className="text-orange-500 font-black">AI Recommender</span> agar target harian terkalibrasi ke tubuh kamu
            </p>
          </div>
        )}

        {/* 4 Macro gauges */}
        <div className="grid grid-cols-2 gap-3" id="tracker-gauges">
          <div className="bg-slate-50 border-2 border-black rounded-2xl p-3 relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="block text-[10px] text-slate-500 font-black uppercase tracking-wider">Kalori</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-black text-slate-900 font-mono">{totalEatenCalories}</span>
              <span className="text-[9px] font-bold text-slate-400">/ {targetCalories} kcal/hari</span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 border border-black rounded-full mt-1.5 overflow-hidden">
              <div className="h-full bg-orange-500 rounded-full transition-all duration-500" style={{ width: `${calorieProgressPct}%` }}></div>
            </div>
            <span className="text-[8px] font-bold text-slate-400 mt-1 block">
              Target/porsi: <strong className="text-orange-600">{perPortionCalories} kcal</strong>
            </span>
            <span className="absolute top-3 right-3 text-[10px] font-black text-orange-600 font-mono">{calorieProgressPct}%</span>
          </div>

          <div className="bg-indigo-50 border-2 border-black rounded-2xl p-3 relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="block text-[10px] text-indigo-800 font-black uppercase tracking-wider">Protein</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-black text-indigo-900 font-mono">{totalEatenProtein}</span>
              <span className="text-[9px] font-bold text-indigo-400">/ {dailyTargetProtein}g/hari</span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 border border-black rounded-full mt-1.5 overflow-hidden">
              <div className="h-full bg-indigo-600 rounded-full transition-all duration-500" style={{ width: `${proteinProgressPct}%` }}></div>
            </div>
            <span className="text-[8px] font-bold text-slate-400 mt-1 block">
              Target/porsi: <strong className="text-indigo-600">{perPortionProtein}g</strong>
            </span>
            <span className="absolute top-3 right-3 text-[10px] font-black text-indigo-600 font-mono">{proteinProgressPct}%</span>
          </div>

          <div className="bg-amber-50 border-2 border-black rounded-2xl p-3 relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="block text-[10px] text-amber-800 font-black uppercase tracking-wider">Karbohidrat</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-black text-amber-900 font-mono">{totalEatenCarbs}</span>
              <span className="text-[9px] font-bold text-amber-500">/ {dailyTargetCarbs}g/hari</span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 border border-black rounded-full mt-1.5 overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${carbsProgressPct}%` }}></div>
            </div>
            <span className="text-[8px] font-bold text-slate-400 mt-1 block">
              Target/porsi: <strong className="text-amber-600">{perPortionCarbs}g</strong>
            </span>
            <span className="absolute top-3 right-3 text-[10px] font-black text-amber-600 font-mono">{carbsProgressPct}%</span>
          </div>

          <div className="bg-emerald-50 border-2 border-black rounded-2xl p-3 relative shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="block text-[10px] text-emerald-800 font-black uppercase tracking-wider">Lemak</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-black text-emerald-900 font-mono">{totalEatenFat}</span>
              <span className="text-[9px] font-bold text-emerald-500">/ {dailyTargetFat}g/hari</span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 border border-black rounded-full mt-1.5 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${fatProgressPct}%` }}></div>
            </div>
            <span className="text-[8px] font-bold text-slate-400 mt-1 block">
              Target/porsi: <strong className="text-emerald-600">{perPortionFat}g</strong>
              <span className="text-[7px] text-slate-400 ml-1">(22% kcal ÷9)</span>
            </span>
            <span className="absolute top-3 right-3 text-[10px] font-black text-emerald-600 font-mono">{fatProgressPct}%</span>
          </div>
        </div>

        {/* Bar chart */}
        <div className="bg-slate-50 border-2 border-black rounded-2xl p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
          <span className="block text-[10px] font-black text-[#1A1A1A] uppercase tracking-wider mb-2 text-center font-display">Visualisasi Asupan Harian</span>
          {progressHistory.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              <Info className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <span className="font-bold leading-relaxed block max-w-sm mx-auto text-[11px]">
                Belum ada log makanan. Isi form di sebelah kiri lalu klik "Tambah ke Tracker".
              </span>
            </div>
          ) : (
            <div className="h-52 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 14, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 'bold' }} />
                  <YAxis tick={{ fontSize: 9, fontWeight: 'bold' }} />
                  <Tooltip wrapperStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                  <Legend wrapperStyle={{ fontSize: 10, fontWeight: 'bold' }} />
                  <ReferenceLine
                    y={perMealCalorieTarget}
                    stroke="#f97316"
                    strokeDasharray="4 2"
                    strokeWidth={1.5}
                    label={{ value: `Target ${perMealCalorieTarget} kcal/porsi`, fill: '#f97316', fontSize: 8, fontWeight: 'bold' }}
                  />
                  <Bar dataKey="kalori"  name="Kalori (kcal)" fill="#ea580c" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="protein" name="Protein (g)"   fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Meal log list */}
        <div id="meal-logs-registry">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Aktivitas Asupan Makan</span>
            {progressHistory.length > 0 && (
              <button
                type="button"
                onClick={onClearProgress}
                className="text-[9px] font-black uppercase tracking-wider text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border-2 border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-[0.5px]"
              >
                Hapus Log
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {progressHistory.length === 0 ? (
              <p className="text-xs text-slate-400 font-bold text-center py-4 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50/50">
                Belum ada catatan makan harian
              </p>
            ) : (
              progressHistory.map((item) => (
                <div key={item.id} className="flex justify-between items-center p-3 bg-slate-50 border-2 border-black rounded-xl shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,0.15)]">
                  <div>
                    <span className="block text-xs font-black text-slate-900 leading-none">{item.bowlName}</span>
                    <span className="text-[9px] text-[#71717A] flex items-center gap-1 mt-1.5 font-bold uppercase tracking-wider">
                      <Clock className="w-3 h-3 text-orange-500" /> {item.date} • {item.method}
                    </span>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <span className="block text-xs font-black text-orange-600">{item.calories} KCAL</span>
                    <span className="block text-[10px] font-black text-indigo-600">+{item.protein}G PRO</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
