FROM node:24-slim AS ui
WORKDIR /ui
COPY package*.json ./
RUN npm ci --include=dev
COPY index.html main.jsx Landscape.jsx style.css vite.config.mjs ./
RUN npm run build
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir -r requirements.txt
COPY RAG_app.py .
COPY --from=ui /ui/dist dist
EXPOSE 8501
CMD ["uvicorn","RAG_app:app","--host","0.0.0.0","--port","8501"]
