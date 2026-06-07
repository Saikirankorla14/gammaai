# GammaAI — AI Presentation Builder
<img width="1912" height="961" alt="image" src="https://github.com/user-attachments/assets/b50f8ec2-4dbb-4c60-bad3-d34fcaa98238" />


A full-stack web app that generates beautiful presentations using **Groq's ultra-fast LLaMA 3.3** model.

## Features

- ✦ Generate full slide decks from a topic in seconds
- 5 slide types: Title, Bullets, Statement, Two-Column, Stats
- 6 visual themes: Light, Dark, Gradient, Minimal, Ocean, Forest
- Style options: Professional, Creative, Academic, Startup Pitch
- Audience targeting: General, Executive, Technical, Investors, Students
- Expand any slide with deeper AI-generated content
- Export full deck as Markdown

---

## Setup

### 1. Get a Groq API key (free)
Go to [console.groq.com](https://console.groq.com), sign up, and create an API key.

### 2. Configure environment
Edit the `.env` file and add your key:
```
GROQ_API_KEY=gsk_your_actual_key_here
PORT=3000
```

### 3. Install dependencies
```bash
npm install
```

### 4. Start the server
```bash
npm start
```

### 5. Open in browser
Visit [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
gammaai/
├── server.js          # Express backend with Groq API
├── public/
│   └── index.html     # Full frontend (HTML/CSS/JS)
├── .env               # Your API keys (never commit this)
├── .env.example       # Template for .env
├── .gitignore
├── package.json
└── README.md
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/generate` | Generate a full presentation |
| POST | `/api/expand` | Expand a single slide with more detail |
| GET | `/api/health` | Check server & API key status |

## Tech Stack

- **Backend**: Node.js + Express
- **AI**: Groq SDK (llama-3.3-70b-versatile)
- **Frontend**: Vanilla HTML/CSS/JS (no framework needed)
- **Fonts**: Syne + DM Sans (Google Fonts)
