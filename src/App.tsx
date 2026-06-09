/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  Flame,
  QrCode,
  Scale,
  Calendar,
  MessageSquare,
  Bell,
  BellOff,
  Check,
  X,
  Activity,
  Leaf,
  Utensils,
} from 'lucide-react';
import { ProgressLog, CalorieResult } from './types';
import RecommenderCalculator from './components/RecommenderCalculator';
import QRScannerTracker from './components/QRScannerTracker';
import SubscriptionPlanner from './components/SubscriptionPlanner';
import OurBowls from './components/OurBowls';

// Simulated default progress logs for students
const MOCK_INITIAL_LOGS: ProgressLog[] = [
  {
    id: 'log-1',
    date: '2026-06-01 (12:30)',
    calories: 480,
    protein: 34,
    carbs: 50,
    fat: 12,
    bowlName: 'Sambal Matah Fit Chicken Bowl',
    method: 'QR Scan'
  },
  {
    id: 'log-2',
    date: '2026-06-01 (18:45)',
    calories: 450,
    protein: 35,
    carbs: 45,
    fat: 10,
    bowlName: 'Lemon Garlic BOWL UP!',
    method: 'Manual Log'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'calculator' | 'qr-scanner' | 'subscriptions' | 'our-bowls'>('calculator');
  const [activeMenuId, setActiveMenuId] = useState<string>(
    () => localStorage.getItem('ccb_active_menu') || 'lemon-garlic'
  );
  const [progressHistory, setProgressHistory] = useState<ProgressLog[]>([]);
  const [calorieResult, setCalorieResult] = useState<CalorieResult | null>(null);
  const [viewportMode, setViewportMode] = useState<'responsive' | 'mobile_mock'>('responsive');

  // Push notifications simulation state
  const [pushEnabled, setPushEnabled] = useState<boolean>(false);
  const [showPushDialog, setShowPushDialog] = useState<boolean>(false);
  const [activeToast, setActiveToast] = useState<{ id: string; title: string; message: string; type: string } | null>(null);
  const [promoCodesList] = useState([
    { code: 'CCBGYM15', desc: 'Diskon 15% khusus pendaftaran program langganan bulanan atlet kampus.' },
    { code: 'FREEOK', desc: 'Gratis ongkos kirim ke seluruh area kos-kosan fakultas.' },
    { code: 'PROTEINPLUS', desc: 'Extra 50g Olahan Dada Ayam panggang presisi untuk pemesanan pre-order siang.' }
  ]);

  // Persist active menu selection
  useEffect(() => {
    localStorage.setItem('ccb_active_menu', activeMenuId);
  }, [activeMenuId]);

  // Load progress log history from client side localStorage on start
  useEffect(() => {
    const saved = localStorage.getItem('ccb_progress_logs');
    if (saved) {
      try {
        setProgressHistory(JSON.parse(saved));
      } catch (e) {
        setProgressHistory(MOCK_INITIAL_LOGS);
      }
    } else {
      setProgressHistory(MOCK_INITIAL_LOGS);
    }
  }, []);

  // Save changes to local history
  const handleAddProgress = (bowlName: string, calories: number, protein: number, carbs: number, fat: number) => {
    const newLog: ProgressLog = {
      id: 'log-' + Date.now(),
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      calories,
      protein,
      carbs,
      fat,
      bowlName,
      method: 'Manual Log'
    };
    const updated = [newLog, ...progressHistory];
    setProgressHistory(updated);
    localStorage.setItem('ccb_progress_logs', JSON.stringify(updated));

    // Dynamic push notification trigger sometimes to simulate active system alerts
    if (pushEnabled) {
      setTimeout(() => {
        fireSimulatedPush(
          '🎯 Tracker Otomatis',
          `Asupan ${protein}g protein dari "${bowlName}" berhasil disinkronisasi ke profil harianmu!`,
          'success'
        );
      }, 1500);
    }
  };

  const handleClearProgress = () => {
    setProgressHistory([]);
    localStorage.removeItem('ccb_progress_logs');
  };

  // Push system triggers
  const requestPushPermission = () => {
    setShowPushDialog(true);
  };

  const approvePush = () => {
    setPushEnabled(true);
    setShowPushDialog(false);
    fireSimulatedPush(
      '🔔 Notifikasi Aktif!',
      'Terima kasih! Promo eksklusif mingguan dan pengingat makan siang presisi mahasiswa sekarang aktif.',
      'info'
    );
  };

  const fireSimulatedPush = (title: string, message: string, type: string = 'info') => {
    const newToast = { id: 'push-' + Date.now(), title, message, type };
    setActiveToast(newToast);
    // Play a gentle audible sound indicator for simulating actual mobile push chime
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5 note for crisp notification
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // Audio context disabled or not supported - ignore silently
    }
  };

  // Auto Dismiss Toast
  useEffect(() => {
    if (activeToast) {
      const timer = setTimeout(() => {
        setActiveToast(null);
      }, 5500);
      return () => clearTimeout(timer);
    }
  }, [activeToast]);

  // Simulated promos to trigger
  const triggerPromo1 = () => {
    if (!pushEnabled) {
      requestPushPermission();
      return;
    }
    fireSimulatedPush(
      '🔥 Promo Hari Ini',
      'Gunakan kode "CCBGYM15" saat pre-order untuk potongan Rp40.000 paket langganan olahraga khusus mahasiswa aktif!',
      'promo'
    );
  };

  const triggerPromo2 = () => {
    if (!pushEnabled) {
      requestPushPermission();
      return;
    }
    fireSimulatedPush(
      '🐓 Pengingat Rantai Pasok',
      'Sisa boks pre-order Lemon Garlic hari ini sisa 8 porsi. Klaim porsi presisi kamu sekarang sebelum kuliah dimulai!',
      'supply'
    );
  };

  return (
    <div className="bg-[#FFFBEB] min-h-screen text-[#1A1A1A] font-sans antialiased pb-12">
      
      {/* 1. TOP SIMULATION BAR (Aesthetics for showing developer responsiveness config) */}
      <div className="bg-slate-900 text-white py-2.5 px-6 flex justify-between items-center text-[11px] font-mono border-b-2 border-black">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-orange-500 animate-pulse" />
          <span className="tracking-widest font-black text-slate-200">LIVE SYSTEM: CHICKEN-CRAFT-BOWL-SANDBOX // 2026</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-400 hidden sm:inline uppercase font-black text-[9px] tracking-widest">Ubah Layout Pratinjau:</span>
          <div className="flex bg-slate-800 rounded-md overflow-hidden p-0.5 border border-slate-700">
            <button
              onClick={() => setViewportMode('responsive')}
              className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-tight transition-all ${
                viewportMode === 'responsive' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Desktop & HP Lebar
            </button>
            <button
              onClick={() => setViewportMode('mobile_mock')}
              className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-tight transition-all ${
                viewportMode === 'mobile_mock' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Simulasi HP Pintar
            </button>
          </div>
        </div>
      </div>

      {/* RENDER BODY CONDITIONED FOR VIEWS */}
      <div className={`mx-auto ${viewportMode === 'mobile_mock' ? 'max-w-md bg-white border-4 border-black min-h-[85vh] shadow-[12px_12px_0px_0px_rgba(26,26,26,1)] mt-8 rounded-[40px] overflow-hidden' : 'w-full'}`}>
        
        {/* APP BRAND HEADER BANNER */}
        <header className="px-6 py-6 md:px-8 md:py-8 border-b-2 border-black bg-white/65 backdrop-blur-md">
          <div className="max-w-7xl mx-auto">
            {/* Title & Brand Badge */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="bg-orange-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <Flame className="w-3.5 h-3.5 text-white fill-amber-300" />
                    PREMIUM STUDENT F&B
                  </div>
                  <div className="bg-emerald-500 text-black px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1 border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <Leaf className="w-3 h-3 text-black" /> SUSTAINABILITY TRACE
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-orange-500 rounded-full flex items-center justify-center text-white font-black text-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-display">B</div>
                  <h1 className="text-3xl md:text-5xl font-black font-display tracking-tighter uppercase italic text-orange-600 leading-none">
                    BOWL <span className="text-black">UP</span>!
                  </h1>
                </div>
                
                <p className="text-xs md:text-sm text-slate-600 max-w-2xl leading-relaxed font-semibold">
                  Model Bisnis F&B Berbasis Data Melalui Spesialisasi Multi-Olahan Ayam Sebagai Solusi Nutrisi Mahasiswa yang Variatif dan Terjangkau.
                </p>
              </div>

              {/* Instant WA quick button and Push Toggle */}
              <div className="flex flex-wrap items-center gap-3 shrink-0" id="header-control-cluster">
                {/* Push Toggle Controls */}
                <button
                  onClick={pushEnabled ? () => setPushEnabled(false) : requestPushPermission}
                  id="push-toggle-header"
                  className={`px-4.5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-wider flex items-center gap-2 border-2 border-black transition-all ${
                    pushEnabled
                      ? 'bg-amber-100 text-amber-900 shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]'
                      : 'bg-white hover:bg-slate-50 text-slate-800 shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]'
                  }`}
                >
                  {pushEnabled ? <Bell className="w-4 h-4 text-orange-500 animate-bounce" /> : <BellOff className="w-4 h-4 text-slate-500" />}
                  {pushEnabled ? 'Push Notifikasi: ON' : 'Nyalakan Push'}
                </button>

                <a
                  href="https://wa.me/6281295868724"
                  target="_blank"
                  rel="noreferrer"
                  id="whats-direct-header"
                  className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-2xl font-black uppercase tracking-wider text-xs transition-all flex items-center gap-2 border-2 border-black shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]"
                >
                  <MessageSquare className="w-4 h-4 fill-white text-green-600" />
                  Pesan via WhatsApp
                </a>
              </div>
            </div>

            {/* TAB SELECTORS (Desktop Row) */}
            <nav className="flex flex-wrap gap-2.5 mt-8 border-t-2 border-black/10 pt-6" id="primary-navigation-tabs">
              {[
                { id: 'calculator', label: 'AI Recommender (Portion Calc)', icon: Scale },
                { id: 'qr-scanner', label: 'Nutrition Tracker', icon: QrCode },
                { id: 'our-bowls', label: 'Our Bowls', icon: Utensils },
                { id: 'subscriptions', label: 'Paket Langganan', icon: Calendar },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`nav-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-3 px-5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border-2 border-black flex items-center gap-2.5 shrink-0 ${
                      isSelected
                        ? 'bg-[#EA580C] text-white shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] translate-y-[-2px]'
                        : 'bg-white text-slate-800 hover:bg-orange-50 hover:translate-y-[-1px]'
                    }`}
                  >
                    <TabIcon className={`w-4.5 h-4.5 ${isSelected ? 'text-white' : 'text-orange-500'}`} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        {/* FLOATING SYSTEM TOAST (Live simulated Push Alert) */}
        {activeToast && (
          <div className="fixed top-24 right-6 left-6 md:left-auto md:w-96 bg-white border-3 border-black text-black p-4.5 rounded-2xl shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] z-50 animate-slide-in flex items-start gap-4">
            <div className="p-2.5 bg-orange-500 text-white rounded-xl border-2 border-black">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-black text-xs uppercase tracking-wider text-orange-600">{activeToast.title}</span>
                <span className="text-[9px] font-bold text-slate-400">SEKARANG</span>
              </div>
              <p className="text-xs text-slate-700 font-sans mt-1.5 font-semibold">
                {activeToast.message}
              </p>
            </div>
            <button onClick={() => setActiveToast(null)} className="text-slate-400 hover:text-black shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {/* PUSH NOTIFICATIONS CONTROLLER PANEL (For testing the requirements harian) */}
        <section className="bg-white border-b-2 border-black py-4 px-6 md:px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 text-orange-600 rounded-xl border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                <Bell className="w-4.5 h-4.5 text-orange-500 animate-pulse" />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase text-slate-900 block tracking-wider">Simulation Control:</span>
                <span className="text-[10px] text-slate-500 font-semibold font-mono">Picu event notifikasi dorong (Push Activity Simulation)</span>
              </div>
            </div>
            <div className="flex gap-2.5 flex-wrap text-[10px]">
              <button
                type="button"
                id="btn-trigger-promo"
                onClick={triggerPromo1}
                className="bg-white hover:bg-orange-500 hover:text-white border-2 border-black px-3.5 py-2 rounded-xl font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5 transition-all shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:translate-y-[-1px] active:translate-y-[1px]"
              >
                📢 Picu Promo
              </button>
              <button
                type="button"
                id="btn-trigger-stock"
                onClick={triggerPromo2}
                className="bg-white hover:bg-orange-500 hover:text-white border-2 border-black px-3.5 py-2 rounded-xl font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5 transition-all shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:translate-y-[-1px] active:translate-y-[1px]"
              >
                📦 Picu Info Stok
              </button>
              <button
                type="button"
                onClick={() => fireSimulatedPush('🥛 Hidrasi Mahasiswa', 'Saat program Bulking/Cutting, ampas saringan air sangat penting. Minumlah 1 gelas air kelapa atau air mineral setiap 2 jam kuliah.', 'tips')}
                className="bg-white hover:bg-orange-500 hover:text-white border-2 border-black px-3.5 py-2 rounded-xl font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5 transition-all shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:translate-y-[-1px] active:translate-y-[1px]"
              >
                🏋️ Picu Tips Gym
              </button>
            </div>
          </div>
        </section>

        {/* MAIN BODY LAYOUT COMPONENTS */}
        <main className="max-w-7xl mx-auto px-6 py-10" id="application-body-view">
          {activeTab === 'calculator' && (
            <div className="space-y-8 animate-fade-in">
              {/* Introduction Banner & Description of Recommender */}
              <div className="bg-emerald-50 border-2 border-black rounded-[30px] p-6 flex flex-col md:flex-row items-center gap-6 shadow-[5px_5px_0px_0px_rgba(22,163,74,1)]" id="welcome-ad-info">
                <div className="p-4 bg-emerald-500 text-black border-2 border-black font-black uppercase tracking-widest text-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] rounded-2xl shrink-0">
                  <Flame className="w-9 h-9 text-black mx-auto animate-bounce fill-amber-300" />
                  <span className="block text-[10px] font-black tracking-widest mt-1.5">100% FIT</span>
                </div>
                <div>
                  <h4 className="font-black text-slate-900 tracking-tight text-xl mb-1.5 font-display uppercase italic">
                    Sistem Asisten Presisi Olahan Ayam (AI-Powered)
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed max-w-4xl font-semibold">
                    Menu BOWL UP! kami berotasi secara harian dan hemat (semua pelanggan hari itu memesan menu dasarnya sama). Namun, <strong className="text-orange-600 uppercase font-black tracking-wide">Sistem asisten presisi ini akan menentukan takaran porsi daging protein tinggi, nasi karbo kompleks merah, dan volume sayuran serat</strong> presisi milik Anda. AI menyesuaikan takaran berdasarkan program cutting, bulking, atau maintain Anda agar tidak ada nutrisi yang sia-sia!
                  </p>
                </div>
              </div>

              {/* Calculator View component */}
              <RecommenderCalculator
                onAddProgress={handleAddProgress}
                activeMenuId={activeMenuId}
                setActiveMenuId={setActiveMenuId}
                onCalorieResultChange={setCalorieResult}
              />
            </div>
          )}

          {activeTab === 'qr-scanner' && (
            <div className="space-y-4 animate-fade-in">
              <QRScannerTracker
                progressHistory={progressHistory}
                onAddProgress={handleAddProgress}
                onClearProgress={handleClearProgress}
                targetProtein={calorieResult?.targetProtein ?? 130}
                targetCalories={calorieResult?.targetCalories ?? 2150}
                calorieResult={calorieResult}
              />
            </div>
          )}

          {activeTab === 'our-bowls' && (
            <div className="space-y-4 animate-fade-in">
              <OurBowls onAddToTracker={handleAddProgress} />
            </div>
          )}

          {activeTab === 'subscriptions' && (
            <div className="space-y-4 animate-fade-in">
              <SubscriptionPlanner currentProgram="cutting" />
            </div>
          )}
        </main>

        {/* TICKER MARQUEE PROMO STRIP */}
        <div className="h-12 bg-black text-white flex items-center overflow-hidden border-y-2 border-black mt-12 mb-4">
          <div className="animate-ticker-marquee flex gap-8">
            {[1, 2, 3].map((i) => (
              <span key={i} className="font-mono font-black text-[11px] uppercase tracking-widest text-[#FFFBEB] py-1 shrink-0">
                ⚡️ PROMO EKSTRASISWA: POTONGAN Rp40.000 KHUSUS KODEPEN "CCBGYM15" PENGGUNA BARU • GRATIS ONGKIR AREA KOS MAHASISWA & SEKITAR ASRAMA / FAKULTAS • EXTRA +10G PROTEIN DI SETIAP PRE-ORDER MAKAN SIANG PRESISI • 100% CLEAN LOCAL POULTRY • ID: {i}
              </span>
            ))}
          </div>
        </div>

        {/* CUSTOM DEALS DECAL FOOTER FOOTBOARD */}
        <footer className="border-t-2 border-black mt-6 bg-white py-12 px-8.5">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8" id="about-us-grid">
            <div id="footer-logo">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white font-black text-sm border border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">B</div>
                <span className="font-black text-slate-900 tracking-tighter text-sm font-display uppercase italic">BOWL UP!</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed max-w-xs font-semibold">
                Inovasi F&B hasil rekayasa data untuk menyalurkan protein murni ayam ternak lokal segar yang hemat dan ramah lingkungan kepada komunitas kampus.
              </p>
            </div>
            
            <div id="footer-promos">
              <span className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-3.5 border-b-2 border-black pb-1 w-fit">Kupon Mahasiswa Aktif</span>
              <div className="space-y-2">
                {promoCodesList.map((p, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs bg-amber-500/5 border border-black rounded-xl p-2.5 shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]">
                    <span className="font-mono font-black text-orange-600 bg-amber-100 px-1.5 py-0.5 rounded border border-black">{p.code}</span>
                    <span className="text-slate-600 text-right text-[10px] font-bold truncate max-w-[180px]">{p.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div id="footer-integrity" className="space-y-3 text-xs text-slate-500 font-semibold">
              <span className="block text-xs font-black text-slate-900 uppercase tracking-widest mb-1.5 border-b-2 border-black pb-1 w-fit">Integritas Rantai Pasok</span>
              <div className="flex items-start gap-1.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[3]" />
                <span>Mitra peternak lokal segar bebas antibiotik.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[3]" />
                <span>Sistem pre-order menekan foodwaste harian s/d 95%.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[3]" />
                <span>Eco cassava box biodegradable terurai dalam 90 hari.</span>
              </div>
            </div>
          </div>
        </footer>

        {/* PUSH SIMULATION AGREEMENT MODAL DIALOG */}
        {showPushDialog && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" id="dialog-push-confirm">
            <div className="bg-white rounded-[32px] p-6 max-w-sm w-full border-4 border-black shadow-[10px_10px_0px_0px_rgba(26,26,26,1)] space-y-5">
              <div className="text-center">
                <div className="bg-orange-100 text-orange-600 p-3.5 rounded-full w-fit mx-auto mb-3 border-2 border-black">
                  <Bell className="w-7 h-7 text-orange-500 animate-bounce" />
                </div>
                <h4 className="font-black text-slate-900 text-xl tracking-tight uppercase font-display leading-tight">Pengingat & Promo BOWL UP!</h4>
                <p className="text-xs text-slate-500 leading-relaxed mt-2.5 font-bold">
                  Apakah Anda bersedia menerima pemberitahuan push berisi info diskon bulanan, sisa stok pre-order, dan info asupan protein Anda harian?
                </p>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  id="dialog-push-deny"
                  onClick={() => setShowPushDialog(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl text-xs transition-all border-2 border-black active:translate-y-[1px]"
                >
                  Nanti Saja
                </button>
                <button
                  id="dialog-push-allow"
                  onClick={approvePush}
                  className="flex-1 py-3 bg-orange-500 text-white font-black rounded-xl text-xs hover:bg-orange-600 transition-all border-2 border-black shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] active:translate-y-[1px]"
                >
                  Ya, Izinkan
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
