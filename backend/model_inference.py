import os
import base64
from dotenv import load_dotenv
import requests

load_dotenv()

API_KEY = os.getenv("API_KEY")
API_URL = os.getenv("API_URL")

def run_inference(image_path):
    with open(image_path, "rb") as f:
        image_b64 = base64.b64encode(f.read()).decode("utf-8")

    response = requests.post(API_URL, json={
        "api_key": API_KEY,
        "inputs": {
            "image": {
                "type": "base64",
                "value": image_b64
            }
        }
    })

    response.raise_for_status()
    return response.json()["outputs"]
