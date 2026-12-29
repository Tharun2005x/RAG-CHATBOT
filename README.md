# Folio

React and Tailwind frontend with FastAPI, LangChain document loaders and Chroma.
Use Python 3.11 and Node 24. From PowerShell run

```
py -3.11 -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
npm.cmd ci
npm.cmd run build
.\.venv\Scripts\python -m uvicorn RAG_app:app --host 127.0.0.1 --port 8501
```

Open http://127.0.0.1:8501 or use docker compose up --build instead.
For frontend development run npm.cmd run dev alongside the API.

Copy .env.example to .env if missing. Fill in only the credentials you need.
Use COHERE_API_KEY for Cohere chat and reranking, GOOGLE_API_KEY for Gemini, HF_TOKEN for Hugging Face. Keep .env private.
The backend reads .env for each request. Process environment variables take priority.
Select the matching provider in the sidebar. Chat history clears on refresh.
General chat needs no files. Each upload creates a new library in data/library.
The first upload downloads MiniLM. Earlier provider-specific indexes require re-upload.
Up to five recent turns and retrieved excerpts go to the selected provider.
Optional Cohere reranking sends the query and candidates to Cohere.
The local default has no login. Keep it on localhost.

## Render deployment

[Deploy to Render](https://render.com/deploy?repo=https://github.com/Tharun2005x/RAG-CHATBOT)

Set COHERE_API_KEY on Render. Public visitors use your API quota. Configure spending
limits with your providers. Only add an inference-only HF_TOKEN or GOOGLE_API_KEY
if you intend to share their quota. Never publish your .env file.

Render uses anonymous browser cookies for library access. Do not upload sensitive
documents. Closing a session may lose access without deleting stored files.
Storage is temporary. Each process allows 100 chat requests and 12 upload batches
per rolling hour, with 20 chats and 3 uploads per browser session. Limits reset
when the service restarts. Only the default model for each provider is available.
