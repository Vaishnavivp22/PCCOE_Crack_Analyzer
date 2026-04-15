# CrackAnalyzer — CLAUDE.md

## Quick Start

```bash
# From project root
cd backend
python main.py
# Flask dev server starts at http://localhost:5000
```

Requires `.env` at project root (see Environment below).

## Architecture

```
PCCOE/
├── backend/
│   ├── main.py               # Flask app entry point, /analyze POST route
│   ├── model_inference.py    # Roboflow InferenceHTTPClient, run_workflow()
│   ├── width_pipeline.py     # CV pipeline: polygon → mask → skeleton → widths
│   ├── static/
│   │   ├── script.js         # Fetch /analyze, preview image, show results
│   │   └── style.css
│   ├── templates/
│   │   └── index.html        # Single-page UI served by Flask
│   └── uploads/              # Temp storage for uploaded images
├── venv/                     # Python virtualenv
├── context.md                # Project history and bug log
└── .env                      # ⚠️ Not committed — stores API key
```

## Environment

Create `.env` in project root:
```
ROBOFLOW_API_KEY=your_roboflow_private_api_key_here
```

`main.py` must load it:
```python
from dotenv import load_dotenv
load_dotenv()
```

`model_inference.py` must read it via `os.environ.get("ROBOFLOW_API_KEY")` — **never hardcode**.

## Roboflow Model

- Workspace: `crackanalyzer`
- Workflow ID: `custom-workflow-4`
- API URL: `https://serverless.roboflow.com`
- Returns: polygon predictions with `points` array

## Key Data Flow

1. User uploads image → POST `/analyze`
2. `main.py` saves file to `uploads/`, calls `run_inference(file_path)`
3. `model_inference.py` calls Roboflow workflow, returns polygon result
4. `width_pipeline.py` extracts polygon, creates mask, skeletonizes, measures width
5. Width converted from pixels → mm using FOV formula (300mm distance, 70° HFOV)
6. JSON response: `avg_width_mm`, `min_width_mm`, `max_width_mm` (+ px equivalents)

## Gotchas

- **Hardcoded API key**: `model_inference.py` currently has `api_key="OVibTUhgwRe3U4dZaQTf"` hardcoded — this key was exposed and must be regenerated. Fix: use `os.environ.get("ROBOFLOW_API_KEY")`.
- **No .env loaded**: `main.py` doesn't yet call `load_dotenv()` — needs `python-dotenv` install and import.
- **FOV assumptions**: Width calculation assumes 300mm distance and 70° HFOV — only valid for specific capture setup.
- **Single crack only**: `extract_points()` only uses `predictions[0]` — ignores multiple cracks.
- **Chrome DevTools 404**: `/.well-known/appspecific/com.chrome.devtools.json` — safe to ignore.

## Dependencies

Core: `flask`, `inference_sdk`, `numpy`, `opencv-python`, `scikit-image`, `python-dotenv`

Install:
```bash
pip install flask inference-sdk numpy opencv-python scikit-image python-dotenv
```
