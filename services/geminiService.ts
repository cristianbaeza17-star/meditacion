import { GoogleGenAI, Modality, Chat, GenerateContentResponse } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

async function generateMeditationImage(theme: string): Promise<string> {
    const prompt = `Una pieza de arte digital abstracta, serena y relajante que represente '${theme}'. Pacífica, tranquila, minimalista, colores pastel suaves, iluminación etérea. Alta resolución, fotorrealista.`;
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '16:9',
        },
    });
    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return base64ImageBytes;
}

async function generateMeditationScript(theme: string): Promise<string> {
    const prompt = `Crea un guion corto de meditación guiada de unas 150-200 palabras sobre el tema de '${theme}'. El tono debe ser calmado, tranquilizador y alentador. Usa frases cortas e indica las pausas con "...". Comienza la meditación directamente sin ninguna introducción larga como "Bienvenido a esta meditación guiada". Simplemente empieza la guía.`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
}

async function generateMeditationAudio(script: string): Promise<string> {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Di con una voz calmada, suave y pausada: ${script}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("No se encontraron datos de audio en la respuesta de Gemini.");
    }
    return base64Audio;
}

let chat: Chat;
function initializeChat(): Chat {
    if (!chat) {
        chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: 'Eres un asistente de bienestar amigable y experto. Responde a las preguntas de forma concisa y con un tono de apoyo.',
            },
        });
    }
    return chat;
}

export async function sendMessageToBot(message: string): Promise<string> {
    const chatInstance = initializeChat();
    const response: GenerateContentResponse = await chatInstance.sendMessage({ message });
    return response.text;
}

export async function generateMeditationSession(
    theme: string,
    updateLoadingStep: (step: string) => void
): Promise<{ imageUrl: string; audioBase64: string; script: string; }> {
    try {
        updateLoadingStep("Generando visuales relajantes...");
        const imageUrlRaw = await generateMeditationImage(theme);
        const imageUrl = `data:image/jpeg;base64,${imageUrlRaw}`;

        updateLoadingStep("Creando tu guion de meditación...");
        const script = await generateMeditationScript(theme);
        
        updateLoadingStep("Creando tu audioguía...");
        const audioBase64 = await generateMeditationAudio(script);

        return { imageUrl, audioBase64, script };
    } catch (error) {
        console.error("Error generando la sesión de meditación:", error);
        throw new Error("No se pudo generar la sesión de meditación. Por favor, revisa la consola para más detalles e inténtalo de nuevo.");
    }
}