/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Utensils, Flame, Leaf, Plus, ShoppingCart } from 'lucide-react';

interface Bowl {
  id: string;
  emoji: string;
  name: string;
  tag: string;
  tagBg: string;
  tagText: string;
  program: string;
  programBg: string;
  programText: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  chickenGrams: number;
  riceGrams: number;
  saladGrams: number;
  price: number;
  highlight: boolean;
  image: string;
}

const MENU_BOWLS: Bowl[] = [
  {
    id: 'grilled-protein',
    emoji: '🍗',
    name: 'Grilled Chicken Protein Bowl',
    tag: 'HIGH PROTEIN',
    tagBg: 'bg-indigo-100',
    tagText: 'text-indigo-700',
    program: 'Cutting & Maintenance',
    programBg: 'bg-orange-100',
    programText: 'text-orange-700',
    description: 'Dada ayam panggang bebas kulit dengan rempah lemon garlic, nasi merah organik, dan brokoli kukus segar. Tinggi protein murni, rendah lemak — pilihan utama program cutting.',
    calories: 440,
    protein: 46,
    carbs: 30,
    fat: 8,
    chickenGrams: 150,
    riceGrams: 100,
    saladGrams: 120,
    price: 32000,
    highlight: false,
    image: '/images/grilled-chicken-protein-bowl.png',
  },
  {
    id: 'teriyaki',
    emoji: '🍱',
    name: 'Teriyaki Chicken Bowl',
    tag: 'BALANCED',
    tagBg: 'bg-amber-100',
    tagText: 'text-amber-700',
    program: 'Maintenance',
    programBg: 'bg-emerald-100',
    programText: 'text-emerald-700',
    description: 'Paha ayam fillet panggang berlumur saus teriyaki rendah gula khas Jepang. Keseimbangan sempurna antara cita rasa autentik dan nilai gizi harian yang stabil.',
    calories: 520,
    protein: 32,
    carbs: 58,
    fat: 12,
    chickenGrams: 130,
    riceGrams: 150,
    saladGrams: 80,
    price: 28000,
    highlight: false,
    image: '/images/teriyaki-chicken-bowl.png',
  },
  {
    id: 'sambal-matah',
    emoji: '🌶️',
    name: 'Sambal Matah Chicken Bowl',
    tag: 'LOCAL FLAVOR',
    tagBg: 'bg-red-100',
    tagText: 'text-red-700',
    program: 'Cutting & Maintenance',
    programBg: 'bg-orange-100',
    programText: 'text-orange-700',
    description: 'Ayam suwir bumbu Bali — serai, daun jeruk, dan cabai rawit segar tanpa pengawet. Kaya antioksidan alami dari sambal matah otentik, khas cita rasa Nusantara.',
    calories: 480,
    protein: 34,
    carbs: 50,
    fat: 11,
    chickenGrams: 120,
    riceGrams: 140,
    saladGrams: 90,
    price: 27000,
    highlight: false,
    image: '/images/sambal-matah-chicken-bowl.png',
  },
  {
    id: 'double-bulk',
    emoji: '💪',
    name: 'Double Chicken Bulk Bowl',
    tag: 'BEST SELLER',
    tagBg: 'bg-orange-500',
    tagText: 'text-white',
    program: 'Bulking',
    programBg: 'bg-red-100',
    programText: 'text-red-700',
    description: 'Double dada ayam panggang + 2 butir telur rebus protein extra, nasi merah porsi besar. Dirancang khusus untuk memaksimalkan massa otot dan surplus kalori bersih.',
    calories: 820,
    protein: 88,
    carbs: 72,
    fat: 22,
    chickenGrams: 250,
    riceGrams: 200,
    saladGrams: 60,
    price: 45000,
    highlight: true,
    image: '/images/double-chicken-bulk-bowl.png',
  },
  {
    id: 'lemon-herb-detox',
    emoji: '🌿',
    name: 'Lemon Herb Detox Bowl',
    tag: 'LOW CALORIE',
    tagBg: 'bg-emerald-100',
    tagText: 'text-emerald-700',
    program: 'Cutting',
    programBg: 'bg-orange-100',
    programText: 'text-orange-700',
    description: 'Dada ayam kukus marinasi lemon segar, thyme, dan rosemary. Disajikan di atas campuran quinoa merah dan selada hijau organik. Ideal untuk hari defisit kalori ringan.',
    calories: 370,
    protein: 38,
    carbs: 22,
    fat: 9,
    chickenGrams: 130,
    riceGrams: 80,
    saladGrams: 150,
    price: 35000,
    highlight: false,
    image: '/images/lemon-herb-detox-bowl.png',
  },
  {
    id: 'budget-daily',
    emoji: '🥣',
    name: 'Budget Daily Chicken Bowl',
    tag: 'HEMAT',
    tagBg: 'bg-teal-100',
    tagText: 'text-teal-700',
    program: 'Maintenance',
    programBg: 'bg-emerald-100',
    programText: 'text-emerald-700',
    description: 'Pilihan cerdas kantong mahasiswa! Ayam panggang bumbu kuning rumahan, nasi putih pulen, dan oseng bayam segar. Gizi harian terjaga tanpa menguras dompet — cocok dimakan setiap hari.',
    calories: 295,
    protein: 20,
    carbs: 34,
    fat: 7,
    chickenGrams: 80,
    riceGrams: 90,
    saladGrams: 65,
    price: 20000,
    highlight: false,
    image: '/images/budget-daily-chicken-bowl.png',
  },
];

