import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;
const API_KEY = process.env.GOOGLE_API_KEY;

if (!API_KEY) {
  console.error("Defina a variável de ambiente GOOGLE_API_KEY com sua chave!");
  process.exit(1);
}

app.post('/gerar-site', async (req, res) => {
  const { historico } = req.body;

  if (!Array.isArray(historico) || historico.length === 0) {
    return res.status(400).json({ error: "Histórico inválido ou vazio" });
  }

  // Converter o histórico para o formato esperado pelo Gemini API:
  // Cada mensagem vira um objeto com role (user/model) e parts com texto
  const contents = historico.map(msg => ({
    role: msg.role === 'bot' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: errorText });
    }

    const data = await response.json();

    let generatedText = "";
    if (data.candidates?.length > 0) {
      const parts = data.candidates[0].content?.parts || [];
      generatedText = parts.map(p => p.text).join("\n");
    }

    res.json({ code: generatedText });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Backend rodando em http://localhost:${PORT}`);
});
