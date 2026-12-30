
from flask import Flask, request, jsonify, render_template
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from openai import OpenAI
from dotenv import load_dotenv
from pathlib import Path
import os

# Project directory
BASE_DIR = Path(__file__).resolve().parent

# Load API key from .env
load_dotenv(BASE_DIR / ".env", override=True)
api_key = os.getenv("OPENAI_API_KEY")
print("API key loaded:", bool(api_key))

if not api_key:
    raise ValueError("OPENAI_API_KEY not found. Check your .env file.")

# Initialize Flask
app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

# Initialize OpenAI
client = OpenAI(api_key=api_key)

# Load embedding model
print("Loading embedding model...")

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-mpnet-base-v2"
)

# Load FAISS database
print("Loading FAISS database...")

vector_store = FAISS.load_local(
    str(BASE_DIR / "tcs_doc_index"),
    embeddings,
    allow_dangerous_deserialization=True
)

print("FAISS database loaded successfully!")
print("OpenAI client initialized successfully!")




# Chatbot API route
@app.route("/tcs", methods=["POST"])
def tcs_chatbot_api():

    data = request.get_json(silent=True)

    if not data or not isinstance(data.get("tcs_question"), str):
        return jsonify({
            "error": "Please provide a valid tcs_question"
        }), 400

    question = data["tcs_question"].strip()

    if not question:
        return jsonify({
            "error": "Question cannot be empty"
        }), 400

    try:
        context = vector_store.similarity_search(question, k=3)

        if not context:
            return jsonify({
                "question": question,
                "response_con": "Answer not found in TCS documents."
            })

        context_text = "\n\n".join(
            document.page_content for document in context
        )

        prompt = f"""
You are a TCS annual report assistant.

Answer the question using only the information
provided in the context below.

If the answer is not available in the context,
respond exactly:
Answer not found in TCS documents.

Question:
{question}

Context:
{context_text}
"""

        response = client.responses.create(
            model="gpt-4o-mini",
            input=prompt
        )

        return jsonify({
            "question": question,
            "response_con": response.output_text
        })

    except Exception as e:
        print("Error:", str(e))
        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