interface OurBowlsProps {
  onAddToTracker: (name: string, calories: number, protein: number, carbs: number, fat: number) => void;
}

export default function OurBowls({ onAddToTracker }: OurBowlsProps) {
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleAdd = (bowl: Bowl) => {
    onAddToTracker(bowl.name, bowl.calories, bowl.protein, bowl.carbs, bowl.fat);
    setAddedId(bowl.id);
    setTimeout(() => setAddedId(null), 2000);
  };

  const formatPrice = (p: number) =>
    'Rp ' + p.toLocaleString('id-ID');

  return (
    <div className="space-y-8" id="our-bowls-section">

      {/* Header */}
      <div className="bg-white border-3 border-black rounded-[32px] p-6 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="p-4 bg-orange-500 rounded-2xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] shrink-0">
          <Utensils className="w-8 h-8 text-white" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter uppercase font-display italic">
              Our <span className="text-orange-600">Bowls</span>
            </h2>
            <span className="text-[9px] font-black bg-emerald-500 text-black px-3 py-1 rounded-full border border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] uppercase tracking-widest">
              6 Menu Tersedia
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-semibold max-w-2xl">
            Setiap bowl dirancang oleh nutritionist kami dengan takaran gizi presisi — kalori, protein, karbohidrat, dan lemak terukur. Pilih sesuai program fitness kamu.
          </p>
        </div>
      </div>

      {/* Bowl grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {MENU_BOWLS.map((bowl) => (
          <div
            key={bowl.id}
            className={`bg-white border-3 border-black rounded-[28px] overflow-hidden shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] flex flex-col relative ${
              bowl.highlight ? 'ring-4 ring-orange-500 ring-offset-2' : ''
            }`}
          >
            {/* Card header strip */}
            <div className="bg-slate-950 px-5 pt-5 pb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{bowl.emoji}</span>
                <div>
                  <h3 className="font-black text-white text-sm leading-tight tracking-tight">{bowl.name}</h3>
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border border-black mt-1.5 inline-block ${bowl.tagBg} ${bowl.tagText}`}>
                    {bowl.tag}
                  </span>
                </div>
              </div>
              {bowl.highlight && (
                <div className="bg-orange-500 text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-full border border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] shrink-0">
                  ⭐ POPULER
                </div>
              )}
            </div>

            {/* Bowl image */}
            <div className="relative w-full h-44 overflow-hidden bg-slate-100 border-b-2 border-black">
              <img
                src={bowl.image}
                alt={bowl.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement | null;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <div
                className="absolute inset-0 items-center justify-center bg-slate-100 text-6xl"
                style={{ display: 'none' }}
              >
                {bowl.emoji}
              </div>
            </div>

            <div className="p-5 flex flex-col flex-1 gap-4">
              {/* Description */}
              <p className="text-[11px] text-slate-600 leading-relaxed font-semibold">
                {bowl.description}
              </p>

              {/* Nutrition grid */}
              <div>
                <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Nilai Gizi per Porsi</span>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-orange-50 border-2 border-black rounded-xl p-2">
                    <Flame className="w-3 h-3 text-orange-500 mx-auto mb-0.5" />
                    <span className="block text-[7px] text-slate-400 uppercase font-black">Kalori</span>
                    <span className="text-sm font-black text-orange-600 font-mono">{bowl.calories}</span>
                    <span className="block text-[7px] text-slate-400 font-bold">kcal</span>
                  </div>
                  <div className="bg-indigo-50 border-2 border-black rounded-xl p-2">
                    <span className="block text-[8px] font-black text-indigo-400 mb-0.5">💪</span>
                    <span className="block text-[7px] text-slate-400 uppercase font-black">Protein</span>
                    <span className="text-sm font-black text-indigo-600 font-mono">{bowl.protein}</span>
                    <span className="block text-[7px] text-slate-400 font-bold">gram</span>
                  </div>
                  <div className="bg-amber-50 border-2 border-black rounded-xl p-2">
                    <span className="block text-[8px] font-black text-amber-500 mb-0.5">🌾</span>
                    <span className="block text-[7px] text-slate-400 uppercase font-black">Karbo</span>
                    <span className="text-sm font-black text-amber-600 font-mono">{bowl.carbs}</span>
                    <span className="block text-[7px] text-slate-400 font-bold">gram</span>
                  </div>
                  <div className="bg-emerald-50 border-2 border-black rounded-xl p-2">
                    <Leaf className="w-3 h-3 text-emerald-500 mx-auto mb-0.5" />
                    <span className="block text-[7px] text-slate-400 uppercase font-black">Lemak</span>
                    <span className="text-sm font-black text-emerald-600 font-mono">{bowl.fat}</span>
                    <span className="block text-[7px] text-slate-400 font-bold">gram</span>
                  </div>
                </div>
              </div>

              {/* Ingredient breakdown */}
              <div className="bg-slate-50 border-2 border-black rounded-2xl p-3">
                <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Komposisi Bahan</span>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-600">🍗 Ayam pilihan CCB</span>
                    <span className="text-[10px] font-black text-orange-600 font-mono bg-orange-100 px-2 py-0.5 rounded border border-black">{bowl.chickenGrams}g</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-600">🍚 Nasi merah organik</span>
                    <span className="text-[10px] font-black text-amber-700 font-mono bg-amber-100 px-2 py-0.5 rounded border border-black">{bowl.riceGrams}g</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-600">🥬 Sayur & greens</span>
                    <span className="text-[10px] font-black text-emerald-700 font-mono bg-emerald-100 px-2 py-0.5 rounded border border-black">{bowl.saladGrams}g</span>
                  </div>
                </div>
              </div>

              {/* Program badge + price row */}
              <div className="flex items-center justify-between mt-auto">
                <div className="flex flex-col gap-1">
                  <span className={`text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border border-black ${bowl.programBg} ${bowl.programText}`}>
                    {bowl.program}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[8px] text-slate-400 font-bold uppercase tracking-wider">Harga</span>
                  <span className="text-lg font-black text-slate-900 font-mono">{formatPrice(bowl.price)}</span>
                </div>
              </div>

              {/* Add to tracker button */}
              <button
                type="button"
                onClick={() => handleAdd(bowl)}
                className={`w-full py-2.5 px-4 rounded-xl font-black uppercase text-[10px] tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] active:translate-y-[1px] transition-all flex items-center justify-center gap-2 ${
                  addedId === bowl.id
                    ? 'bg-emerald-500 text-white'
                    : 'bg-orange-500 hover:bg-orange-600 text-slate-950'
                }`}
              >
                {addedId === bowl.id
                  ? <><span>✓</span> Tercatat di Tracker!</>
                  : <><Plus className="w-3.5 h-3.5 stroke-[3]" /> Catat ke Nutrition Tracker</>
                }
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order CTA footer */}
      <div className="bg-slate-950 text-white border-3 border-black rounded-[28px] p-6 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] flex flex-col md:flex-row items-center justify-between gap-5">
        <div>
          <h4 className="font-black text-xl text-white uppercase tracking-tight font-display italic mb-1">
            Pre-order sekarang via WhatsApp
          </h4>
          <p className="text-xs text-slate-400 font-semibold">
            Sistem pre-order harian menekan food waste hingga 95%. Pesan sebelum jam 09.00 untuk pengiriman siang.
          </p>
        </div>
        <a
          href="https://wa.me/6281295868724"
          target="_blank"
          rel="noreferrer"
          className="shrink-0 bg-green-500 hover:bg-green-600 text-white px-6 py-3.5 rounded-2xl font-black uppercase tracking-wider text-sm transition-all flex items-center gap-2.5 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px]"
        >
          <ShoppingCart className="w-4 h-4" />
          Pesan Sekarang
        </a>
      </div>
    </div>
  );
}
