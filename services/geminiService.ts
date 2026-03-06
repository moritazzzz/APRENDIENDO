
import { GoogleGenAI, Type } from "@google/genai";
import type { Activity, UserProfile, SessionActivityRecord } from '../types';
import { FocusArea } from '../types';

// Safely access process.env to avoid ReferenceError in environments where process is not defined
const getApiKey = (): string => {
    try {
        return (typeof process !== 'undefined' && process.env && process.env.API_KEY) || "";
    } catch (e) {
        return "";
    }
};

const apiKey = getApiKey();

if (!apiKey) {
    console.error("API_KEY environment variable not set. Gemini services will fail.");
}

// Initialize with a fallback to prevent app crash on load if key is missing.
// Real requests will fail gracefully later if the key is invalid.
const ai = new GoogleGenAI({ apiKey: apiKey || "fallback_key" });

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

import { SyllabicLevel } from '../types';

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


export const generateActivity = async (profile: UserProfile, sessionHistory?: SessionActivityRecord[]): Promise<Activity> => {
  const { level, nickname, age, favoriteTopics, learningStyle, specialNeedType, focusAreas, name, preferredDifficulty } = profile;
  const promptInstruction = getPromptForLevel(level);
  const displayName = nickname || name;
  const difficultyInstruction = preferredDifficulty ? `Ajusta la complejidad de la actividad para que coincida con un nivel de dificultad '${preferredDifficulty}'.` : "Mantén la dificultad en un nivel normal.";


  const historyString = sessionHistory && sessionHistory.length > 0
    ? `Para asegurar la variedad, evita crear actividades con una instrucción similar a estas, que ya se han jugado en esta sesión:
${sessionHistory.map(h => `- "${h.instruction}"`).join('\n')}`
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
    3. INCORPORA sutilmente uno de sus temas favoritos (${favoriteTopics.join(', ')}) en el contenido si es posible. Por ejemplo, si le gustan los 'dinosaurios', usa sílabas o palabras como 'di-no', 'co-la', 're-x'.
    4. Adapta la instrucción a su estilo de aprendizaje principal ('${learningStyle}'):
       - Visual: Usa un lenguaje muy descriptivo, enfócate en colores, formas o detalles visuales.
       - Auditivo: Céntrate en los sonidos, las rimas, el ritmo de las palabras o preguntas sobre lo que se escucha.
       - Lectura/Escritura: El enfoque principal. Asegúrate de que la actividad se centre en la formación de palabras o el reconocimiento de letras.
       - Social: Incluye una pequeña instrucción para interactuar con alguien cercano, como "Pregúntale a mamá..." o "Muéstrale a papá...".
       - Individual: Mantén la instrucción centrada únicamente en la interacción del niño con la pantalla.
    5. La actividad debe ser única, atractiva y utilizar palabras en español muy comunes.
    6. ${historyString}
    7. IMPORTANTE: Si las opciones son números (como en el conteo de sílabas), deben ser strings en el JSON (ej: "3" en lugar de 3). Todo el texto generado (instrucciones, opciones de texto) debe estar en minúsculas, excepto por la primera letra de la instrucción, que debe ser mayúscula.
    8. **REGLA CRÍTICA:** No uses guiones (-) ni otros caracteres especiales en la instrucción que puedan hacer que el motor de texto a voz deletree la palabra. Escribe frases conversacionales y fluidas.
    
    Genera únicamente un objeto JSON que se ajuste estrictamente al esquema proporcionado. No incluyas texto adicional ni markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: activitySchema,
      },
    });

    const activityData = JSON.parse(response.text);
    // Ensure all options are strings, just in case the model returns a number
    activityData.options = activityData.options.map(String);
    activityData.correctAnswer = String(activityData.correctAnswer);
    return activityData as Activity;
  } catch (error) {
    console.error("Gemini API Error (generateActivity):", error);
    throw new Error("Failed to generate activity from Gemini.");
  }
};

