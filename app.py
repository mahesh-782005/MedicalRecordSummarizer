from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

app = FastAPI()

# Enable CORS so the React frontend (port 3000) can talk to this backend (port 5000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = "local_medical_model"

try:
    tokenizer = AutoTokenizer.from_pretrained(MODEL_DIR)
    model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_DIR)
    model.eval()
    print("Medical model loaded successfully from local_medical_model!")
except Exception as e:
    print(f"Error loading model: {e}")
    tokenizer = None
    model = None

class SummarizeRequest(BaseModel):
    text: str

@app.post("/api/summarize")
async def summarize(request: SummarizeRequest):
    if model is None or tokenizer is None:
        return {"summary": "Error: medical model could not be loaded on the server. Please check the backend console."}

    try:
        inputs = tokenizer(request.text, return_tensors="pt", truncation=True, max_length=1024)
        with torch.no_grad():
            outputs = model.generate(**inputs, max_new_tokens=256, do_sample=False)
        summary = tokenizer.decode(outputs[0], skip_special_tokens=True)
        return {"summary": summary}
    except Exception as e:
        return {"summary": f"An error occurred during inference: {str(e)}\n\nMake sure your model's inference function is being called correctly."}