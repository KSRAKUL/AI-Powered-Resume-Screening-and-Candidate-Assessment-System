<div align="center">

<!-- Badges -->
<p>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Ollama-Local_LLM-FF6F00?style=for-the-badge" />
</p>

<!-- Title -->
# 🧠 HireSense AI

### AI-Powered Resume Screening & Candidate Assessment System

*Describe the role once. Drop in a stack of resumes. Rank, compare and shortlist.*

<br/>

[Features](#-features) · [Screenshots](#-screenshots) · [Workflow](#-workflow) · [Match Score](#-match-score) · [Architecture](#-architecture) · [Getting Started](#-getting-started) · [API Reference](#-api-reference) · [Project Structure](#-project-structure)

---

</div>

![Candidates ranked by match score, with the resume evidence for each skill](docs/images/ranking.png)

## ✨ Features

- **Batch upload:** drop in many PDF resumes at once and see them ranked as they are read
- **Skill detection:** required and nice-to-have skills are picked out of the job description, and you can change them or add your own
- **Explained score:** a match percentage, with the resume line that proves each skill
- **Side-by-side comparison:** every candidate against every skill in one table
- **Decisions and notes:** shortlist, maybe or reject, with search and filters
- **Interview questions:** suggested from each candidate's gaps and strengths
- **CSV export:** the ranked list with contact details, skills, decisions and notes
- **Optional AI report:** a written assessment from a local model through Ollama

Everything except the AI report works without Ollama. Click **Try it with a sample role and 4 resumes** to see it working.

---

## 📸 Screenshots

The people in these screenshots are fictional and come from the built-in sample.

**Describe the role.** Skills are picked out of the job description and marked as must-have or nice-to-have.

![Role screen with a job description and the detected skills](docs/images/role.png)

**Compare skills.** Every candidate against every skill.

![Table comparing four candidates across thirteen skills](docs/images/compare.png)

**Prepare the interview.** Questions based on each candidate's gaps and strengths.

![Suggested interview questions for one candidate](docs/images/questions.png)

---

## 🔁 Workflow

![Workflow: the job description becomes a skill list, resumes become text, both are matched and scored, then reviewed and exported, with an optional AI report](docs/images/workflow.svg)

---

## 🎯 Match Score

The score is the share of the role's skills found in the resume, where a must-have counts three times as much as a nice-to-have. It shows what the resume mentions, not how good the person is at it. Use it to decide who to read first.

Alternatives such as "FastAPI or Django" are listed as two separate skills. Remove one, or set both to nice-to-have, if either is enough.

---

## 🏗 Architecture

```
Browser: Next.js 16, React 19, Tailwind CSS 4      http://localhost:3000
   │  skill matching, scoring, decisions, export
   │
   │  POST /api/resumes  (one PDF)
   ▼
FastAPI backend                                     http://localhost:8000
   │  text and contact details from the PDF
   │
   │  POST /api/generate  (only for the AI report)
   ▼
Ollama, qwen2.5:3b (optional)                       http://localhost:11434
```

Skill matching runs in the browser, so scores update at once when you change the role.

---

## ⚙️ Tech Stack

### Frontend

| Technology | Version | Role |
|-----------|:-------:|------|
| [Next.js](https://nextjs.org/) | 16 | React framework — App Router, SSR, Turbopack dev server |
| [React](https://react.dev/) | 19 | Component-based UI with hooks |
| [TailwindCSS](https://tailwindcss.com/) | 4 | Utility-first CSS via PostCSS |
| [TypeScript](https://www.typescriptlang.org/) | 5 | Static type safety across all components |
| [Lucide React](https://lucide.dev/) | 1.17+ | Consistent, tree-shakeable SVG icon library |
| [Geist](https://vercel.com/font) | — | Premium sans-serif + monospace font by Vercel |

### Backend

| Technology | Role |
|-----------|------|
| [FastAPI](https://fastapi.tiangolo.com/) | High-performance async Python API framework |
| [Uvicorn](https://www.uvicorn.org/) | ASGI server with hot-reload for development |
| [pdfplumber](https://github.com/jsvine/pdfplumber) | Robust PDF → plain text extraction |
| [Requests](https://docs.python-requests.org/) | HTTP client for Ollama API communication |

### AI Engine

| Technology | Role |
|-----------|------|
| [Ollama](https://ollama.com/) | Run LLMs locally — zero cloud, zero cost, fully private |
| [Qwen 2.5 3B](https://huggingface.co/Qwen/Qwen2.5-3B) | Lightweight LLM optimized for structured, low-latency generation |

---

## 🚀 Getting Started

### Prerequisites

| Tool | Minimum Version | Download |
|------|:-:|------|
| Python | 3.10+ | [python.org](https://www.python.org/downloads/) |
| Node.js | 20.9+ | [nodejs.org](https://nodejs.org/) |
| Ollama (optional) | Latest | [ollama.com](https://ollama.com/download) |

### Step 1 — Clone the Repository

```bash
git clone https://github.com/KSRAKUL/AI-Powered-Resume-Screening-and-Candidate-Assessment-System.git
cd AI-Powered-Resume-Screening-and-Candidate-Assessment-System
```

### Step 2 — Install the Local LLM (optional, for AI reports)

```bash
# Pull the required model (one-time download, ~1.9 GB)
ollama pull qwen2.5:3b
```

> **Verify:** Visit `http://localhost:11434` in your browser — it should display *"Ollama is running"*.

### Step 3 — Set Up the Backend

```bash
# Create and activate a virtual environment
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server (auto-reloads on file changes)
cd backend
python main.py
```

> The API will be available at **http://localhost:8000**
>
> If you move or rename the project folder, run `python -m venv venv` again. The activation scripts store the full path.

### Step 4 — Set Up the Frontend

Open a **new terminal** window:

```bash
cd frontend

# Install Node.js dependencies
npm install

# Start the Next.js dev server
npm run dev
```

> The UI will be available at **http://localhost:3000**

### Step 5 — Start Screening 🎉

Open **[http://localhost:3000](http://localhost:3000)**, paste a job description, click **Continue to resumes**, and add your PDFs.

### Optional Settings

| Environment variable | Default | Used by |
|---|---|---|
| `HOST`, `PORT` | `127.0.0.1`, `8000` | Backend |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Backend |
| `OLLAMA_MODEL` | `qwen2.5:3b` | Backend |
| `OLLAMA_TIMEOUT_SECONDS` | `300` | Backend |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Frontend |

### Checks

```bash
# From backend/, with the virtual environment active
python -m unittest

# From frontend/ (npm test needs Node.js 22.18+)
npm test
npm run lint
npm run build
```

---

## 📡 API Reference

### `GET /api/health`

Check server status and Ollama connectivity.

```json
// Response
{
  "status": "ok",
  "ollama_online": true,
  "model_ready": true,
  "model": "qwen2.5:3b"
}
```

### `GET /api/skills`

The skills dictionary: a list of `{ "name", "spellings" }`.

### `POST /api/resumes`

Reads one resume. Send the PDF as `multipart/form-data` in the field `resume`.

```json
{
  "filename": "maya-fernandes.pdf",
  "name": "Maya Fernandes",
  "email": "maya.fernandes@example.com",
  "phone": "+1 555 010 0142",
  "years": 7,
  "text": "Full extracted text..."
}
```

`email`, `phone` and `years` are `null` when the resume does not state them. Errors: `400` for a file that is not a readable text PDF, `413` above 10 MB.

### `POST /api/assess`

Writes the optional AI report. Send JSON with `resume_text`, `job_description`, `matched_skills` and `missing_skills`. Returns `score` (out of 10), `category` and `report`, or `503` with the reason when the model is not available.

---

## 📂 Project Structure

```
├── README.md
├── requirements.txt                 # Python dependencies
├── docs/images/                     # README screenshots and workflow
├── backend/
│   ├── main.py                      # API routes and server start
│   ├── config.py                    # Settings
│   ├── schemas.py                   # API models
│   ├── data/skills.txt              # Skills dictionary (editable)
│   ├── services/
│   │   ├── pdf.py                   # PDF text extraction
│   │   ├── profile.py               # Name, contact details, experience
│   │   ├── skills.py                # Loads the dictionary
│   │   └── assessment.py            # AI report through Ollama
│   └── tests/
└── frontend/
    ├── public/samples/              # Sample resumes (fictional people)
    └── src/
        ├── app/                     # Layout, page, theme colors
        ├── components/
        │   ├── Workspace.tsx        # State and the two screens below
        │   ├── RoleSetup.tsx        # Screen 1: job description and skills
        │   ├── ReviewBoard.tsx      # Screen 2: ranking and comparison
        │   └── ...
        └── lib/
            ├── skills.ts            # Skill detection, matching, scoring
            ├── export.ts            # CSV export
            ├── questions.ts         # Interview questions
            ├── workspace.ts         # Saved work and sample data
            └── api.ts               # Backend calls
```

---

## 🔄 Skills Dictionary

Skills are detected from `backend/data/skills.txt`. Add one per line, with other spellings after a `|`, and reload the page:

```
Kubernetes | K8s
```

Matching uses whole words, so "Java" is not found inside "JavaScript". Skills that are not in the file can also be typed in for a single role.

---

## 🎨 Design

The theme colors are defined once, in `frontend/src/app/globals.css`. Change them there to restyle the whole app.

---

## 🛡️ Privacy & Security

| | |
|---|---|
| 🔒 **100% Local** | All AI inference runs on your machine. No resume data ever leaves your network. |
| 🗂️ **Saved in Your Browser** | Resume text, decisions and notes are kept in this browser's storage. **New role** clears them. PDFs are not saved. |
| 🚫 **Zero Telemetry** | No external API calls. No analytics. No tracking. No cloud dependencies. |

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. **Fork** the repository
2. **Create** your feature branch — `git checkout -b feature/my-feature`
3. **Commit** your changes — `git commit -m 'Add my feature'`
4. **Push** to the branch — `git push origin feature/my-feature`
5. **Open** a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

**Built with 💜 by [Rakul K S](https://github.com/KSRAKUL)**

*If this helped you, consider giving it a ⭐ on GitHub!*

</div>