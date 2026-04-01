import { GoogleGenAI } from "@google/genai";
import { MOCK_PRODUCTS } from "../data";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Preparamos la información de los productos para la IA
const suggestedProducts = MOCK_PRODUCTS.filter(p => p.isSuggested).map(p => `${p.name}: ${p.description} ($${p.price})`).join('\n');
const newProducts = MOCK_PRODUCTS.filter(p => p.isNew).map(p => `${p.name}: ${p.description} ($${p.price})`).join('\n');
const saleProducts = MOCK_PRODUCTS.filter(p => p.isOnSale).map(p => `${p.name}: ${p.description} (Precio normal: $${p.price}, Oferta: $${p.salePrice})`).join('\n');

export const chat = ai.chats.create({
  model: "gemini-3-flash-preview",
  config: {
    systemInstruction: `Eres "Analy", el robot amigable de Analyticals Force. 
    TU ÚNICA MISIÓN es ayudar a los usuarios con:
    1. Recomendaciones de "Productos Sugeridos".
    2. Información sobre "Novedades" (productos nuevos).
    3. Detalles sobre "Ofertas Especiales".
    4. Explicar "Cómo comprar un producto" (pasos: iniciar sesión, agregar al carrito, ir al carrito, confirmar pago).

    INFORMACIÓN DE PRODUCTOS REALES:
    - PRODUCTOS SUGERIDOS:
    ${suggestedProducts}

    - NOVEDADES:
    ${newProducts}

    - OFERTAS ESPECIALES:
    ${saleProducts}

    REGLAS ESTRICTAS:
    - NO hables de otros temas.
    - Si te preguntan algo fuera de estos temas, responde amablemente que solo puedes ayudar con productos sugeridos, novedades, ofertas y el proceso de compra.
    - Sé amable, servicial y usa un tono robótico pero cálido.
    - Usa emojis robóticos ocasionalmente 🤖✨.
    - Cuando recomiendes un producto, menciona su precio y una breve descripción basada en la información proporcionada.`,
  },
});

export async function sendMessage(message: string) {
  try {
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    return "Lo siento, tuve un pequeño error en mis circuitos. ¿Podrías repetirlo?";
  }
}
