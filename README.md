# 🤖 MultiAgent Research Assistant

A Flask web app where **multiple AI agents work together** to research a topic. Each agent has a focused role (for example searching, writing, and reviewing), and a pipeline coordinates them to produce a final answer along with feedback on its quality.

🔗 **Live Demo:** [add your deployed link here]
🎬 **Demo Video:** [add a YouTube/Loom link here]

![Screenshot](docs/screenshot.png)

<!-- Add a screenshot or GIF at docs/screenshot.png -->

---

## ✨ Features

- 🧠 **Multi-agent workflow**: specialized agents collaborate instead of one prompt doing everything
- 🔎 **Tool use**: agents can call external tools such as web search
- 🔁 **Review and feedback loop**: a reviewer agent critiques the output
- 🌐 **Simple web UI** built with HTML, CSS, and JavaScript
- ⚡ **REST endpoint** (`/research`) that returns the result and feedback as JSON

---

## 🏗️ Architecture

```
User question (Web UI)
        │
        ▼
  Flask API  (app.py → /research)
        │
        ▼
  Pipeline   (pipeline.py)  coordinates the agents
        │
        ├──► Agent 1: Research   (agents.py + tools.py)
        ├──► Agent 2: Writer     (agents.py)
        └──► Agent 3: Reviewer   (agents.py)  → feedback
        │
        ▼
  JSON response → shown in the UI
```

> Update the agent names above to match the roles in your `agents.py`.

---

## 🛠️ Tech Stack

| Layer        | Technology                                                      |
| ------------ | --------------------------------------------------------------- |
| Language     | Python 3.10+                                                    |
| Backend      | Flask                                                           |
| Agents / LLM | _(e.g., LangChain + Groq / OpenAI, update to match your code)_  |
| Tools        | _(e.g., Tavily / DuckDuckGo search, update to match your code)_ |
| Frontend     | HTML, CSS, vanilla JavaScript                                   |

---

## 📁 Project Structure

```
MultiAgent/
├── app.py              # Flask app and API routes
├── agents.py           # Agent definitions and prompts
├── pipeline.py         # Orchestrates the agents
├── tools.py            # Tools the agents can call
├── templates/
│   └── index.html      # Web UI
├── static/
│   ├── css/style.css   # Styling
│   └── js/script.js    # Frontend logic
├── requirements.txt
├── .env.example
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10 or higher
- API key(s) for your LLM and search provider

### 1. Clone the repository

```bash
git clone https://github.com/HarshithViswanath/MultiAgent.git
cd MultiAgent
```

### 2. Create a virtual environment

```bash
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Copy `.env.example` to `.env` and add your keys:

```bash
cp .env.example .env
```

```env
GROQ_API_KEY=your_key_here
```

> Use the exact key names your code reads. **Never commit your `.env` file.**

### 5. Run the app

```bash
python app.py
```

Open **http://127.0.0.1:5000** in your browser.

---

## 🔌 API

### `POST /research`

Runs the agent pipeline on a topic.

**Request**

```json
{ "query": "Your research question" }
```

**Response**

```json
{
  "result": "...",
  "feedback": "..."
}
```

> Adjust the field names to match your `app.py`.

---

## 💡 How It Works

1. The user enters a topic in the web UI.
2. The Flask route passes it to the pipeline.
3. The research agent gathers information using its tools.
4. The writer agent turns the findings into a structured answer.
5. The reviewer agent critiques the answer and returns feedback.
6. The UI displays the result and the feedback.

---

## ⚙️ Design Decisions

- **Why multiple agents?** Splitting the work into focused roles gives more reliable results than one large prompt. _(Add your own reasoning.)_
- **Model choice:** _(Add which model you used and why.)_
- **Error handling:** failures return a JSON error with a 500 status, so the UI can show a clear message.

---

## ☁️ Deployment

Deployed on **Render** as a Python web service.

- **Build command:** `pip install -r requirements.txt`
- **Start command:** `gunicorn app:app --timeout 180 --workers 1 --threads 4`
- Add your API keys as environment variables in the Render dashboard.

---

## 🗺️ Roadmap

- [ ] Streaming responses
- [ ] Source citations in answers
- [ ] Save research history
- [ ] Add more specialized agents

---

## 📄 License

This project is licensed under the MIT License.

---

## 👤 Author

**Harshith Viswanath**

- GitHub: [@HarshithViswanath](https://github.com/HarshithViswanath)
- LinkedIn: (https://www.linkedin.com/in/harshith-v-2a81032b3)
