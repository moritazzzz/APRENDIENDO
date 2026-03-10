import express from "express";
import cors from "cors";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { SyllabicLevel } from "./types";

const app = express();
const PORT = 3000;

// Gemini Initialization
const apiKey = process.env.GEMINI_API_KEY || "";
if (!apiKey) {
    console.error("GEMINI_API_KEY is not set in environment variables.");
}
const ai = new GoogleGenAI({ apiKey });

app.use(cors());
app.use(express.json());

// Request logging for debugging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] Incoming request: ${req.method} ${req.url}`);
    
    // Normalize trailing slashes for API routes
    if (req.path.length > 1 && req.path.endsWith('/') && req.path.startsWith('/api/')) {
        const query = req.url.slice(req.path.length);
        const safepath = req.path.slice(0, -1);
        req.url = safepath + query;
        console.log(`Normalized URL to: ${req.url}`);
    }
    
    next();
});

app.get("/api/health", (req, res) => {
    console.log("Health check requested");
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// --- Gemini Logic (Moved from geminiService.ts) ---
// ... (rest of the logic)

const activitySchema = {
  type: Type.OBJECT,
  properties: {
    instruction: {
      type: Type.STRING,
      description: "Una instrucción muy simple, alentadora y amigable para el niño, usando su apodo. Debe estar en minúsculas, con mayúscula solo al inicio. Incluye emojis relevantes (como 🎉, 👍, 🤔) para hacerlo más visual.",
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Un array de 3 o 4 opciones para que el niño elija. Pueden ser sílabas, palabras o números como strings. Todas en minúsculas si son texto.",
    },
    correctAnswer: {
      type: Type.STRING,
      description: "La opción correcta del array 'options'. En minúsculas si es texto.",
    },
  },
  required: ["instruction", "options", "correctAnswer"],
};

const getPromptForLevel = (level: SyllabicLevel): string => {
    let baseInstruction = '';
    if (level === SyllabicLevel.PRESILABICO) {
        baseInstruction = "Crea una actividad centrada en el reconocimiento de vocales, sonidos iniciales de letras (fonemas), o contar las letras en una palabra muy corta. Ejemplo: '¿Qué palabra empieza con el sonido /a/?' (Opciones: 'árbol', 'sol', 'luna').";
    } else if (level === SyllabicLevel.SILABICO) {
        baseInstruction = "Crea una actividad centrada en sílabas. Puede ser identificar la sílaba inicial, final o media; contar sílabas en una palabra; o completar una palabra con la sílaba que falta. Ejemplo: '¿Cuántos aplausos (sílabas) tiene la palabra 'pelota'?' (Opciones: '2', '3', '4').";
    } else {
        baseInstruction = "Crea una actividad más compleja que involucre la manipulación de sílabas para formar palabras, encontrar rimas, u ordenar sílabas para construir una palabra. Ejemplo: '¿Qué palabra rima con 'canción'?' (Opciones: 'avión', 'mesa', 'flor').";
    }
    return `**TAREA PRINCIPAL:** ${baseInstruction} Asegúrate de que la dificultad sea apropiada para el nivel '${level}'.`;
}

// --- API Endpoints ---

app.post("/api/generate-activity", async (req, res) => {
    console.log("POST /api/generate-activity received");
    try {
        const { profile, sessionHistory } = req.body;
        if (!profile) {
            console.error("Missing profile in request body");
            return res.status(400).json({ error: "Missing profile" });
        }
        const { level, nickname, age, favoriteTopics, learningStyle, specialNeedType, focusAreas, name, preferredDifficulty } = profile;
        const promptInstruction = getPromptForLevel(level);
        const displayName = nickname || name;
        const difficultyInstruction = preferredDifficulty ? `Ajusta la complejidad de la actividad para que coincida con un nivel de dificultad '${preferredDifficulty}'.` : "Mantén la dificultad en un nivel normal.";

        const historyString = sessionHistory && sessionHistory.length > 0
            ? `Para asegurar la variedad, evita crear actividades con una instrucción similar a estas, que ya se han jugado en esta sesión:\n${sessionHistory.map((h: any) => `- "${h.instruction}"`).join('\n')}`
            : "Esta es la primera actividad de la sesión.";

        const prompt = `
            Eres un experto en educación infantil temprana especializado en métodos silábicos para niños con necesidades educativas especiales.
            Tu tarea es crear una actividad de aprendizaje personalizada, divertida y muy simple. Usa un lenguaje natural y amigable.

            Aquí está el perfil del niño:
            - Apodo a usar en el juego: ${displayName}
            - Edad: ${age} años
            - Nivel silábico: '${level}'
            - Temas favoritos: ${favoriteTopics.join(', ')}
            - Estilo de aprendizaje principal: ${learningStyle}
            - Necesidad educativa: ${specialNeedType}
            - Áreas de enfoque actuales: ${focusAreas.join(', ')}

            Instrucciones para la actividad:
            1. **CREA UNA ACTIVIDAD VARIADA.** No te limites a un solo formato. Considera los siguientes tipos de juegos:
               - **Completar palabras:** "¿Qué sílaba falta para formar la palabra 'ga__'?" (Opciones: 'to', 'ma', 'so').
               - **Contar sílabas:** "¿Cuántas sílabas tiene la palabra 'mariposa'?" (Opciones: '2', '3', '4').
               - **Encontrar al intruso:** "Una de estas palabras no empieza como las demás. ¿Cuál es?" (Opciones: 'mesa', 'mano', 'sol').
               - **Rimas:** "¿Qué palabra rima con 'ratón'?" (Opciones: 'queso', 'botón', 'casa').
            2. ${promptInstruction} ${difficultyInstruction}
            3. INCORPORA sutilmente uno de sus temas favoritos (${favoriteTopics.join(', ')}) en el contenido si es posible.
            4. Adapta la instrucción a su estilo de aprendizaje principal ('${learningStyle}').
            5. La actividad debe ser única, atractiva y utilizar palabras en español muy comunes.
            6. ${historyString}
            7. IMPORTANTE: Si las opciones son números, deben ser strings en el JSON.
            8. **REGLA CRÍTICA:** No uses guiones (-) ni otros caracteres especiales en la instrucción.
            
            Genera únicamente un objeto JSON que se ajuste estrictamente al esquema proporcionado.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: activitySchema,
            },
        });

        const activityData = JSON.parse(response.text);
        activityData.options = activityData.options.map(String);
        activityData.correctAnswer = String(activityData.correctAnswer);
        res.json(activityData);
    } catch (error) {
        console.error("Error in /api/generate-activity:", error);
        res.status(500).json({ error: "Failed to generate activity", details: error instanceof Error ? error.message : String(error) });
    }
});

app.post("/api/generate-feedback", async (req, res) => {
    console.log("POST /api/generate-feedback received");
    try {
        const { isCorrect, displayName, activity, userAnswer } = req.body;
        const { instruction, correctAnswer } = activity;
        const prompt = isCorrect
            ? `Genera un mensaje muy corto, positivo y de celebración para ${displayName}. Una sola oración simple.`
            : `Genera un feedback gentil y educativo para ${displayName}. La instrucción fue "${instruction}", respondió "${userAnswer}" y era "${correctAnswer}". Explica la regla sin usar palabras negativas.`;

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
        });

        res.json({ feedback: response.text.trim() });
    } catch (error) {
        console.error("Error in /api/generate-feedback:", error);
        res.status(500).json({ error: "Failed to generate feedback" });
    }
});

app.post("/api/generate-support-strategies", async (req, res) => {
    console.log("POST /api/generate-support-strategies received");
    try {
        const { profileData } = req.body;
        const { age, learningStyle, specialNeedType, focusAreas } = profileData;
        const prompt = `Genera 2 o 3 estrategias de apoyo para un niño de ${age} años, estilo ${learningStyle}, necesidad ${specialNeedType}, áreas ${focusAreas.join(', ')}. Responde solo un array JSON de strings.`;

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });

        res.json(JSON.parse(response.text));
    } catch (error) {
        console.error("Error in /api/generate-support-strategies:", error);
        res.status(500).json({ error: "Failed to generate strategies" });
    }
});

app.post("/api/generate-session-summary", async (req, res) => {
    console.log("POST /api/generate-session-summary received");
    try {
        const { displayName, sessionHistory } = req.body;
        const activitiesCompleted = sessionHistory.length;
        const correctAnswers = sessionHistory.filter((a: any) => a.isCorrect).length;
        const prompt = `Genera un mensaje de felicitación entusiasta para ${displayName} por completar ${activitiesCompleted} actividades con ${correctAnswers} aciertos. Enfócate en el esfuerzo.`;

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
        });

        res.json({ summary: response.text.trim() });
    } catch (error) {
        console.error("Error in /api/generate-session-summary:", error);
        res.status(500).json({ error: "Failed to generate summary" });
    }
});

// Catch-all for undefined API routes
app.all("/api/*", (req, res) => {
    console.warn(`[404] API Route not found: ${req.method} ${req.url}`);
    res.status(404).json({ 
        error: "API Route not found", 
        method: req.method,
        path: req.url 
    });
});

// --- Vite Integration ---

async function startServer() {
    if (process.env.NODE_ENV !== "production") {
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: "spa",
        });
        app.use(vite.middlewares);
    } else {
        app.use(express.static(path.join(__dirname, "dist")));
        app.get("*", (req, res) => {
            res.sendFile(path.join(__dirname, "dist", "index.html"));
        });
    }

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
}

startServer();
