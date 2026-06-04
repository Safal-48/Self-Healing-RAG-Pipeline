# Aegis Corrective RAG: Self-Healing AI Pipeline

Aegis RAG is a production-ready, high-fidelity AI application featuring a **Next.js 15+ React Three Fiber frontend** and a **Python FastAPI stateful LangGraph backend**. It implements a self-correcting RAG pipeline that retrieves search results, grades document relevance, audits generated answers for hallucinations/unsupported claims, rewrites queries dynamically, and loops to re-retrieve and re-verify context (up to 3 times) before responding.

---

## 🏗️ Project Architecture

```
Self-Healing RAG Pipeline/
├── frontend/                          # Next.js 15 App Workspace
│   ├── src/
│   │   ├── app/                       # App Router & Layout Configurations
│   │   ├── components/                # 3D canvas (R3F) and UI Card elements
│   │   ├── context/                   # Global Toast Notification providers
│   │   ├── lib/                       # API integration helpers
│   │   └── globals.css                # Custom neon color themes & Tailwind v4
│   ├── package.json
│   └── tsconfig.json
│
└── backend/                           # Python FastAPI Backend Workspace
    ├── app/
    │   ├── main.py                    # Entrypoint & middleware routers
    │   ├── models.py                  # API Request/Response schemas (Pydantic)
    │   ├── pipeline/                  # LangGraph cyclic workflow configurations
    │   ├── services/                  # ChromaDB, Embedding models, & LLM interfaces
    │   └── utils/                     # Logger metrics
    ├── requirements.txt
    └── .env.example
```

---

## ⚡ Hackathon-Ready Features

- **Fullscreen 3D Background**: Organic particle galaxy system, 3D undulating sine-wave grids, and orbiting satellite data packets rendering smoothly via React Three Fiber.
- **Scrolling Grid Floor**: Infinite scrolling cyberpunk grid floor scrolling Z-axis coordinates at 60 FPS.
- **Interactive 3D Workflow Section**: Drag, pan, and zoom to inspect active pipeline nodes (User Query → Retrieve → Generate → Critic → Retry Controller → Final Response) with glowing traveling packets.
- **6-Panel AI Console Playground**: Real-time query inputs, source doc score listings, typing simulation streams, detailed grounding checks, and loops counter.
- **Stateful LangGraph Loops**: Stateful cyclic graphs that detect hallucinations, discard irrelevant source data, and rephrase queries.
- **Dynamic Accent Theme Swapper**: Let users swap the accent theme color (Cyan, Violet, Emerald, Amber, Rose) dynamically, which instantly updates UI glows, borders, and R3F canvas lights in real-time.
- **Bulk Folder Ingestor**: Recursively processes directories, animating file parsing, character chunking, token counts, and persistent ChromaDB vector storage.
- **Telemetry Data Exporters**: One-click buttons to download customized LangGraph Python scripts or export query trace log JSON files.
- **Developer docs & SDK Portal (`/docs`)**: Beautiful code snippet tabs (cURL, Python SDK, Node.js) with copy helpers.
- **RAG Benchmark Suite (`/evaluations`)**: Visual charts comparing standard RAG vs. AEGIS self-healing performance across Context Precision, Faithfulness, and Answer Relevance. Runs live benchmark simulations.
- **Audit Trails Database (`/audit-logs`)**: Searchable index detailing latency, estimated costs (USD), and deep Critic audit logs.
- **API Key & Webhook Manager (`/api-keys`)**: Generate mock authorization keys, track monthly request quotas, and configure webhook event URLs.
- **Uptime Health Status Monitor (`/status`)**: Displays live indicator pings, CPU/Memory gauges, and real-time terminal output logging streams.
- **Custom Telemetry Lost 404 Page**: Replaces plain default error screens with active 3D particle backgrounds and glassmorphic warnings.

---

## 🚀 Setup & Local Installation

### 1. Backend Setup (FastAPI + ChromaDB)

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Unix:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create your `.env` configuration file from the template:
   ```bash
   cp .env.example .env
   ```
   Add your OpenAI or Google API credentials:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   # OR
   GOOGLE_API_KEY=your_google_api_key_here
   ```
5. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   The backend will be running at `http://localhost:8000`. Test the health check endpoint at `http://localhost:8000/health`.

### 2. Frontend Setup (Next.js 15 + Tailwind v4)

1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the client development server:
   ```bash
   npm run dev
   ```
   The frontend will boot up at `http://localhost:3000`.

---

## 🌐 Deployment Guidelines

### Deploying to Vercel (Frontend)

The Next.js frontend compiles into a static/SSR build that can be deployed to **Vercel** with a single command:
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` from the `/frontend` directory.
3. Configure the backend URL endpoint dynamically using the environment variable:
   - Create a production API gateway or run the backend as a hosted server.
   - Configure the environment variable pointing to the server endpoint.

### Deploying to Netlify (Frontend)

To build and deploy on **Netlify**:
1. Connect your Github workspace repository to Netlify.
2. Select `/frontend` as the base directory.
3. Configure build command: `npm run build`
4. Set publish directory: `frontend/.next` (or default build target).

---

## 📝 Environment Variables (`.env.example`)

#### Backend Variables:
- `OPENAI_API_KEY`: API key for OpenAI model invocation (optional, falls back to Google).
- `GOOGLE_API_KEY`: API key for Google Gemini model invocation (optional, falls back to OpenAI).
- `LLM_PROVIDER`: Choose `"openai"` or `"gemini"` (default: `"openai"`).
- `CHROMA_PERSIST_DIR`: Local folder target for Chroma database indexes (default: `"./chroma_data"`).
- `RELEVANCE_THRESHOLD`: Relevance margin for document filter nodes (default: `0.70`).
