# TCS GenAI Chatbot

## Project Description
A Generative AI chatbot that allows users to ask questions about the TCS Annual Report and receive relevant answers.

## Technologies Used
- Python
- Flask
- LangChain
- FAISS
- Sentence Transformers
- HTML
- CSS
- JavaScript

## Features
- Ask questions about the TCS Annual Report.
- Retrieves relevant information from the PDF.
- Provides answers through a simple chatbot interface.
- Uses FAISS for document search.

## Project Structure
- `app.py` – Main Flask application.
- `batchjob.py` – PDF processing and indexing.
- `templates/` – HTML templates.
- `static/` – CSS and JavaScript files.

## How to Run

1. Clone the repository.
2. Create and activate a Python virtual environment.
3. Install the required dependencies.
4. Configure the required environment variables.
5. Run the application:

```bash
python app.py
```

6. Open `http://127.0.0.1:5000/` in your browser.

## Note
- The TCS Annual Report PDF is not included in this repository.
- The FAISS vector database files are not included and must be generated before running the chatbot.
- Configure your API keys and other required environment variables in a local `.env` file.
- Do not upload API keys, passwords, or other sensitive information to GitHub.
