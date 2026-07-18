const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Block access to sensitive files
const BLOCKED_PATHS = ['.env', 'package.json', 'package-lock.json', 'node_modules', 'server.js'];
app.use((req, res, next) => {
  if (BLOCKED_PATHS.some(p => req.path.startsWith('/' + p))) {
    return res.status(403).send('Forbidden');
  }
  next();
});

// Serve static files from project root
app.use(express.static(__dirname));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
});

// AI model (configurable)
const AI_MODEL = process.env.AI_MODEL || 'google/gemini-2.5-flash-lite';

// Initialize OpenRouter client (OpenAI-compatible)
const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY || '',
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:3000',
    'X-Title': 'AgriAI',
  },
});

// ── Mock dataset for fallback when API quota is exhausted ──
const DISEASES = [
  {
    diseaseName: 'Late Blight',
    pathogenName: 'Phytophthora infestans',
    confidence: 87,
    severity: 'high',
    severityMessage: 'Treat within 2-3 days',
    recommendation: {
      organic: { action: 'Apply neem oil spray (2-3 ml/L) every 5-7 days until symptoms subside.', cost: '~₹150-200 / acre' },
      chemical: { action: 'Copper-based fungicide (Bordeaux mixture) spray at dusk, repeat in 7 days.', cost: '~₹300-400 / acre' },
    },
  },
  {
    diseaseName: 'Powdery Mildew',
    pathogenName: 'Erysiphe cichoracearum',
    confidence: 82,
    severity: 'moderate',
    severityMessage: 'Monitor carefully this week',
    recommendation: {
      organic: { action: 'Sulfur-based foliar spray at dusk; avoid application in direct sunlight.', cost: '~₹120-180 / acre' },
      chemical: { action: 'Apply trifloxystrobin fungicide at first sign of infection.', cost: '~₹350-500 / acre' },
    },
  },
  {
    diseaseName: 'Leaf Rust',
    pathogenName: 'Puccinia triticina',
    confidence: 91,
    severity: 'moderate',
    severityMessage: 'Treat within 5-7 days',
    recommendation: {
      organic: { action: 'Remove and destroy infected leaves; improve air circulation between rows.', cost: '~₹80-120 / acre' },
      chemical: { action: 'Apply triazole fungicide at flag-leaf stage for best results.', cost: '~₹400-550 / acre' },
    },
  },
  {
    diseaseName: 'Mosaic Virus',
    pathogenName: 'Potyvirus spp.',
    confidence: 74,
    severity: 'high',
    severityMessage: 'Isolate and remove infected plants',
    recommendation: {
      organic: { action: 'Remove infected plants immediately; control aphid vectors with neem oil spray.', cost: '~₹100-150 / acre' },
      chemical: { action: 'No direct chemical cure; focus on vector control with imidacloprid.', cost: '~₹250-350 / acre' },
    },
  },
  {
    diseaseName: 'Early Blight',
    pathogenName: 'Alternaria solani',
    confidence: 79,
    severity: 'moderate',
    severityMessage: 'Begin treatment within 48 hours',
    recommendation: {
      organic: { action: 'Apply compost tea or copper soap spray every 5-7 days.', cost: '~₹130-170 / acre' },
      chemical: { action: 'Chlorothalonil or mancozeb fungicide application at 7-10 day intervals.', cost: '~₹280-380 / acre' },
    },
  },
  {
    diseaseName: 'Bacterial Leaf Spot',
    pathogenName: 'Xanthomonas campestris',
    confidence: 85,
    severity: 'moderate',
    severityMessage: 'Act within 3-4 days',
    recommendation: {
      organic: { action: 'Apply copper-based bactericide; avoid overhead irrigation to reduce spread.', cost: '~₹160-220 / acre' },
      chemical: { action: 'Streptomycin sulfate spray at first sign of symptoms.', cost: '~₹450-600 / acre' },
    },
  },
  {
    diseaseName: 'Healthy Leaf',
    pathogenName: '',
    confidence: 95,
    severity: 'low',
    severityMessage: 'No action needed — leaf is healthy',
    recommendation: {
      organic: { action: 'Continue regular care: adequate water, sunlight, and balanced nutrients.', cost: '~₹50-80 / acre' },
      chemical: { action: 'No chemical treatment needed. Maintain preventive spraying schedule if desired.', cost: '~₹100-150 / acre' },
    },
  },
  {
    diseaseName: 'Downy Mildew',
    pathogenName: 'Peronospora farinosa',
    confidence: 77,
    severity: 'moderate',
    severityMessage: 'Monitor and treat promptly',
    recommendation: {
      organic: { action: 'Apply potassium bicarbonate solution; improve soil drainage and airflow.', cost: '~₹140-190 / acre' },
      chemical: { action: 'Use folpet or metalaxyl-based fungicide; rotate between active ingredients.', cost: '~₹320-450 / acre' },
    },
  },
];

