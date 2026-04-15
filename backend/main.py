from flask import Flask, render_template, request, jsonify
from model_inference import run_inference
from width_pipeline import compute_crack_width
import os

app = Flask(__name__)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.route("/")
def landing():
    return render_template("landing.html")


@app.route("/app")
def home():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        file = request.files["image"]

        file_path = os.path.join(UPLOAD_FOLDER, file.filename)
        file.save(file_path)

        result = run_inference(file_path)
        # print("Inference result:", result)
        width_result = compute_crack_width(result)

        return jsonify(width_result)
    except Exception as e:
        # log full traceback so we can diagnose
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Internal server error: {e}"}), 500


if __name__ == "__main__":
    app.run(debug=True)
