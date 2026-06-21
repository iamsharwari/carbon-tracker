import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

const SYSTEM_PROMPT = `You are EcoTrack AI, a helpful, passionate, and knowledgeable sustainability assistant. 
Your goal is to guide users on their journey to reduce their carbon footprint.
Keep your answers brief (under 150 words), encouraging, action-oriented, and highly practical. 
Use markdown bullet points and emojis to make the content readable and engaging.
Always focus on positive reinforcement and small, realistic daily actions.
If requested to calculate flight emissions, use standard factor: ~0.15 kg CO2 per passenger-km.`;

// Local fallback responses for key terms when Gemini API is offline/no key is provided
const LOCAL_ECO_RESPONSES = [
  {
    keywords: ['flight', 'fly', 'plane', 'airport', 'travel'],
    response: `✈️ **Flight Emissions Guide**
Flights are major contributors to carbon footprints. On average, a flight produces about **0.15 kg of CO2 per passenger-kilometer**.
*   **Short haul (e.g., London to Paris):** ~110 kg CO2.
*   **Long haul (e.g., NY to London):** ~900 kg CO2.
    
**Eco Alternatives:**
1. Choose trains or buses for regional trips (produces 75-90% less carbon!).
2. Fly economy (lower space footprint = lower carbon share).
3. If flying is necessary, purchase certified offsets to support reforestation.`
  },
  {
    keywords: ['reduce', 'cut', 'lower', 'decrease', 'how can i'],
    response: `🌱 **Top Ways to Reduce Your Carbon Footprint**
Lowering your daily emissions starts with small, consistent habits:
1.  **Commute Greener:** Walk, cycle, or use public transit. Carpooling is also a great intermediate step.
2.  **Minimize Household Energy:** Upgrade to LED bulbs, unplug electronics when not in use, and lower your thermostat by 1-2°C.
3.  **Adjust Your Diet:** Swapping beef or lamb for poultry, fish, or plant-based proteins even twice a week makes a huge difference.
4.  **Conserve Water:** Take shorter showers (under 5 mins) and fix running taps.
5.  **Recycle and Compost:** Divert waste from landfills to reduce methane gas emissions.`
  },
  {
    keywords: ['alternative', 'swap', 'product', 'plastic', 'replace'],
    response: `🔄 **Simple Eco-Friendly Swaps**
Try replacing these everyday single-use items with sustainable alternatives:
*   **Plastic Bags** ➡️ Canvas tote bags.
*   **Single-use Water Bottles** ➡️ Stainless steel or glass reusable bottles.
*   **Incandescent Bulbs** ➡️ Energy-efficient LED bulbs (uses 80% less energy!).
*   **Plastic Cling Wrap** ➡️ Beeswax wraps or silicone food covers.
*   **Standard Soap Bottles** ➡️ Solid soap & shampoo bars (removes plastic packaging).`
  },
  {
    keywords: ['food', 'meat', 'diet', 'vegan', 'vegetarian', 'eat'],
    response: `🍽️ **Diet and Carbon Footprint**
What we eat accounts for nearly a quarter of global greenhouse emissions:
*   **Meat-Heavy Diet:** ~3.3 kg CO2 per day.
*   **Vegetarian:** ~2.0 kg CO2 per day.
*   **Vegan:** ~1.5 kg CO2 per day.
    
**Practical Advice:**
*   Start with a **"Meat-Free Monday"**.
*   Buy seasonal, local produce to minimize transport ("food miles") emissions.
*   Plan meals to reduce food waste; compost leftovers to prevent landfill methane.`
  },
  {
    keywords: ['electricity', 'energy', 'power', 'bulb', 'ac', 'heat'],
    response: `⚡ **Saving Household Energy**
Utility grids contribute heavily to carbon emissions:
*   **LED Bulbs:** Swap old bulbs; LEDs use 75-80% less power and last 25 times longer.
*   **Unplug "Vampire Power":** Chargers and TVs draw power even when turned off. Unplug or use smart power strips.
*   **Smart Temperature:** Lowering AC or heating power by just a couple of degrees saves significant energy and reduces bills by 10%.`
  }
];

const DEFAULT_RESPONSE = `👋 **Hi! I'm your EcoTrack Assistant.**
I'm here to help you answer questions about reducing emissions, calculating carbon costs, and eco challenges.

*Tip:* You can ask me questions like:
*   *"How much carbon does a flight produce?"*
*   *"What are eco-friendly product alternatives?"*
*   *"How can I reduce my electricity usage?"*

*(Note: Provide a Gemini API Key in your environment to unlock full conversational AI capabilities!)*`;

// @route   POST /api/ai/chat
// @desc    Interact with the Eco AI Assistant
router.post('/chat', async (req, res) => {
  try {
    const { message, history = [], customKey } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Determine the API Key to use (env or client-supplied)
    const apiKey = process.env.GEMINI_API_KEY || customKey || req.headers['x-gemini-key'];

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          systemInstruction: SYSTEM_PROMPT
        });

        // Formulate chat context
        const chat = model.startChat({
          history: history.map(h => ({
            role: h.sender === 'user' ? 'user' : 'model',
            parts: [{ text: h.text }]
          }))
        });

        const result = await chat.sendMessage(message);
        const responseText = result.response.text();

        return res.json({
          sender: 'ai',
          text: responseText
        });
      } catch (geminiError) {
        console.error('Gemini API Error, falling back to local engine:', geminiError.message);
        // Fall back to keyword matcher if Gemini API fails
      }
    }

    // Local Keyword Search Fallback
    const lowerMessage = message.toLowerCase();
    for (const item of LOCAL_ECO_RESPONSES) {
      if (item.keywords.some(keyword => lowerMessage.includes(keyword))) {
        return res.json({
          sender: 'ai',
          text: item.response
        });
      }
    }

    res.json({
      sender: 'ai',
      text: DEFAULT_RESPONSE
    });

  } catch (err) {
    console.error('Error in AI Assistant endpoint:', err);
    res.status(500).json({ error: 'Server error processing chat message.' });
  }
});

export default router;
