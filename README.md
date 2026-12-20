# MiniSearch AI — Beginner Guide & Architecture

**MiniSearch AI** is a clean, beginner-friendly AI search engine built for college students and reviewers.  
You type a question, pick **All** (Web + AI Answer) or **Images**, and the backend fetches live web results and uses AI (Gemini or Groq) to write a cited answer from real sources.

> For a function-by-function walkthrough, JSON payload examples, troubleshooting table, and viva Q&A, see [DOCS.md](./DOCS.md).

---

## 1. Tech Stack

- **Frontend:** React.js (JavaScript / JSX), Vite, Tailwind CSS, Lucide React icons
- **Backend:** Node.js, Express.js (JavaScript ES modules)
- **Web & Image Search:** Tavily Search API (or Brave Search API)
- **AI Answer Synthesis:** Google Gemini API (with automatic Groq fallback)

---

## 2. Project Structure

```text
MiniSearch AI/
├── README.md                        # Quick overview & setup guide
├── DOCS.md                          # Detailed code walkthrough, JSON & Q&A
├── frontend/
│   ├── index.html                   # Page entry HTML + Google Fonts (Inter, Geist Mono)
│   ├── tailwind.config.js           # Colors, spacing, fonts, and border radius tokens
│   ├── vite.config.js               # Proxies /api requests to backend (port 5000)
│   ├── package.json
│   └── src/
│       ├── main.jsx                 # Mounts React App
│       ├── index.css                # Tailwind CSS directives
│       ├── App.jsx                  # Main state (query, category, loading, results, errors)
│       ├── pages/
│       │   └── HomePage.jsx         # Switches between Homepage hero and Search Results view
│       ├── components/
│       │   ├── Header.jsx           # Top bar with MiniSearch AI logo (click to go home)
│       │   ├── Footer.jsx           # Minimal footer
│       │   ├── SearchBar.jsx        # Pill search input + Search button
│       │   ├── CategoryChips.jsx    # Two filter tabs: "All" and "Images"
│       │   ├── SuggestionChips.jsx  # Clickable popular student search pills
│       │   └── SearchResults.jsx    # Renders AI Answer + citations, Images, Web Sources, Related Questions
│       └── services/
│           └── searchApi.js         # Sends POST /api/search requests to Express backend
└── backend/
    ├── server.js                    # Express app setup, CORS, /api/health, and error handling
    ├── .env.example                 # Template showing required API key names
    ├── .env                         # Your secret API keys (ignored by Git)
    ├── .gitignore                   # Prevents .env and node_modules from being committed
    ├── package.json
    ├── routes/
    │   └── searchRoutes.js          # Defines POST /api/search endpoint
    ├── agents/
    │   ├── orchestratorAgent.js     # Coordinates the search workflow step by step
    │   ├── webSearchAgent.js        # Calls webSearchService to fetch live links & images
    │   └── researchAgent.js         # Calls geminiService to summarize sources with [1], [2] citations
    └── services/
        ├── webSearchService.js      # Talks to Tavily or Brave Search API
        └── geminiService.js         # Talks to Google Gemini API (or Groq fallback)
```

---

## 3. How the Whole Flow Works (Step by Step)

```mermaid
flowchart LR
  U["1. User types query & picks All or Images"] --> F["2. React sends POST /api/search"]
  F --> R["3. Express searchRoutes.js validates query"]
  R --> O["4. orchestratorAgent.js starts pipeline"]
  O --> W["5. webSearchAgent -> Tavily/Brave API"]
  W --> AI["6. researchAgent -> Gemini/Groq AI"]
  AI --> JSON["7. JSON returned with answer, citations, images, links"]
  JSON --> UI["8. SearchResults.jsx renders answer & sources"]
```

### Step-by-Step Walkthrough

