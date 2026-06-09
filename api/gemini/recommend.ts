import { GoogleGenAI } from "@google/genai";

let aiClient: any = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") return null;
  if (!aiClient) aiClient = new GoogleGenAI({ apiKey });
  return aiClient;
}

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { profile, menuItem, calculatedMacros } = req.body;
    if (!profile || !menuItem || !calculatedMacros) {
      return res.status(400).json({ error: "Missing required parameters." });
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
      Komposisi Porsi:
      - Karbohidrat Kompleks: ${calculatedMacros.riceGrams} gram
      - Protein Utama (Ayam): ${calculatedMacros.chickenGrams} gram
      - Serat Alami (Sayur): ${calculatedMacros.saladGrams} gram
      - Dressing: ${calculatedMacros.dressingType}
      - Total Kalori Bowl: ${calculatedMacros.caloriesPerBowl} kcal
      - Total Protein Bowl: ${calculatedMacros.proteinPerBowl} gram
      Buatlah satu paragraf analisis rekomendasi ahli gizi dalam bahasa Indonesia. Maksimal 120 kata, teks biasa tanpa markdown.
    `;

    const client = getGeminiClient();
    if (client) {
      const response = await client.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
        config: { temperature: 0.7 },
      });
      return res.json({ result: (response.text || "").trim() });
    }

    let fallback = "";
    if (program === "cutting") {
      fallback = `Nutritionist Coach: Untuk mendukung program CUTTING kamu, porsi ${calculatedMacros.chickenGrams}g protein ayam ini telah dimaksimalkan demi menjaga massa otot kering, sementara karbohidrat kompleks dibatasi ke ${calculatedMacros.riceGrams}g agar pembakaran lemak tetap optimal. Minum air putih minimal 3 liter sehari!`;
    } else if (program === "bulking") {
      fallback = `Nutritionist Coach: Target BULKING kamu membutuhkan surplus kalori berkualitas. Porsi ${calculatedMacros.chickenGrams}g ayam dan ${calculatedMacros.riceGrams}g karbohidrat kompleks memberikan amunisi glikogen untuk pemulihan otot pasca-gym. Makan 1,5 jam sebelum kelas!`;
    } else {
      fallback = `Nutritionist Coach: Tubuh bugar seimbang adalah kunci MAINTENANCE. Dengan porsi ${calculatedMacros.chickenGrams}g ayam dan ${calculatedMacros.riceGrams}g karbohidrat kompleks, energi harian terdistribusi rata. Jalan kaki 10 menit setelah makan siang untuk metabolisme optimal!`;
    }
    return res.json({ result: fallback });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to generate recommendation" });
  }
}