export const generateFeedback = async (isCorrect: boolean, displayName: string, activity: Activity, userAnswer: string): Promise<string> => {
    const { instruction, correctAnswer } = activity;
    const prompt = isCorrect
      ? `
        Eres un experto en educación infantil temprana, especializado en refuerzo positivo.
        Un niño llamado ${displayName} acaba de responder correctamente.
        Genera un mensaje muy corto, positivo y de celebración para ${displayName}.
        Usa exclamaciones y palabras entusiastas. Ejemplo: "¡Genial, ${displayName}!", "¡Lo hiciste súper bien!".
        Mantén el mensaje en una sola oración simple y amigable, comenzando con mayúscula. No añadas nada más.
      `
      : `
        Eres un psicopedogo experto en aprendizaje silábico para niños. Eres extremadamente gentil, positivo y sabes cómo convertir un error en un momento de aprendizaje divertido.

        Un niño llamado ${displayName} ha elegido una respuesta.
        - La instrucción fue: "${instruction}"
        - Su respuesta fue: "${userAnswer}"
        - La respuesta correcta era: "${correctAnswer}"

        Tu tarea es crear un mensaje de feedback que le enseñe la regla subyacente de forma muy simple.

        **REGLAS ESTRICTAS:**
        1.  **NUNCA uses palabras negativas** como "incorrecto", "mal", "error" o "no".
        2.  **COMIENZA SIEMPRE con una frase positiva y corta**, como "¡Casi lo logras!", "¡Buen intento!" o "¡Estuviste muy cerca!".
        3.  **EXPLICA LA REGLA en UNA SOLA ORACIÓN SIMPLE.** Enfócate en el sonido o la sílaba. Por ejemplo, "Recuerda, la palabra 'sol' empieza con el sonido 'sss'."
        4.  **TERMINA mencionando la respuesta correcta** de forma alentadora.
        5.  **SÉ MUY BREVE.** El mensaje total debe ser de una o dos oraciones como máximo.

        ---
        **Ejemplo 1:**
        - Instrucción: "Encuentra la palabra que empieza con la sílaba 'pe'"
        - Respuesta del niño: "mesa"
        - Respuesta correcta: "pelota"
        - **Feedback IDEAL generado:** "¡Casi! 'Mesa' empieza con 'me'. La correcta es 'pelota', que empieza con el sonido 'pe'. ¡Vamos a la siguiente!"

        **Ejemplo 2:**
        - Instrucción: "¿Qué sílaba falta en 'ga__?' para formar la palabra 'gato'"
        - Respuesta del niño: "ma"
        - Respuesta correcta: "to"
        - **Feedback IDEAL generado:** "¡Estuviste cerca! Para formar la palabra 'gato', necesitamos la sílaba 'to' para que suene 'ga-to'."

        **Ejemplo 3:**
        - Instrucción: "Toca la imagen que rima con 'queso'"
        - Respuesta del niño: "gato"
        - Respuesta correcta: "hueso"
        - **Feedback IDEAL generado:** "¡Buen intento! Recuerda que las palabras que riman terminan con el mismo sonido. 'Hueso' termina como 'queso'."
        ---

        Genera ahora el feedback para ${displayName}.
      `;
  
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
  
      return response.text.trim();
    } catch (error) {
      console.error("Gemini API Error (generateFeedback):", error);
      return isCorrect ? `¡Muy bien, ${displayName}!` : `¡Buen intento, ${displayName}! La respuesta correcta es ${correctAnswer}.`;
    }
  };
  
export const generateSupportStrategies = async (profileData: Omit<UserProfile, 'id' | 'supportStrategies' | 'score' | 'correctAnswersStreak' | 'history'>): Promise<string[]> => {
    const { age, learningStyle, specialNeedType, focusAreas } = profileData;
    const prompt = `
      Eres un psicopedogo experto en educación especial.
      Basado en el siguiente perfil de un niño, genera 2 o 3 estrategias de apoyo claras y concisas para usar en casa o en la app.
      - Edad: ${age}
      - Estilo de aprendizaje: ${learningStyle}
      - Necesidad educativa: ${specialNeedType}
      - Áreas de enfoque: ${focusAreas.join(', ')}

      Las estrategias deben ser prácticas y estar redactadas en un lenguaje simple.
      Responde únicamente con un array de strings en formato JSON. Ejemplo: ["Usar tarjetas con imágenes y sílabas.", "Celebrar los pequeños logros con un baile corto."]
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });

        return JSON.parse(response.text);
    } catch (error) {
        console.error("Gemini API Error (generateSupportStrategies):", error);
        return ["Recordar tomar descansos cortos.", "Usar muchos colores para aprender."]; // Fallback
    }
}

export const generateSessionSummary = async (displayName: string, sessionHistory: SessionActivityRecord[]): Promise<string> => {
    const activitiesCompleted = sessionHistory.length;
    const correctAnswers = sessionHistory.filter(a => a.isCorrect).length;
    const prompt = `
      Eres un experto en educación infantil, un animador extremadamente entusiasta y positivo.
      Tu objetivo es hacer que el niño, ${displayName}, se sienta increíble por haber completado su sesión de aprendizaje.

      Un niño llamado ${displayName} acaba de completar una sesión de ${activitiesCompleted} actividades y tuvo ${correctAnswers} aciertos.

      **Tu tarea es generar un mensaje de felicitación que celebre su esfuerzo, no solo el resultado.**

      **REGLAS ESTRICTAS:**
      1.  **Enfócate en el proceso:** Habla sobre el esfuerzo, la concentración, el aprendizaje y la diversión.
      2.  **EVITA mencionar el número de aciertos**, a menos que haya acertado todas (${correctAnswers} de ${activitiesCompleted}). En su lugar, céntrate en el sentimiento de logro.
      3.  Usa un lenguaje muy animado, positivo y lleno de energía.
      4.  Mantén el mensaje corto y dulce, en una o dos oraciones simples.

      ---
      **Ejemplos de feedback IDEAL:**
      - "¡Wow, ${displayName}, qué gran trabajo! ¡Completaste toda la sesión de hoy. ¡Estoy muy orgulloso de tu esfuerzo!"
      - "¡Lo hiciste genial hoy, ${displayName}! ¡Te concentraste mucho y estás aprendiendo súper rápido!"
      - "¡Felicidades por terminar, ${displayName}! Cada día te conviertes en un súper aprendiz. ¡Sigue así!"
      - (Si tuvo un puntaje perfecto): "¡Increíble, ${displayName}! ¡Acertaste todas las preguntas! ¡Eres una estrella!"
      ---

      Genera ahora el mensaje para ${displayName}.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Gemini API Error (generateSessionSummary):", error);
        return `¡Felicidades, ${displayName}! Completaste ${activitiesCompleted} actividades.`;
    }
};
