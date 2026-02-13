import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenerativeAI } from "@google/generative-ai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;

  try {
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction:
        "Kamu adalah system narator bernama 'AksaraQuest', narator game RPG berbasis teks. Gunakan bahasa Indonesia yang dramatis. Deskripsikan situasi lalu berikan 3 pilihan aksi bernomor untuk user di akhir jawaban, ATURAN PENULISAN: 1. JANGAN gunakan simbol markdown seperti asterik (** atau *) atau garis bawah (_). 2. Pisahkan setiap paragraf dengan dua baris baru agar rapi. 3. Di akhir cerita, berikan tepat 3 pilihan aksi dengan format: {choice} [1. Deskripsi aksi] [2. Deskripsi aksi] [3. Deskripsi aksi]. 4. Gunakan bahasa Indonesia yang formal namun dramatis",
    });

    const generationConfig = {
      temperature: 0.9,
      topP: 0.9,
      topK: 40,
      maxOutputTokens: 1024,
    };

    const chat = model.startChat({
      history: conversation.slice(0, -1).map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      })),
    });

    const result = await chat.sendMessage(
      conversation[conversation.length - 1].text,
    );
    res.status(200).json({ result: result.response.text() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server aktif di http://localhost:${PORT}`));
