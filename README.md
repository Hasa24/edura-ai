# 🎓 Edura AI — Multimodal Ed-Tech Chatbot

> A production-ready intelligent tutoring system with RAG, multimodal input, and tool-calling capabilities.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Multimodal Input** | Text + image uploads; analyze diagrams, equations, handwritten notes |
| **RAG (Retrieval-Augmented Generation)** | In-memory vector store with 10 curated educational topics; TF-IDF retrieval |
| **Tool Calling** | Quiz generator, study plan creator, math solver, concept explainer |
| **Generative UI** | Context-aware badges showing which knowledge chunks were retrieved |
| **Streaming Responses** | Server-Sent Events for real-time token streaming |
| **Edge Runtime** | Deployed on Vercel Edge for ultra-low latency |
| **Free Tier** | Powered by Groq API (llama-3.3-70b-versatile + llama-3.2-11b-vision) |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Next.js App                       │
│  ┌──────────────┐    ┌──────────────────────────┐   │
│  │  React UI    │◄──►│   /api/chat (Edge Route)  │   │
│  │  - Chat UI   │    │   - RAG Retrieval          │   │
│  │  - Image     │    │   - Tool Detection         │   │
│  │    Upload    │    │   - Groq API Call          │   │
│  │  - Streaming │    │   - SSE Streaming          │   │
│  └──────────────┘    └──────────┬───────────────┘   │
└─────────────────────────────────┼───────────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │       Groq API             │
                    │  - llama-3.3-70b (text)   │
                    │  - llama-3.2-11b (vision) │
                    └───────────────────────────┘
```

### RAG Pipeline

```
User Query
    │
    ▼
TF-IDF Keyword Scoring against Knowledge Base (10 topics)
    │
    ▼
Top-K Relevant Chunks Retrieved (K=3)
    │
    ▼
Injected into System Prompt as Context
    │
    ▼
Groq LLM generates grounded response
    │
    ▼
RAG source 
```

### Knowledge Base Topics
- 📐 Calculus (Derivatives & Integrals)
- ⚗️ Physics (Newton's Laws)
- 🧪 Chemistry (Periodic Table)
- 💻 Programming (Python, Algorithms & Big-O)
- 🧬 Biology (Cell Structure)
- 📜 History (World Wars)
- 📊 Statistics & Probability
- 📝 English Grammar & Writing

---


## 🎮 Demo Guide

### Text Queries
Try these prompts to see RAG in action:

```
"Explain derivatives in calculus with examples"
→ RAG retrieves: [Calculus - Derivatives] chunk and grounds the response

"What is F=ma?"
→ RAG retrieves: [Physics - Newton's Laws] chunk

"How do hash tables work?"  
→ RAG retrieves: [CS - Algorithms & Big-O] chunk
```

### Tool Calling
```
"Create a quiz on Python programming basics"
→ Triggers quiz generation tool: structured MCQ format

"Make me a 7-day study plan for my biology exam"
→ Triggers study plan tool: day-by-day schedule

"Solve: find the derivative of x³ + 2x² - 5"
→ Triggers math solver: step-by-step solution
```

### Image Analysis
1. Click the **upload icon** in the chat input
2. Upload any of:
   - A math equation photo
   - A textbook diagram
   - A handwritten problem
   - A chemistry structure
3. Ask a question about the image, e.g.:
   - "What does this diagram show?"
   - "Help me solve this equation"
   - "Explain what's happening in this chart"

---

## 📁 Project Structure

```
edura-ai/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts      # Edge API: RAG + Groq + Streaming
│   ├── lib/
│   │   ├── knowledge-base.ts  # RAG knowledge store + retrieval
│   │   └── tools.ts           # Tool-calling definitions
│   ├── globals.css            # Design system + markdown styles
│   ├── layout.tsx             # Root layout with fonts
│   └── page.tsx               # Main chat UI component
├── public/
├── .env.local.example
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
└── README.md
```

---

 Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14 (App Router) |
| **Runtime** | Vercel Edge Runtime |
| **LLM Provider** | Groq API (free tier) |
| **Models** | llama-3.3-70b-versatile, llama-3.2-11b-vision-preview |
| **RAG** | Custom TF-IDF in-memory retrieval |
| **Streaming** | Server-Sent Events (SSE) |
| **Styling** | Tailwind CSS |
| **Markdown** | react-markdown + remark-gfm |
| **Fonts** | Syne (display) + Space Mono |

---