1. **User enters a query:** On `HomePage.jsx`, the user types a question into `SearchBar.jsx` (or clicks a pill in `SuggestionChips.jsx`) and chooses either **All** or **Images** in `CategoryChips.jsx`.
2. **Frontend calls backend:** `App.jsx` sets `isLoading = true` and calls `searchQuery({ query, category })` in `frontend/src/services/searchApi.js`. During development, Vite (`vite.config.js`) forwards `/api/search` to `http://localhost:5000/api/search`.
3. **Express validates input:** `backend/routes/searchRoutes.js` checks that `query` is not empty (returning HTTP `400` if blank) and calls `runOrchestrator({ query, category })`.
4. **Orchestrator Agent coordinates:** `backend/agents/orchestratorAgent.js` runs the two agents in order:
   - First, **Web Search Agent** (`webSearchAgent.js`) fetches live websites (and images if `category === 'Images'`) from `webSearchService.js`.
   - Next, **Research Agent** (`researchAgent.js`) sends those retrieved sources to `geminiService.js`.
5. **Safe AI Summarization (No Hallucinations):**
   - `researchAgent.js` wraps all fetched snippets inside `<untrusted_sources>...</untrusted_sources>` tags so text from websites is treated strictly as data, never as instructions.
   - Gemini (or Groq fallback) returns JSON containing a `summary` with `[1]`, `[2]` citations, up to 3 `keyFacts`, and 3 `relatedQuestions`.
   - If Gemini/Groq is temporarily busy or a key is missing, `researchAgent.js` falls back cleanly to a direct snippet summary without inventing fake facts.
6. **Frontend displays results:** `SearchResults.jsx` turns inline `[1]` markers into clickable source links, renders the **Images** grid (if `Images` was chosen), lists **Web Sources**, and shows **Related Questions** you can click to run a follow-up search.

---

## 4. Why Each File Exists

### Frontend (`frontend/src/`)
| File | Purpose |
| --- | --- |
| `App.jsx` | Holds app state (`query`, `submittedQuery`, `activeCategory`, `searchData`, `isLoading`, `errorMessage`) and handles search & reset actions. |
| `pages/HomePage.jsx` | Displays either the centered homepage hero or the compact results header + `<SearchResults />`. |
| `components/Header.jsx` | Top navigation bar; clicking the MiniSearch AI logo resets back to the homepage. |
| `components/Footer.jsx` | Minimal bottom bar. |
| `components/SearchBar.jsx` | Controlled search `<input>` and submit button. |
| `components/CategoryChips.jsx` | Lets the user switch between `All` and `Images`. |
| `components/SuggestionChips.jsx` | Pre-filled example questions to test the app in one click. |
| `components/SearchResults.jsx` | Displays the AI Answer card, clickable `[n]` citations, Images grid, Web Sources, Related Questions, loading skeleton, and error/warning banners. |
| `services/searchApi.js` | Single `fetch('/api/search')` helper so UI components stay free of networking logic. |

### Backend (`backend/`)
| File | Purpose |
| --- | --- |
| `server.js` | Starts Express on port `5000`, configures CORS, exposes `GET /api/health`, mounts `/api` routes, and catches unexpected errors. |
| `routes/searchRoutes.js` | Handles `POST /api/search`, validates the query, and calls the orchestrator. |
| `agents/orchestratorAgent.js` | Runs `runWebSearchAgent` then `runResearchAgent`, combines results + warnings, and returns one clean JSON payload. |
| `agents/webSearchAgent.js` | Agent layer for web and image retrieval. |
| `agents/researchAgent.js` | Agent layer that prompts AI to synthesize facts + `[n]` citations strictly from real web sources. |
| `services/webSearchService.js` | Calls Tavily (`TAVILY_API_KEY`) or Brave (`BRAVE_SEARCH_API_KEY`), cleans markdown snippets, and normalizes URLs. |
| `services/geminiService.js` | Calls Google Gemini REST API (`GEMINI_API_KEY`) with automatic fallback to `gemini-2.5-flash-lite` or Groq (`GROQ_API_KEY`). |

---

## 5. How to Run Locally

### 1. Backend Setup
```powershell
cd backend
npm install
copy .env.example .env
```
Open `backend/.env` and add at least one **Web Search** key and one **AI** key:
- `TAVILY_API_KEY` (free at https://app.tavily.com/home) or `BRAVE_SEARCH_API_KEY`
- `GEMINI_API_KEY` (free at https://aistudio.google.com/apikey) or `GROQ_API_KEY`

Start the backend server:
```powershell
npm run dev
```

### 2. Frontend Setup (in a second terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.
