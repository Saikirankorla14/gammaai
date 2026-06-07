require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Generate presentation endpoint
app.post('/api/generate', async (req, res) => {
  const { topic, slideCount = 7, style = 'professional', audience = 'general' } = req.body;

  if (!topic || !topic.trim()) {
    return res.status(400).json({ error: 'Topic is required.' });
  }

  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
    return res.status(500).json({ error: 'Groq API key not configured. Please set GROQ_API_KEY in your .env file.' });
  }

  const prompt = `You are an expert presentation designer. Create a ${slideCount}-slide ${style} presentation on: "${topic}" for a ${audience} audience.

Return ONLY a valid JSON object. No markdown, no explanation, just the JSON object.

Format:
{
  "title": "Presentation main title",
  "subtitle": "A compelling tagline or subtitle",
  "slides": [
    {
      "id": 1,
      "type": "title",
      "title": "Main title",
      "subtitle": "Compelling subtitle",
      "tag": "Opening"
    },
    {
      "id": 2,
      "type": "bullets",
      "title": "Slide title",
      "bullets": ["Detailed point one", "Detailed point two", "Detailed point three", "Detailed point four"],
      "tag": "Section name",
      "accent": "Optional short accent label"
    },
    {
      "id": 3,
      "type": "statement",
      "title": "Bold one-liner statement or quote",
      "body": "2-3 sentences expanding on this with specific insight and data.",
      "tag": "Key insight"
    },
    {
      "id": 4,
      "type": "twoCol",
      "title": "Slide title",
      "left": { "heading": "Left column heading", "points": ["Point 1", "Point 2", "Point 3"] },
      "right": { "heading": "Right column heading", "points": ["Point 1", "Point 2", "Point 3"] },
      "tag": "Comparison"
    },
    {
      "id": 5,
      "type": "stats",
      "title": "Slide title",
      "stats": [
        { "value": "87%", "label": "Stat label" },
        { "value": "2.4x", "label": "Stat label" },
        { "value": "$4.2B", "label": "Stat label" }
      ],
      "tag": "By the numbers"
    }
  ]
}

Rules:
- First slide MUST be type "title"
- Last slide MUST be a compelling conclusion or call to action (use "statement" or "bullets" type)
- Mix all 5 types naturally across the deck
- Make content genuinely insightful, specific, and data-rich where possible
- Return ONLY the JSON object, nothing else`;

  try {
    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 3000,
    });

    let raw = completion.choices[0].message.content.trim();
    raw = raw.replace(/^```json\s*/m, '').replace(/^```\s*/m, '').replace(/\s*```$/m, '');

    const parsed = JSON.parse(raw);
    res.json({ success: true, data: parsed });
  } catch (err) {
    console.error('Groq error:', err.message);
    if (err.message && err.message.includes('API Key')) {
      res.status(401).json({ error: 'Invalid Groq API key. Check your .env file.' });
    } else if (err instanceof SyntaxError) {
      res.status(500).json({ error: 'Failed to parse AI response. Please try again.' });
    } else {
      res.status(500).json({ error: err.message || 'Failed to generate presentation.' });
    }
  }
});

// Expand slide endpoint
app.post('/api/expand', async (req, res) => {
  const { slideTitle, slideContent, presentationTopic } = req.body;

  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
    return res.status(500).json({ error: 'Groq API key not configured.' });
  }

  try {
    const completion = await groq.chat.completions.create({
      messages: [{
        role: 'user',
        content: `For a presentation on "${presentationTopic}", expand the following slide titled "${slideTitle}" with 3-4 paragraphs of deeper insight, real-world examples, and actionable takeaways. Content: ${slideContent}\n\nWrite in a clear, engaging style suitable for the presentation context.`
      }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.6,
      max_tokens: 800,
    });

    res.json({ success: true, content: completion.choices[0].message.content.trim() });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to expand slide.' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    groqConfigured: !!(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here')
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 GammaAI running at http://localhost:${PORT}`);
  console.log(`🔑 Groq API key: ${process.env.GROQ_API_KEY ? '✅ configured' : '❌ missing - set GROQ_API_KEY in .env'}\n`);
});
