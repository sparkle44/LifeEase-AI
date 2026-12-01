# LifeEase AI

<div align="center">

<img src="assets/banner.svg" alt="LifeEase AI banner" width="100%">

**A local-first productivity and learning workspace for tasks, finance, notes, study tools, and browser-based utilities.**

![LifeEase AI version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-unknown-lightgrey)
![Primary language](https://img.shields.io/badge/primary_language-JavaScript-f7df1e)
![React](https://img.shields.io/badge/React-18.3.1-61dafb)
![FastAPI](https://img.shields.io/badge/FastAPI-0.165.0-009688)
![SQLite](https://img.shields.io/badge/SQLite-local-003b57)

</div>

## Overview

LifeEase AI combines a React workspace, a FastAPI/SQLite backend, and browser-only tools in one application. It covers planning, notes, finance, document extraction, CV creation, study prompts, games, calculators, and optional AI chat through Ollama.

**Problem.** Productivity users often split daily planning, learning, finance tracking, and writing support across separate applications. Many AI tools also require paid accounts or send prompts to external services.

**Approach.** LifeEase stores tasks, notes, transactions, and preferences in local SQLite. It serves the React interface through Vite and sends AI requests only to a local Ollama service. Calculators and generators run in the browser and do not upload their inputs.

## Demo

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/01-dashboard.png" alt="LifeEase AI dashboard" width="100%">
      <p align="center"><b>Dashboard</b></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/02-tools.png" alt="LifeEase AI everyday tools" width="100%">
      <p align="center"><b>Everyday tools</b></p>
    </td>
  </tr>
</table>

## Key Features

- Persistent tasks, notes, finance transactions, and workspace preferences in SQLite.
- Local AI chat and prompt tools backed by Ollama; `/api/ai/status` checks the selected model.
- PDF/TXT upload, text extraction, document summarization, MCQ generation, and document questions.
- A print-ready CV maker that uses the browser print dialog to save as PDF.
- Browser-only calculators, QR/password tools, text utilities, and unit conversions.
- Pomodoro timer, calendar events, memory/number/word/quiz/math games.
- English/Urdu navigation toggle and dark/light themes.

## System Architecture

```mermaid
flowchart LR
  Browser[React/Vite browser app]
  API[FastAPI application]
  SQLite[(SQLite lifeease.db)]
  Ollama[Local Ollama API]
  Files[PDF or TXT upload]

  Browser -->|JSON fetch| API
  API -->|SQLAlchemy| SQLite
  API -->|/api/chat or /api/generate| Ollama
  Browser -->|multipart upload| API
  Files --> API
  API -->|Extracted text| Browser
```

The React application communicates with FastAPI through `/api` JSON routes. SQLAlchemy maps tasks, notes, transactions, and preferences to SQLite. AI routes check the configured Ollama model, send chat messages or generated prompts through the Ollama `/api/chat` endpoint, and return text responses. PDF/TXT content is extracted by the backend and may be sent to the local model as document context.

## Tech Stack

| Category | Technology | Version/source |
|---|---|---|
| Frontend | React | 18.3.1 |
| Frontend | React Router | 6.28.1 |
| Frontend | Vite | 6.4.6 installed; 6.0.5 declared |
| Frontend | Lucide React | 0.468.0 |
| Frontend | qrcode.react | 4.2.0 |
| Backend | Python | 3.11+ recommended |
| Backend | FastAPI | `>=0.115,<1`; 0.165.0 installed |
| Backend | Uvicorn | `>=0.30,<1`; 0.55.0 installed |
| Backend | SQLAlchemy | `>=2.0,<3`; 2.1.9 installed |
| Database | SQLite | No separate server |
| AI | Ollama | Local service |
| AI model | Gemma | `gemma3:1b` default |
| Document parsing | pypdf | `>=5.0,<7`; 6.21.4 installed |

<p>
<img src="https://skillicons.dev/icons?i=react,vite,js,python,fastapi,sqlite" alt="React, Vite, JavaScript, Python, FastAPI and SQLite">
</p>

## Project Structure

```text
project 3/
├── backend/
│   ├── app/
│   │   ├── ai.py                 # Ollama status and chat generation
│   │   ├── database.py           # SQLAlchemy engine and session dependency
│   │   ├── models.py             # Task, Note, Transaction, Preference models
│   │   └── routes/
│   │       ├── ai.py             # AI status/chat/generate endpoints
│   │       ├── data.py           # Workspace CRUD endpoints
│   │       └── documents.py      # PDF/TXT extraction endpoint
│   ├── .env.example              # Backend environment template
│   └── requirements.txt          # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Routes and application components
│   │   ├── api.js                # Shared frontend API wrapper
│   │   ├── tools.js              # Tool catalog and prompts
│   │   └── styles.css            # Application styles
│   ├── .env.example              # Frontend environment template
│   └── package.json              # Frontend scripts and dependencies
├── docs/screenshots/              # README screenshots
├── assets/banner.svg              # README banner
└── start.bat                      # Starts backend and frontend in Windows terminals
```

## Getting Started

### Prerequisites

- Windows 10/11
- Node.js 20 or newer
- Python 3.11 or newer
- Ollama for AI features
- Internet access only for initial dependency/model installation

### Installation

Run commands from the repository root.

```powershell
cd backend
py -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
copy .env.example .env

cd ..\frontend
npm install
```

Install the default local model:

```powershell
ollama pull gemma3:1b
```

### Configuration

Create `backend/.env` from `backend/.env.example`.

| Variable | Required | Read by | Description | Example |
|---|---:|---|---|---|
| `OLLAMA_BASE_URL` | No | Backend | Ollama API base URL | `http://localhost:11434` |
| `OLLAMA_MODEL` | No | Backend | Model expected by status/chat routes | `gemma3:1b` |
| `DATABASE_URL` | No | Backend | SQLAlchemy SQLite/database URL | `sqlite:///./lifeease.db` |
| `FRONTEND_ORIGIN` | No | Backend | Comma-separated CORS origins | `http://localhost:5173,http://127.0.0.1:5173` |
| `VITE_API_URL` | No | Frontend | API origin; empty uses same-origin `/api` | `http://127.0.0.1:8011` |

Create `frontend/.env` when the frontend and backend use different origins:

```dotenv
VITE_API_URL=http://127.0.0.1:8011
```

> [!WARNING]
> Keep Ollama on the local machine and do not publish it publicly. Do not commit `.env` files or credentials.

### Run Locally

Start both services separately:

```powershell
# Terminal 1: backend
cd backend
.venv\Scripts\activate
python -m uvicorn app.main:app --reload
```

```powershell
# Terminal 2: frontend
cd frontend
npm run dev
```

Default URLs:

- Frontend: `http://localhost:5173`
- Swagger/OpenAPI: `http://localhost:8000/docs`
- Ollama: `http://localhost:11434`

The existing `start.bat` also starts both services after setup:

```powershell
start.bat
```

## Usage

### Dashboard and workspace

Open `/` for tasks, income, expenses, notes, quick tools, and recent activity. Tasks and notes are stored in SQLite; theme, language, favorites, recent activity, budget, calendar events, and Pomodoro sessions use browser local storage.

### AI chat

Open `/ai` or use the API:

```bash
curl -X POST "http://localhost:8000/api/ai/chat" \
  -H "Content-Type: application/json" \
  -d '{"message":"Explain binary search simply","history":[]}'
```

```json
{
  "response": "A model-generated explanation."
}
```

The exact response depends on the installed Ollama model.

### Task API

```bash
curl -X POST "http://localhost:8000/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{"title":"Prepare project demo","done":false}'
```

## API Reference

Authentication is not implemented. The API is intended for local use.

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/ai/status` | Ollama connection and model status |
| POST | `/api/ai/chat` | Chat with recent history |
| POST | `/api/ai/generate` | Generate text from a prompt and optional context |
| POST | `/api/documents/extract` | Extract text from PDF or UTF-8 TXT |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/{task_id}` | Update task |
| DELETE | `/api/tasks/{task_id}` | Delete task |
| GET | `/api/notes` | List notes |
| POST | `/api/notes` | Create note |
| PUT | `/api/notes/{note_id}` | Update note |
| DELETE | `/api/notes/{note_id}` | Delete note |
| GET | `/api/finance` | List transactions |
| POST | `/api/finance` | Create transaction |
| DELETE | `/api/finance/{transaction_id}` | Delete transaction |
| GET | `/api/preferences/{key}` | Read preference |
| PUT | `/api/preferences/{key}` | Update preference |

Interactive Swagger/OpenAPI documentation is generated by FastAPI at `/docs`.

<details>
<summary>Document extraction example</summary>

```bash
curl -X POST "http://localhost:8000/api/documents/extract" \
  -F "file=@document.pdf"
```

```json
{
  "filename": "document.pdf",
  "text": "Extracted text, limited to 12,000 characters."
}
```

</details>

## Deployment

There is no Dockerfile, infrastructure configuration, deployment workflow, or cloud deployment setup in this repository. The supported setup in the source is local Windows execution.

For a local production-style frontend build:

```powershell
cd frontend
npm run build
npm run preview
```

Keep the FastAPI service bound to the local machine unless the CORS origin and network exposure are intentionally reviewed.

## Testing and Quality

The repository does not contain a test suite, linter configuration, type-check configuration, or CI workflow.

Available verification commands:

```powershell
cd frontend
npm run build
```

```powershell
cd backend
.venv\Scripts\activate
python -m compileall -q app
```

No coverage report is generated.

## Security

- The backend has no authentication or per-user account model; SQLite data is shared locally.
- `/api/ai/chat` and `/api/ai/generate` use an in-memory rate limit of 20 requests per client per 60 seconds.
- File uploads are limited to 8 MB and restricted to `.pdf` or `.txt`.
- AI requests are sent only to the configured local Ollama base URL.
- CORS is controlled by `FRONTEND_ORIGIN`.
- Pydantic limits validate API payload sizes and allowed task/finance values.
- The SQLite database and backend are not encrypted at rest.
- Ollama is not exposed to the internet by this project, but it can be bound publicly by an external Ollama configuration.

## Challenges and Learnings

- **Local AI availability:** the backend separates Ollama reachability from model availability so the UI can distinguish an offline service from a missing model.
- **Browser/backend split:** calculation and password tools run in React, while persistent data and document extraction use FastAPI and SQLite.
- **Long document limits:** PDF/TXT extraction is capped by file size and extracted text length to keep Ollama prompts bounded.
- **Windows startup:** `start.bat` checks the virtual environment and installed frontend dependencies before launching both services.

## Roadmap

<!-- TODO: Confirm owner-approved roadmap items. -->

- [ ] Add automated backend and frontend tests.
- [ ] Add CI workflow and lint/build checks.
- [ ] Add a license and author metadata.
- [ ] Add Docker Compose for repeatable local startup.
- [ ] Add authentication and isolated per-user SQLite data.
- [ ] Persist chat history and remaining browser-only preferences in SQLite if desired.

## Contributing

No contribution policy or issue template is currently included. Contributors should add an issue or change request before making larger changes.

## License

No `LICENSE` or license declaration was found in the repository, so reuse terms are **unknown**. Add a license file before distributing or contributing as an open-source project.

## Author

<!-- TODO: Replace with the owner name, GitHub profile, and LinkedIn profile. -->

- Name: [YOUR NAME]
- GitHub: [USERNAME]
- LinkedIn: [URL]
