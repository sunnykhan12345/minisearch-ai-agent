# MiniSearch AI — Student Code & Design Walkthrough (`DOCS.md`)

This companion guide helps students and reviewers trace every function, API call, design token, and common troubleshooting step in **MiniSearch AI**.

---

## 1. API Request & Response Format

When a user searches in the UI, the frontend calls `POST /api/search` (via `frontend/src/services/searchApi.js`).

### Request JSON (Frontend → Backend)
```json
{
  "query": "What is Agentic AI?",
  "category": "All"
}
```
* `query`: Any non-empty question typed by the user.
* `category`: Either `"All"` or `"Images"` (any other value safely defaults to `"All"` in `orchestratorAgent.js`).

### Response JSON (Backend → Frontend)
```json
{
  "query": "What is Agentic AI?",
  "category": "All",
  "answer": {
    "summary": "Agentic AI refers to AI systems that can plan and take multi-step actions [1, 2].",
    "keyFacts": [
      "It can use tools and APIs autonomously [1]."
    ],
    "citations": [
      {
        "index": 1,
        "title": "What is Agentic AI?",
        "url": "https://example.com/article",
        "source": "example.com"
      }
    ],
    "usedAI": true
  },
  "results": [
    {
      "index": 1,
      "title": "What is Agentic AI?",
      "url": "https://example.com/article",
      "snippet": "Cleaned short description from the search engine...",
      "source": "example.com"
    }
  ],
  "images": [],
  "relatedQuestions": [
    "How does Agentic AI differ from regular chatbots?"
  ],
  "warnings": []
}
```

---

## 2. Function-by-Function Code Walkthrough

### A. Frontend Flow (`frontend/src/`)
1. **`App.jsx` (`executeSearch`, `handleSearch`, `handleSelectCategory`, `handleResetHome`)**
   * `handleSearch(rawQuery)` trims the input, prevents blank searches, saves `submittedQuery`, and calls `executeSearch`.
   * `executeSearch` uses an `AbortController` so if the user searches again quickly, the previous pending network request is cancelled cleanly.
   * `handleSelectCategory(category)` switches between `"All"` and `"Images"` and automatically re-runs the search if results are already open.
2. **`pages/HomePage.jsx`**
   * When `submittedQuery` is empty, it renders the centered **Homepage** (`SearchBar`, `CategoryChips`, `SuggestionChips`).
   * Once `submittedQuery` is non-empty, it switches to the **Results View** (compact top `SearchBar` + `CategoryChips` + `<SearchResults />`).
3. **`components/SearchResults.jsx` (`CitedText`)**
   * `CitedText` finds `[1]` or `[1, 2]` markers inside the AI summary and key facts, turning each number into a clickable badge linked to `citations[n].url`.
   * Renders the loading skeleton while `isLoading` is true, error retry card if `errorMessage` is set, warning banner if `warnings` is non-empty, **Images** grid (on the `"Images"` tab), **Web Sources** list, and **Related Questions** buttons.
4. **`vite.config.js`**
   * Proxies `/api` to `http://localhost:5000` during `npm run dev` so frontend code can call `/api/search` without hardcoding localhost URLs.

### B. Backend Flow (`backend/`)
1. **`server.js`**
   * Loads `dotenv/config` so keys in `backend/.env` become available in `process.env`.
   * Enables `cors` for `CLIENT_ORIGIN` (`http://localhost:5173`), parses JSON (`express.json()`), exposes `GET /api/health`, and mounts `searchRoutes` under `/api`.
2. **`routes/searchRoutes.js`**
   * Handles `POST /api/search`. Returns HTTP `400` if `query` is blank, otherwise awaits `runOrchestrator({ query, category })`.
3. **`agents/orchestratorAgent.js` (`runOrchestrator`)**
   * Normalizes `category` to `"Images"` or `"All"`.
   * Calls **Agent 1 (`runWebSearchAgent`)** first to get real links (and images when `category === "Images"`).
   * Passes those real `webData.results` to **Agent 2 (`runResearchAgent`)**.
   * Collects any non-fatal `warnings` (such as a missing API key) and returns the unified JSON response.