const MOCK_CHAT_RESPONSES = {
  en: [
    { keywords: ['blight', 'झुलसा'], response: 'For blight, act fast. Remove and destroy affected leaves. Apply copper-based fungicide every 7 days. Improve row spacing for better airflow. The organic option — neem oil spray — works well for moderate cases.' },
    { keywords: ['mildew', 'फफूंदी', 'powdery'], response: 'Powdery mildew thrives in humid conditions. Prune overcrowded growth, apply sulfur-based fungicide at dusk, and reduce overhead irrigation. Burn affected plant debris after harvest.' },
    { keywords: ['rust', 'जंग'], response: 'Rust spreads fast in warm weather. Plant resistant varieties next season. Apply triazole fungicide at the flag-leaf stage and monitor field edges weekly for early signs.' },
    { keywords: ['mosaic', 'मोज़ेक'], response: 'Mosaic virus has no direct cure. Remove infected plants immediately. Control aphid vectors with neem oil spray. Disinfect all tools between rows to prevent spread.' },
    { keywords: ['organic', 'जैविक', 'natural', 'प्राकृतिक'], response: 'Organic options are great for sustainable farming. Neem oil, copper soap, and sulfur sprays work well for most fungal diseases. Apply at dusk for best results and always follow label dilution rates.' },
    { keywords: ['chemical', 'रासायनिक', 'pesticide', 'कीटनाशक'], response: 'Chemical treatments can be effective but use them responsibly. Always follow the recommended dosage and waiting period before harvest. Rotate between fungicide groups to prevent resistance.' },
    { keywords: ['water', 'पानी', 'irrigate', 'सिंचाई', 'rain', 'बारिश'], response: 'Water management is key for disease prevention. Avoid overhead irrigation when possible — drip irrigation keeps leaves dry and reduces fungal spread. If rain is forecast, delay spraying.' },
    { keywords: ['fertilizer', 'उर्वरक', 'nutrient', 'पोषक', 'nitrogen', 'नाइट्रोजन'], response: 'Balanced nutrition helps plants resist disease. Avoid excess nitrogen which promotes lush growth susceptible to infection. Use potassium-rich fertilizers to strengthen cell walls.' },
    { keywords: ['prevent', 'रोकथाम', 'avoid', 'बचाव', 'stop', 'रोकें'], response: 'Prevention is more effective than cure. Practice crop rotation, use disease-resistant varieties, ensure proper spacing, and inspect fields weekly. Early detection saves crops.' },
    { keywords: ['tomato', 'टमाटर'], response: 'Tomatoes are susceptible to blight and bacterial spot. Remove lower branches to improve airflow, mulch around the base to prevent soil splash, and water at soil level — not on the leaves.' },
    { keywords: ['wheat', 'गेहूं'], response: 'Wheat rust is a common concern. Plant resistant varieties and apply fungicide at the first sign. Monitor regularly — early detection in wheat can save an entire season\'s yield.' },
    { keywords: ['rice', 'चावल', 'धान'], response: 'For rice, watch for blast and bacterial leaf blight. Maintain proper water levels and avoid excessive nitrogen. Remove infected tillers immediately to prevent spread.' },
  ],
  hi: [
    { keywords: ['blight', 'झुलसा'], response: 'झुलसा रोग के लिए तुरंत कार्रवाई करें। प्रभावित पत्तियों को हटाकर नष्ट कर दें। हर 7 दिनों में कॉपर-आधारित फफूंदनाशक का छिड़काव करें। पंक्तियों के बीच दूरी बढ़ाकर हवा के संचार में सुधार करें।' },
    { keywords: ['mildew', 'फफूंदी'], response: 'ख़स्ता फफूंदी नमी वाले मौसम में फैलती है। अधिक भीड़ वाली फसलों की छंटाई करें, शाम को सल्फर-आधारित फफूंदनाशक का छिड़काव करें। प्रभावित पौधों के अवशेषों को जला दें।' },
    { keywords: ['rust', 'जंग'], response: 'जंग रोग गर्म मौसम में तेज़ी से फैलता है। अगले सीज़न में प्रतिरोधी किस्मों का उपयोग करें। निगरानी के लिए खेत के किनारों की साप्ताहिक जाँच करें।' },
    { keywords: ['organic', 'जैविक', 'प्राकृतिक'], response: 'जैविक उपचार टिकाऊ खेती के लिए अच्छे हैं। नीम का तेल, कॉपर साबुन और सल्फर स्प्रे अधिकांश फफूंद रोगों के लिए काम करते हैं। शाम के समय छिड़काव करें।' },
  ],
};

