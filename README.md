# 🛡️ CyberShield AI
### AI-Powered Cybersecurity Threat Intelligence Platform

CyberShield AI is an AI-powered cybersecurity platform designed to help security teams explore cybersecurity knowledge, analyze threats, and manage security events through an interactive dashboard and an intelligent AI assistant.

The platform combines a FastAPI backend, React frontend, and Retrieval-Augmented Generation (RAG) to provide context-grounded cybersecurity assistance.

---

## 🚀 Key Features

### 🧠 AI Threat Intelligence
- AI-powered cybersecurity question answering.
- Groq LLM integration.
- Retrieval-Augmented Generation (RAG).
- Context-based responses using cybersecurity documentation.
- Retrieved source information and similarity scores.

### 📚 Knowledge Management
- Cybersecurity knowledge ingestion.
- Text embeddings using Sentence Transformers.
- Semantic search using ChromaDB.
- Configurable chunk size, overlap, and retrieval settings.

### 🔐 Security & Authentication
- User registration and login.
- JWT-based authentication.
- Access and refresh token configuration.
- Role-based access control.
- Protected API endpoints.

### 📊 Security Operations Dashboard
- Security events management.
- Alerts management.
- Incident management.
- Dashboard summary and security information.

---

## 🏗️ Architecture

```text
                  React Frontend
                        |
                        v
                  FastAPI Backend
                        |
          +-------------+-------------+
          |             |             |
       Auth API     Security APIs   Intelligence API
          |             |             |
          +-------------+-------------+
                        |
                  Application Services
                        |
              +---------+----------+
              |                    |
          Database             RAG Pipeline
                                   |
                          Sentence Transformers
                                   |
                              ChromaDB
                                   |
                              Groq API
                                   |
                              AI Response
```

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT |
| AI / LLM | Groq API, GPT-OSS 120B |
| RAG | Retrieval-Augmented Generation |
| Vector Database | ChromaDB |
| Embeddings | Sentence Transformers |
| API Documentation | OpenAPI, Swagger UI |

---

## 📁 Project Structure

```text
cybershield-ai/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       └── endpoints/
│   │   ├── core/
│   │   ├── models/
│   │   ├── services/
│   │   │   └── rag/
│   │   └── knowledge_base/
│   ├── storage/
│   ├── requirements.txt
│   └── index_knowledge.py
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   └── routes/
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/diaamohamed26/cybershield-ai.git
cd cybershield-ai
```

### 2. Backend setup

```bash
cd backend

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file inside the backend directory:

```env
APP_NAME=CyberShield AI
APP_ENV=development

JWT_SECRET_KEY=your_secure_random_secret
JWT_ALGORITHM=HS256

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b

RAG_EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
RAG_COLLECTION_NAME=cybershield_knowledge
RAG_PERSIST_DIRECTORY=./storage/chroma

RAG_CHUNK_SIZE=800
RAG_CHUNK_OVERLAP=150
RAG_TOP_K=5
RAG_SIMILARITY_THRESHOLD=0.35

FRONTEND_URL=http://localhost:5173
```

Use your own secure JWT secret and Groq API key. Never commit `.env` to GitHub.

### 4. Start the backend

```bash
uvicorn app.main:app --reload
```

Backend:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 5. Initialize the RAG knowledge base

From the backend directory:

```bash
python index_knowledge.py
```

This processes the available cybersecurity knowledge documents and indexes their embeddings in ChromaDB.

### 6. Frontend setup

Open another terminal:

```bash
cd frontend

npm install
npm run dev
```

Frontend:

http://localhost:5173

---

## 🧠 How the RAG System Works

CyberShield AI uses Retrieval-Augmented Generation to ground AI answers in cybersecurity knowledge.

1. **Knowledge ingestion:** Documents are loaded from the cybersecurity knowledge base.
2. **Text processing:** Documents are divided into manageable chunks.
3. **Embedding generation:** Sentence Transformers converts chunks into vector embeddings.
4. **Vector storage:** ChromaDB stores the embeddings and associated metadata.
5. **Semantic retrieval:** User questions are converted into embeddings and relevant knowledge is retrieved.
6. **AI generation:** Retrieved context is sent to the Groq LLM.
7. **Grounded response:** The AI generates an answer using the retrieved context and returns source information.

---

## 🔌 API Overview

API base URL:

`/api/v1`

| Module | Endpoint | Method |
|---|---|---|
| Authentication | `/auth/register` | POST |
| Authentication | `/auth/login` | POST |
| Authentication | `/auth/me` | GET |
| Dashboard | `/dashboard/summary` | GET |
| Events | `/events` | API routes |
| Alerts | `/alerts` | API routes |
| Incidents | `/incidents` | API routes |
| Intelligence | `/intelligence/ask` | POST |
| Intelligence | `/intelligence/knowledge` | GET |
| Intelligence | `/intelligence/ingest` | POST |

For the complete API specification, open Swagger UI at `/docs`.

---

## 🔒 Security Notes

- Keep API keys and secrets in environment variables.
- Never commit `.env` files or production credentials.
- Use strong JWT signing secrets.
- Protect sensitive endpoints with authentication and authorization.
- Validate incoming API requests.
- Treat retrieved documents as untrusted input.

---

## 🎯 Project Goals

- Make cybersecurity knowledge easier to explore.
- Provide AI-assisted security analysis.
- Demonstrate practical RAG and LLM integration.
- Build a modular cybersecurity application.
- Combine modern web development with applied AI.

---

## 👨‍💻 Author

**Diaa Mohamed Abdelazize**

Full-Stack & AI Developer

- GitHub: [@diaamohamed26](https://github.com/diaamohamed26)
- LinkedIn: [Diaa Mohamed](https://linkedin.com/in/diaa-mohamed-a50460125)

---

⭐ If you find this project interesting, consider giving it a star!
