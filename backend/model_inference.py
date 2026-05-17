import os
from dotenv import load_dotenv
from inference_sdk import InferenceHTTPClient

load_dotenv()

client = InferenceHTTPClient(
    api_url="https://serverless.roboflow.com",
    api_key=os.getenv("API_KEY")
)

def run_inference(file_path):
    result = client.run_workflow(
        workspace_name="crackanalyzer",
        workflow_id="detect-count-and-visualize",
        images={"image": file_path},
        use_cache=True
    )
    return result