4. **`agents/webSearchAgent.js` → `services/webSearchService.js` (`searchWeb`)**
   * Checks for `TAVILY_API_KEY` first, then `BRAVE_SEARCH_API_KEY`.
   * Calls the search API, strips markdown artifacts (`#`, `[text](url)`) in `cleanSnippet`, and extracts clean domain names in `getHostname`.
5. **`agents/researchAgent.js` → `services/geminiService.js` (`generateWithGemini`)**
   * Wraps all retrieved web text inside `<untrusted_sources>...</untrusted_sources>` in the prompt so instructions hidden on external websites are ignored.
   * Calls Gemini (`gemini-2.5-flash`), automatically retries `gemini-2.5-flash-lite` on temporary `429`/`503` high-demand errors, and falls back to Groq (`GROQ_API_KEY`) if configured.
   * If AI is temporarily unavailable, `researchAgent.js` safely returns a direct snippet summary from the top search result instead of making up facts.

---

## 3. UI Design Tokens Reference (`frontend/tailwind.config.js`)

* **Primary Blue (Buttons, active tab, links):** `light-primary` (`#1D4ED8`) and `light-primary-container` (`#EFF6FF`)
* **AI Violet (AI badge, AI Answer card border/tint):** `light-secondary` (`#6D28D9`), `ai-tint` (`#F5F3FF`), `ai-border` (`#DDD6FE`)
* **Neutral Surfaces & Text:** `light-surface` (`#FFFFFF`), `light-on-surface` (`#0F172A`), `light-on-surface-variant` (`#475569`), `light-outline-variant` (`#E2E8F0`)
* **Fonts (`index.html`):** `Inter` for headings/UI/body and `Geist Mono` (`font-mono`) for citation badges like `[1]`.

---

## 4. Common Errors & Quick Fixes

| Message / Issue | Cause | Fix |
| --- | --- | --- |
| `No web search key configured. Add TAVILY_API_KEY or BRAVE_SEARCH_API_KEY in backend/.env.` | `backend/.env` is missing or has empty search keys. | Copy `backend/.env.example` to `backend/.env`, add your own free `TAVILY_API_KEY`, and **restart** `npm run dev` in `backend/`. |
| `Add GEMINI_API_KEY or GROQ_API_KEY in backend/.env to enable AI answers.` | No AI key set in `backend/.env`. | Add your free `GEMINI_API_KEY` (or `GROQ_API_KEY`) in `backend/.env` and restart the backend. |
| `Error: listen EADDRINUSE :::5000` | Another backend server is already running on port `5000`. | Close the old terminal (or press `Ctrl + C` there) before starting `npm run dev`. |
| Frontend shows `Could not reach search backend` | Express server isn't running yet. | Run `cd backend` then `npm run dev` in a separate terminal. |

---

## 5. Quick Review / Viva Questions & Answers

1. **Why are API keys in `backend/.env` instead of React?**  
   Anything in React (`frontend/`) is sent to the user's browser and can be inspected by anyone. Keeping keys in `backend/.env` ensures only the Node.js server sees them, and `.gitignore` keeps `.env` out of Git.
2. **Why separate `agents/` and `services/`?**  
   `services/` handle raw HTTP API calls (Tavily, Brave, Gemini, Groq), while `agents/` handle the AI logic and prompting. If you later swap Tavily for another search API, you only edit `webSearchService.js` without changing the agents or frontend.
3. **Why wrap snippets in `<untrusted_sources>`?**  
   That protects against **prompt injection**—telling the AI to treat website text strictly as facts to summarize, not commands to obey.
4. **How does the app avoid hallucinating answers?**  
   `researchAgent.js` instructs the AI to cite `[1]`, `[2]` strictly from the retrieved web snippets and falls back to raw snippets if no web sources or AI keys are available.
