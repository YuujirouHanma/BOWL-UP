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
    const { variantId, batchCode } = req.body;
    if (!variantId) return res.status(400).json({ error: "Missing variantId." });

    const prompt = `
      Buatkan rincian keberlanjutan singkat dalam bahasa Indonesia untuk kemasan produk BOWL UP! dengan id varian "${variantId}" dan kode batch "${batchCode || "CCB-2026-X"}".
      Format: 3 poin dengan tanda hubung. Maksimal 80 kata. Teks biasa tanpa markdown.
      1. Asal Ternak Ayam
      2. Efisiensi Rantai Pasok
      3. Jenis Kemasan Ramah Lingkungan
    `;

    const client = getGeminiClient();
    if (client) {
      const response = await client.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
        config: { temperature: 0.5 },
      });
      return res.json({ result: (response.text || "").trim() });
    }

    const fallback = `- Pasokan Ayam: 100% dipasok segar dari kemitraan peternak lokal Jawa Barat yang menerapkan metode bebas antibiotik.\n- Efisiensi Rantai Pasok: Model pre-order BOWL UP! memangkas food waste harian hingga di bawah 3%.\n- Eco Packaging: Kemasan Food-Grade dari bagas tebu (sugar cane bagasse) biodegradable yang terurai dalam 90 hari.`;
    return res.json({ result: fallback });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to fetch supply chain insight" });
  }
}
