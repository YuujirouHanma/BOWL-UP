/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar, 
  Sparkles, 
  Check, 
  Flame, 
  MessageSquare, 
  ShieldCheck, 
  TrendingUp, 
  DollarSign, 
  Percent, 
  Clock, 
  ShoppingCart,
  MapPin
} from 'lucide-react';
import { ProgramType } from '../types';

interface SubscriptionPlannerProps {
  currentProgram: ProgramType;
}

export default function SubscriptionPlanner({ currentProgram }: SubscriptionPlannerProps) {
  const [frequency, setFrequency] = useState<'3-kali-seminggu' | 'mingguan-full' | 'bulanan'>('mingguan-full');
  const [deliveryDays, setDeliveryDays] = useState<string[]>(['Senin', 'Rabu', 'Jumat']);
  const [selectedProgram, setSelectedProgram] = useState<ProgramType>(currentProgram);
  const [bowlsPerDay, setBowlsPerDay] = useState<number>(2); // 1 bowl (siang), 2 bowl (siang & malam)

  // Sub Plans Database
  const presetPlans = [
    {
      id: 'sub-grilled-protein',
      name: 'Grilled Chicken Protein Bowl 🥦',
      frequency: '3-kali-seminggu',
      program: 'cutting',
      totalBowls: 3,
      pricePerBowl: 32000,
      originalPricePerBowl: 32000,
      totalPrice: 88000,
      savings: 'Hemat Rp8.000 vs Beli Satuan! (~8% Off)',
      deliveryDays: ['Senin', 'Rabu', 'Jumat'],
      bullets: ['Dada Ayam Panggang Bumbu Lemon Garlic', 'Tinggi Protein & Rendah Lemak', 'Kirim Senin / Rabu / Jumat', 'Cocok Program Cutting & Diet Ketat']
    },
    {
      id: 'sub-teriyaki-combo',
      name: 'Teriyaki Chicken Bowl 🍱',
      frequency: 'paket-combo',
      program: 'maintenance',
      totalBowls: 2,
      pricePerBowl: 28000,
      originalPricePerBowl: 28000,
      totalPrice: 50000,
      savings: 'Hemat Rp6.000 vs Beli Satuan! (~11% Off)',
      deliveryDays: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
      bullets: ['Saus Teriyaki Low-Sugar Khas Jepang', 'Paha Ayam Fillet Panggang Juicy', 'Combo Porsi Siang & Malam', 'Energi Stabil Sepanjang Hari']
    },
    {
      id: 'sub-budget-daily',
      name: 'Budget Daily Chicken Bowl 🪙',
      frequency: 'mingguan-full',
      program: 'maintenance',
      totalBowls: 5,
      pricePerBowl: 20000,
      originalPricePerBowl: 20000,
      totalPrice: 90000,
      savings: 'Hemat Rp10.000 vs Beli Satuan! (10% Off)',
      deliveryDays: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
      bullets: ['Ayam Bumbu Kuning + Oseng Bayam Segar', 'Harga Terhemat Khusus Mahasiswa', 'Kirim Senin s/d Jumat', 'Gizi Terjaga, Dompet Aman']
    }
  ];

  const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  const toggleDay = (day: string) => {
    if (deliveryDays.includes(day)) {
      setDeliveryDays(deliveryDays.filter(d => d !== day));
    } else {
      setDeliveryDays([...deliveryDays, day]);
    }
  };

  // Custom dynamically calculated price
  const baseBowlPrice = 28000;
  const numDaysSelected = deliveryDays.length;
  const calculatedTotalBowls = numDaysSelected * bowlsPerDay * (frequency === 'bulanan' ? 4 : 1);
  
  // Dynamic Student Discount Multipliers
  let discountMultiplier = 1.0;
  if (frequency === '3-kali-seminggu') discountMultiplier = 0.92; // 8% off
  if (frequency === 'mingguan-full') discountMultiplier = 0.88; // 12% off
  if (frequency === 'bulanan') discountMultiplier = 0.82; // 18% off (ultimate student saver)

  const finalPricePerBowl = Math.round(baseBowlPrice * discountMultiplier);
  const calculatedTotalPrice = finalPricePerBowl * calculatedTotalBowls;
  const standardUnsavedPrice = baseBowlPrice * calculatedTotalBowls;
  const cashSaved = standardUnsavedPrice - calculatedTotalPrice;

  // Create customized WhatsApp checkout link for Subscription
  const handleCheckoutSubscription = (planName: string, totalPrice: number, totalBowls: number, days: string[], program: string) => {
    const formattedPhone = "6281295868724";
    const subIntro = `Halo Admin Kitchen BOWL UP!! 🥣💚
Saya ingin memesan PAKET LANGGANAN BULANAN/MINGGUAN Mahasiswa:

*STRUKTUR LANGGANAN YANG DIPILIH:*
- Paket Plan: ${planName}
- Target Nutrisi: ${program.toUpperCase()}
- Frekuensi: ${frequency === '3-kali-seminggu' ? '3x Seminggu' : frequency === 'mingguan-full' ? '6x Seminggu Full' : 'Bulanan Intensif'}
- Hari Pengantaran: [ ${days.join(', ')} ]
- Porsi Per Hari: ${bowlsPerDay} Bowl/Hari
- Total Pengiriman: ${totalBowls} bowl olahan ayam dalam periode ini

*RINCIAN DANA MAHASISWA:*
- Harga Per Piring Presisi: Rp${finalPricePerBowl.toLocaleString('id-ID')}
- Total Pembayaran Langganan: Rp${totalPrice.toLocaleString('id-ID')}
- Potongan Saku Mahasiswa: Rp${cashSaved > 0 ? cashSaved.toLocaleString('id-ID') : '0'} (Hemat Premium)

Mohon dikonfirmasikan nomor rekening / pembayaran e-wallet dan slot pre-ordered. Terima kasih!`;

    const encodedText = encodeURIComponent(subIntro);
    const waUrl = `https://wa.me/${formattedPhone}?text=${encodedText}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="subscription-planner-section">
      {/* 1. LEFT COLUMN: Preset Student Packages */}
      <div className="lg:col-span-7 flex flex-col gap-6" id="preset-packages-panel">
        <div className="bg-white border-3 border-black rounded-[32px] p-6 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]" id="presest-header-box">
          <h4 className="text-xl font-black text-slate-900 tracking-wide mb-2 flex items-center gap-2 uppercase font-display italic">
            <Percent className="w-5 h-5 text-orange-600 stroke-[3] animate-spin" />
            Paket Rekomendasi (Preset Mahasiswa)
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed font-bold">
            Pecinta olahraga dan mahasiswa menyukai paket rekomendasi di bawah ini karena menghemat pengeluaran per porsi dan menyajikan pasokan protein konsisten terukur AI harian.
          </p>
        </div>

        {/* List of presets card */}
        <div className="grid grid-cols-1 gap-4" id="preset-plans-list">
          {presetPlans.map((plan) => {
            const isMatch = plan.program === selectedProgram;
            return (
              <div 
                key={plan.id}
                className={`border-3 border-black rounded-3xl p-5 transition-all relative overflow-hidden bg-white ${
                  isMatch 
                    ? 'border-orange-500 bg-orange-50/20 shadow-[6px_6px_0px_0px_rgba(249,115,22,1)]' 
                    : 'border-black hover:border-orange-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.15)]'
                }`}
                id={`preset-card-${plan.id}`}
              >
                {/* Visual Ribbon if match */}
                {isMatch && (
                  <div className="absolute top-0 right-0 bg-orange-505 text-[#1a1a1a] bg-orange-500 font-black text-[9px] px-3.5 py-1 border-l-2 border-b-2 border-black uppercase tracking-wider">
                    REKOMENDASI AI!
                  </div>
                )}

                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-orange-950 bg-amber-200 border-2 border-black rounded-lg px-2.5 py-0.5 block w-fit">
                      {plan.frequency.replace('-', ' ')} • {plan.program.toUpperCase()}
                    </span>
                    <h5 className="font-black text-slate-900 text-sm mt-2 font-display">{plan.name}</h5>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <span className="text-slate-400 text-[10px] block line-through">Rp{(plan.totalBowls * (plan as any).originalPricePerBowl).toLocaleString('id-ID')}</span>
                    <span className="text-base font-black text-orange-600 block leading-tight">
                      Rp{plan.totalPrice.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <span className="text-[10px] font-black text-emerald-950 bg-emerald-100 border-2 border-black rounded-xl px-2.5 py-1.5 block w-fit mb-3 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
                    👉 Insentif Saku: {plan.savings}
                  </span>
                  
                  {/* Bullets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    {plan.bullets.map((bullet, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <Check className="w-4 h-4 text-emerald-600 stroke-[3] shrink-0" />
                        <span className="truncate">{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 border-t-2 border-black pt-4 mt-2">
                  <button
                    id={`wa-preset-btn-${plan.id}`}
                    type="button"
                    onClick={() => handleCheckoutSubscription(plan.name, plan.totalPrice, plan.totalBowls, (plan as any).deliveryDays, plan.program)}
                    className="w-full py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-white font-black uppercase tracking-wider text-xs rounded-xl transition-all flex items-center justify-center gap-2 border-2 border-black shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] active:translate-y-[1px]"
                  >
                    <MessageSquare className="w-4 h-4 text-white" />
                    Beli Paket via WhatsApp
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. RIGHT COLUMN: Interactive Custom Subscription Calculator */}
      <div className="lg:col-span-5 bg-slate-900 border-3 border-black rounded-[32px] p-6 text-white shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]" id="custom-subscription-calculator">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-orange-400 stroke-[3]" />
          <h4 className="font-extrabold text-white tracking-wide uppercase font-display text-sm">Custom Pre-Order Builder</h4>
        </div>
        <p className="text-xs text-slate-400 mb-6 leading-relaxed font-bold">
          Bebas tentukan hari pengantaran harian ke kos/kampus, tentukan porsi makan bergizi harian, dapatkan diskon berlangganan otomatis.
        </p>

        {/* Input Target Program Selector */}
        <div className="mb-5" id="custom-target-select">
          <label className="block text-[10px] font-black text-slate-450 uppercase tracking-widest mb-2 text-slate-400 animate-pulse">1. Program Gizi Utama</label>
          <div className="grid grid-cols-3 gap-2">
            {['cutting', 'maintenance', 'bulking'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setSelectedProgram(p as any)}
                className={`py-2 px-2 rounded-xl text-xs font-black uppercase tracking-wider text-center border-2 transition-all ${
                  selectedProgram === p
                    ? 'border-orange-500 bg-orange-550/25 bg-orange-500/10 text-orange-400 shadow-[2px_2px_0px_0px_rgba(234,88,12,1)]'
                    : 'border-slate-800 bg-slate-900 text-slate-500'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Frequency */}
        <div className="mb-5" id="custom-freq-select">
          <label className="block text-[10px] font-black text-slate-450 uppercase tracking-widest mb-2 text-slate-400">2. Siklus Periode</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: '3-kali-seminggu', label: '3x / Minggu' },
              { id: 'mingguan-full', label: 'Mingguan' },
              { id: 'bulanan', label: 'Bulanan (4 Mgu)' },
            ].map((freqOption) => (
              <button
                key={freqOption.id}
                type="button"
                onClick={() => setFrequency(freqOption.id as any)}
                className={`py-2 px-1 rounded-xl text-[10px] font-black uppercase tracking-wider text-center border-2 transition-all ${
                  frequency === freqOption.id
                    ? 'border-orange-500 bg-orange-550/25 bg-orange-500/10 text-orange-400 shadow-[2px_2px_0px_0px_rgba(234,88,12,1)]'
                    : 'border-slate-800 bg-slate-900 text-slate-500'
                }`}
              >
                {freqOption.label}
              </button>
            ))}
          </div>
        </div>

        {/* Delivery Days select */}
        <div className="mb-5" id="custom-days-select">
          <label className="block text-[10px] font-black text-slate-450 uppercase tracking-widest mb-2 text-slate-400">3. Pilih Hari Pengiriman ({deliveryDays.length} Hari)</label>
          <div className="grid grid-cols-3 gap-1.5">
            {daysOfWeek.map((day) => {
              const isSelected = deliveryDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-black uppercase tracking-wider text-center border-2 transition-all ${
                    isSelected
                      ? 'bg-amber-400 border-black text-slate-950 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bowls Per Day */}
        <div className="mb-6" id="custom-bowls-day-select">
          <label className="block text-[10px] font-black text-slate-450 uppercase tracking-widest mb-2 text-slate-400">4. Frekuensi Porsi Harian</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setBowlsPerDay(1)}
              className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wide transition-all border-2 ${
                bowlsPerDay === 1
                  ? 'border-orange-500 bg-orange-500/20 text-white shadow-[2px_2px_0px_0px_rgba(234,88,12,1)]'
                  : 'border-slate-800 bg-slate-900 text-slate-500'
              }`}
            >
              1 Piring / Hari
            </button>
            <button
              type="button"
              onClick={() => setBowlsPerDay(2)}
              className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wide transition-all border-2 ${
                bowlsPerDay === 2
                  ? 'border-orange-500 bg-orange-500/20 text-white shadow-[2px_2px_0px_0px_rgba(234,88,12,1)]'
                  : 'border-slate-800 bg-slate-900 text-slate-500'
              }`}
            >
              2 Piring / Hari
            </button>
          </div>
        </div>

        {/* WA booking trigger button */}
        <button
          id="custom-checkout-wa-btn"
          type="button"
          onClick={() => handleCheckoutSubscription('Paket Rekayasa Custom Mahasiswa', calculatedTotalPrice, calculatedTotalBowls, deliveryDays, selectedProgram)}
          disabled={deliveryDays.length === 0}
          className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${
            deliveryDays.length === 0
              ? 'bg-slate-800 text-slate-600 border-slate-700 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700 text-white shadow-emerald-600/10 hover:translate-y-[-1px] active:translate-y-[1px]'
          }`}
        >
          <ShoppingCart className="w-4 h-4 text-white" />
          Pre-Order Kustomisasi via WA
        </button>

        {deliveryDays.length === 0 && (
          <p className="text-[10px] text-red-400 text-center mt-2.5 font-bold uppercase tracking-wider">Harap pilih minimal satu hari pengiriman untuk pre-order.</p>
        )}
      </div>
    </div>
  );
}