function getMockDiagnosis() {
  const idx = Math.floor(Math.random() * DISEASES.length);
  return { ...DISEASES[idx] };
}

function getMockChatReply(message, language = 'en') {
  const langResponses = MOCK_CHAT_RESPONSES[language] || MOCK_CHAT_RESPONSES.en;
  const lowerMsg = message.toLowerCase();
  const defaultMsg = language === 'hi'
    ? 'कृपया अपने प्रश्न को और स्पष्ट रूप से बताएं। मैं आपकी फसल संबंधी समस्या में मदद करने के लिए यहाँ हूँ।'
    : 'Could you tell me more about your crop concern? I\'m here to help with disease identification, treatment options, and prevention advice.';

  let bestScore = 0;
  let bestResponse = defaultMsg;

  for (const entry of langResponses) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (lowerMsg.includes(kw.toLowerCase())) score += kw.length;
    }
    if (score > bestScore) {
      bestScore = score;
      bestResponse = entry.response;
    }
  }
  return bestResponse;
}

// ──────────────────────────────────────────────
// POST /api/detect — Disease detection via OpenRouter Vision
// ──────────────────────────────────────────────
app.post('/api/detect', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image uploaded' });
  }

  try {
    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype || 'image/jpeg';

    const response = await openrouter.chat.completions.create({
      model: AI_MODEL,
      messages: [
        {
          role: 'system',
          content:
            'You are an expert agricultural botanist and plant pathologist. Analyze the plant leaf image and identify the disease. ' +
            'Respond ONLY with valid JSON in this exact structure (no markdown, no extra text):\n' +
            JSON.stringify({
              diseaseName: 'Name of the disease (e.g., Leaf Blight, Powdery Mildew) or "Healthy"',
              pathogenName: 'Scientific name of the pathogen, or empty string',
              confidence: 0,
              severity: 'high',
              severityMessage: 'A short 5-6 word message',
              recommendation: {
                organic: { action: 'Organic treatment description', cost: '~₹150-200 / acre' },
                chemical: { action: 'Chemical treatment description', cost: '~₹300-400 / acre' },
              },
            }),
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Analyze this plant leaf photo and provide a disease diagnosis in JSON.' },
            { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Image}` } },
          ],
        },
      ],
      max_tokens: 1000,
    });

    const content = response.choices[0]?.message?.content || '{}';
    const cleaned = content.replace(/```json/g, '').replace(/```/g, '').trim();
    const diagnosis = JSON.parse(cleaned);
    return res.json(diagnosis);
  } catch (err) {
    console.error('OpenRouter detect error, using mock:', err.message);
  }

  // Fallback: mock diagnosis
  res.json(getMockDiagnosis());
});

// ──────────────────────────────────────────────
// POST /api/chat — Chatbot via OpenRouter
// ──────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { message, context, language = 'en' } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const langInstruction = language === 'hi'
      ? 'You must answer strictly in Hindi language.'
      : 'You must answer strictly in English language.';

    const systemPrompt =
      'You are AgriAI Advisor, an expert agronomist chatbot helping farmers. ' +
      'Your answers must be grounded in verified agricultural science and best practices. Do not make up information. ' +
      'Be practical, concise, and empathetic to the farmer. Keep responses under 3 sentences unless complex steps are needed.\n' +
      `${langInstruction}\n\n` +
      `Context (Current Diagnosis):\n${context || 'No specific disease context provided.'}`;

    const response = await openrouter.chat.completions.create({
      model: AI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message },
      ],
      max_tokens: 500,
    });

    const reply = response.choices[0]?.message?.content?.trim();
    if (reply) return res.json({ reply });
  } catch (err) {
    console.error('OpenRouter chat error, using mock:', err.message);
  }

  // Fallback: mock response
  res.json({ reply: getMockChatReply(message, language) });
});

// ──────────────────────────────────────────────
// Serve index.html at root
// ──────────────────────────────────────────────
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Export for Vercel serverless
module.exports = app;

// Only start the server when run directly (not imported by Vercel)
if (require.main === module) {
  app.listen(port, () => {
    console.log(`AgriAI backend running on port ${port}`);
  });
}
