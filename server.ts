import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

// Enable standard CORS headers via a native lightweight middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

const PORT = 3000;

// Lazy-loaded Gemini AI client to prevent startup crash if the key is missing.
let aiClient: any = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not configured with a valid key. Using premium fallback AI text engine.");
    return null;
  }
  
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST API endpoint: AI-Driven Chicken Recommender (Portion & Coach Tips)
app.post("/api/gemini/recommend", async (req, res) => {
  try {
    const { profile, menuItem, calculatedMacros } = req.body;

    if (!profile || !menuItem || !calculatedMacros) {
      return res.status(400).json({ error: "Missing required parameters (profile, menuItem, calculatedMacros)." });
    }

    const { weight, height, age, gender, program } = profile;
    const { name: menuName } = menuItem;

    const prompt = `
      Judul Usaha: BOWL UP! (Multi-Olahan Ayam Bernutrisi Tinggi & Ekonomis untuk Mahasiswa).
      Pelanggan sedang memesan menu harian: "${menuName}".
      Profil Fisik & Target Pelanggan:
      - Jenis Kelamin: ${gender}
      - Berat Badan: ${weight} kg
      - Tinggi Badan: ${height} cm
      - Umur: ${age} tahun
      - Target Program: ${program.toUpperCase()} (Cutting / Bulking / Maintenance)
      
      Komposisi Porsi Terhitung Secara Saintifik untuk Menu Ini:
      - Karbohidrat Kompleks (Nasi Merah/Cokelat): ${calculatedMacros.riceGrams} gram
      - Protein Utama (Ayam Olahan Craft): ${calculatedMacros.chickenGrams} gram
      - Serat Alami (Sayur / Green Salad): ${calculatedMacros.saladGrams} gram
      - Tipe Dressing / Saus Pendamping: ${calculatedMacros.dressingType}
      - Total Estimasi Kalori Bowl Ini: ${calculatedMacros.caloriesPerBowl} kcal
      - Total Protein Bowl Ini: ${calculatedMacros.proteinPerBowl} gram
      
      Tolong buatlah satu paragraf analisis rekomendasi ahli gizi (Nutritionist Coach Coach) dalam bahasa Indonesia secara santun, ramah, persuasif, kokoh untuk mahasiswa yang aktif gym/olahraga.
      Isinya menjelaskan:
      1. Hubungan antara porsi takaran ayam (${calculatedMacros.chickenGrams}g) dan nasi (${calculatedMacros.riceGrams}g) ini dengan pencapaian program mereka yaitu "${program.toUpperCase()}".
      2. Berikan 1 tips kebugaran praktis mahasiswa (misal: hidrasi, jam makan sebelum kelas, atau istirahat tidur).
      Format output wajib string teks biasa non-markdown (hindari asterisk berlebihan atau tag html). Jawab secara ringkas (maksimal 120 kata). Kejutkan mereka dengan energi positif!
    `;

    const client = getGeminiClient();
    if (client) {
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });
      
      const text = response.text || "Rekomendasi porsi berhasil disesuaikan secara digital.";
      return res.json({ result: text.trim() });
    } else {
      // Premium handcrafted fallback responses based on high-accuracy nutrition rules
      let fallbackText = "";
      if (program === "cutting") {
        fallbackText = `Nutritionist Coach: Untuk mendukung program CUTTING kamu, porsi ${calculatedMacros.chickenGrams}g protein ayam ini telah dimaksimalkan demi menjaga massa otot kering, sementara karbohidrat kompleks dibatasi ke ${calculatedMacros.riceGrams}g agar pembakaran lemak tetap optimal. Jangan lupa minum air putih minimal 3 liter sehari selama kuliah untuk menahan nafsu makan palsu dan tingkatkan metabolisme sel tubuhmu!`;
      } else if (program === "bulking") {
        fallbackText = `Nutritionist Coach: Target BULKING kamu membutuhkan surplus kalori berkualitas. Porsi jumbo ${calculatedMacros.chickenGrams}g ayam olahan sehat dan tambahan karbohidrat kompleks ${calculatedMacros.riceGrams}g ini memberikan amunisi glikogen dan rantai asam amino esensial untuk pemulihan otot pasca-gym harianmu. Pastikan makan 1,5 jam sebelum kelas dimulai agar energi tetap full sepanjang hari!`;
      } else {
        fallbackText = `Nutritionist Coach: Tubuh bugar seimbang adalah kunci MAINTENANCE. Dengan porsi ideal ${calculatedMacros.chickenGrams}g ayam dan ${calculatedMacros.riceGrams}g karbohidrat kompleks, energi harian kamu akan terdistribusi rata tanpa fluktuasi gula darah. Tips praktis: lakukan jalan kaki santai 10 menit setelah makan siang di kampus untuk metabolisme tubuh yang lebih efisien!`;
      }
      return res.json({ result: fallbackText });
    }
  } catch (error: any) {
    console.error("API error in recommendation:", error);
    res.status(500).json({ error: error.message || "Failed to generate recommendation" });
  }
});

// REST API endpoint: QR Code Sustainability & Raw Material Tracking Simulation
app.post("/api/gemini/qr-sustainability", async (req, res) => {
  try {
    const { variantId, batchCode } = req.body;

    if (!variantId) {
      return res.status(400).json({ error: "Missing variantId." });
    }

    const prompt = `
      Buatkan rincian keberlanjutan (Sustainability & Traceability Info) singkat dalam bahasa Indonesia untuk kemasan produk BOWL UP! dengan id varian "${variantId}" dan kode batch "${batchCode || 'CCB-2026-X'}".
      Jelaskan secara transparan dalam format:
      1. Asal Ternak Ayam (e.g., dari peternakan lokal mitra mahasiswa di Bogor/Sleman Jawa Tengah yang bebas pestisida).
      2. Efisiensi Rantai Pasok (bagaimana model pre-order kami memotong sisa limbah makanan hingga 95%).
      3. Jenis Kemasan Ramah Lingkungan (e.g., kemasan terbuat dari serat tanaman/singkong ramah lingkungan yang hancur dalam 90 hari).
      
      Teks ini akan dibaca oleh mahasiswa yang sadar lingkungan. Tuliskan 3 info singkat di atas dalam bentuk string teks biasa terstruktur (tidak perlu list tebal, gunakan tanda hubung biasa). Maksimal 80 kata.
    `;

    const client = getGeminiClient();
    if (client) {
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          temperature: 0.5,
        }
      });
      return res.json({ result: (response.text || "").trim() });
    } else {
      const fallbackSustainability = `- Pasokan Ayam: 100% dipasok segar dari kemitraan peternak lokal Jawa Barat yang menerapkan metode bebas sisa antibiotik.\n- Efisiensi Rantai Pasok: Model pre-order BOWL UP! memangkas food waste harian bahan baku daging hingga di bawah 3%.\n- Eco Packaging: Kemasan Food-Grade terbuat dari bagas tebu (sugar cane bagasse) biodegradable yang dapat terurai alami dalam waktu kurang dari 90 hari tanpa menghasilkan limbah beracun.`;
      return res.json({ result: fallbackSustainability });
    }
  } catch (error: any) {
    console.error("API error in QR tracking:", error);
    res.status(500).json({ error: error.message || "Failed to fetch supply chain insight" });
  }
});

// Setup Vite Development or Production Server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode. Mounting Vite Dev middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode. Serving static assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BOWL UP! Server integrated on http://localhost:${PORT}`);
  });
}

startServer();
