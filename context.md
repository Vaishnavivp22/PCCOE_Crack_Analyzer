# CrackAnalyzer Project — Claude Code Context

## Project Overview
A web application that detects and analyzes cracks in images using a custom-trained Roboflow model, served via a Flask backend with a frontend (HTML/CSS/JS).

---

## Project Structure (inferred)
```
PCCOE/
├── backend/
│   ├── main.py               # Flask app entry point
│   └── model_inference.py    # Roboflow inference logic
├── static/
│   ├── style.css
│   └── script.js
├── templates/
│   └── (HTML templates for Flask)
├── venv/                     # Python virtual environment
└── .env                      # ⚠️ Must be created — stores API key (do NOT commit)
```

---

## Tech Stack
| Layer | Technology |
|---|---|
| Language | Python |
| Web Framework | Flask |
| ML Model | Roboflow (custom-trained crack detection) |
| Inference SDK | `inference_sdk` (InferenceHTTPClient) |
| Frontend | HTML + CSS + JS (static files) |
| Deployment | Local dev server (localhost) |

---

## Roboflow Model Details
- **Workspace:** `crackanalyzer`
- **Workflow ID:** `custom-workflow-4`
- **API URL:** `https://serverless.roboflow.com`
- **Auth:** API key via environment variable `ROBOFLOW_API_KEY`

---

## Key Files

### `backend/model_inference.py` — Correct Version
```python
import os
from inference_sdk import InferenceHTTPClient

client = InferenceHTTPClient(
    api_url="https://serverless.roboflow.com",
    api_key=os.environ.get("ROBOFLOW_API_KEY")  # Load from env, never hardcode
)

def run_inference(file_path):
    result = client.run_workflow(
        workspace_name="crackanalyzer",
        workflow_id="custom-workflow-4",
        images={"image": file_path},
        use_cache=True
    )
    return result
```

### `backend/main.py` — Flask App (partial, inferred)
```python
from flask import Flask, request, jsonify
from model_inference import run_inference

app = Flask(__name__)

@app.route('/')
def index():
    return app.send_static_file('index.html')  # or render_template(...)

@app.route('/analyze', methods=['POST'])
def analyze():
    # Receives uploaded image, calls run_inference(file_path)
    # Returns result as JSON
    ...
```

---

## Environment Setup

### `.env` file (create in project root, never commit to Git)
```
ROBOFLOW_API_KEY=your_roboflow_private_api_key_here
```

### Load `.env` in Flask app
Install dotenv:
```bash
pip install python-dotenv
```
Add to top of `main.py`:
```python
from dotenv import load_dotenv
load_dotenv()
```

### `.gitignore` — make sure this exists
```
.env
venv/
__pycache__/
*.pyc
```

---

## Bug History & Fixes

### Bug 1: `401 Unauthorized — Invalid API Key` ✅ FIXED
- **Error:** `HTTPCallErrorError: 401 Client Error: Unauthorized for url: https://serverless.roboflow.com/crackanalyzer/workflows/custom-workflow-4`
- **Root Cause:** API key was hardcoded and invalid/expired.
- **Fix:** Move API key to `.env` file and load via `os.environ.get("ROBOFLOW_API_KEY")`.
- **Action Required:** Regenerate Roboflow API key at roboflow.com → Settings → API Keys (old key was exposed in chat).

### Non-Bug: `404 for /.well-known/appspecific/com.chrome.devtools.json`
- This is Chrome probing for DevTools config. Safe to ignore — not a real error.

---

## How to Run Locally

```bash
# 1. Activate virtual environment
cd C:\Users\Vupaw\Desktop\PCCOE
venv\Scripts\activate        # Windows CMD
# OR
.\venv\Scripts\Activate.ps1  # PowerShell

# 2. Set API key (if not using .env)
set ROBOFLOW_API_KEY=your_key_here   # CMD
$env:ROBOFLOW_API_KEY="your_key"     # PowerShell

# 3. Run Flask
cd backend
python main.py
```

---

## What's Working
- [x] Flask server starts and serves frontend (GET `/` → 200)
- [x] Static files load (CSS, JS → 304 cached)
- [x] POST `/analyze` endpoint exists and calls `run_inference()`
- [ ] `/analyze` returning 500 — was caused by bad API key (fix above)

---

## Next Steps / TODO
- [ ] Confirm `/analyze` works end-to-end after API key fix
- [ ] Add proper error handling in `analyze()` route (try/except, return JSON errors)
- [ ] Display inference results on the frontend (bounding boxes, confidence scores?)
- [ ] Consider adding image preview before submission
- [ ] (Optional) Add loading spinner during inference call
- [ ] (Optional) Deploy to a cloud server (Railway, Render, etc.)

---

## Notes for Claude Code
- The user is on **Windows**, using **VS Code** or similar, with a `venv` at `C:\Users\Vupaw\Desktop\PCCOE\venv`
- The old hardcoded API key (`OVibTUhgwRe3U4dZaQTf`) has been **exposed and must be regenerated** — do not reuse it
- The Flask app serves both frontend and backend from the same process
- Ask the user to share `main.py` and `model_inference.py` in full so you can continue debugging
