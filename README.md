# IntelliQuiz

An AI-powered full-stack quiz application that generates custom multiple-choice quizzes on any subject, evaluates answers with weak-area diagnostics and study suggestions, and tracks progress on a personal dashboard and global leaderboard.

## Features

- **AI Quiz Generation**: Create custom quizzes on any topic with selectable difficulty (`beginner`, `moderate`, `advanced`) and length (`5`, `10`, or `15` questions). Uses **Groq** as the primary LLM, **Google Gemini** as a fallback, and a built-in mock generator if no API keys are configured.
- **Instant Evaluation & Insights**: Scores submissions immediately, highlights weak topics, and generates tailored study suggestions.
- **User Dashboard & Analytics**: Tracks total quizzes taken, average score, best subject, recurring weak areas, and recent attempt history.
- **Leaderboard**: Displays top scores with filters for subject and difficulty.
- **Authentication**: JWT-based registration, login, and protected routes with bcrypt password hashing.
- **Flexible Storage**: Persists data in **MongoDB** via Mongoose, with automatic fallback to an in-memory store when MongoDB is unavailable.

## Tech Stack

- **Frontend**: React 18, Vite, React Router, Framer Motion, Axios
- **Backend**: Node.js, Express, Mongoose (MongoDB), JWT, bcryptjs
- **AI Providers**: Groq SDK (`llama-3.3-70b-versatile`), Google Generative AI (Gemini)

## Project Structure

```text
IntelliQ_MP/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Navbar, Footer, QuizCard, ProtectedRoute
│   │   ├── context/        # AuthContext, QuizContext
│   │   ├── pages/          # Home, Auth, Dashboard, GenerateQuiz, PlayQuiz, Results, Leaderboard
│   │   ├── services/       # Axios API client
│   │   └── styles/         # App.css
│   └── package.json
└── server/                 # Express + MongoDB backend
    ├── src/
    │   ├── config/         # Database connection
    │   ├── data/           # In-memory fallback store
    │   ├── middleware/     # JWT authentication middleware
    │   ├── models/         # User & QuizAttempt Mongoose models
    │   ├── routes/         # auth, quiz, leaderboard & analytics routes
    │   ├── services/       # AI question generator & quiz evaluator
    │   └── index.js
    ├── .env.example
    └── package.json
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (optional — falls back to in-memory storage if not running)
- A [Groq API key](https://console.groq.com/) or [Google Gemini API key](https://aistudio.google.com/) (optional — falls back to mock questions if omitted)

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Configure and start the backend

```bash
cd server
npm install
```

Create a `.env` file in `server/` based on `server/.env.example`:

```env
PORT=5000
JWT_SECRET=change_this_to_any_long_random_secret_string_minimum_32_chars
MONGODB_URI=mongodb://localhost:27017/intelliquiz
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
GEMINI_API_KEY=your_gemini_api_key_here
CLIENT_ORIGIN=http://localhost:5173
```

Start the server:

```bash
npm run dev
```

The API will run at `http://localhost:5000`.

### 3. Start the frontend

Open a new terminal in the project root:

```bash
cd client
npm install
npm run dev
```

The app will open at `http://localhost:5173`.

## Usage

1. **Register or Log In**: Create an account from the landing page to access quizzes and save your progress.
2. **Generate a Quiz**: Choose a subject (or type your own), pick a difficulty (`beginner`, `moderate`, or `advanced`), and select `5`, `10`, or `15` questions.
3. **Play & Submit**: Navigate through the questions, select your answers, and submit to receive your score.
4. **Review Results**: Inspect your percentage, per-topic performance, weak areas, and study suggestions.
5. **Track Progress**: Visit the **Dashboard** for personal analytics and the **Leaderboard** to compare scores by subject and difficulty.

## Environment Variables (`server/.env`)

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Port for the Express server | `5000` |
| `JWT_SECRET` | Secret key used to sign JWT tokens | — |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/intelliquiz` |
| `GROQ_API_KEY` | Primary AI provider API key | — |
| `GROQ_MODEL` | Groq model identifier | `llama-3.3-70b-versatile` |
| `GEMINI_API_KEY` | Fallback AI provider API key | — |
| `CLIENT_ORIGIN` | Allowed CORS origin for the frontend | `http://localhost:5173` |

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Server status, active AI mode, and database mode |
| `POST` | `/auth/register` | No | Register a new user and return a JWT |
| `POST` | `/auth/login` | No | Authenticate an existing user and return a JWT |
| `GET` | `/auth/me` | Yes | Fetch the currently authenticated user |
| `POST` | `/quiz/generate` | Yes | Generate quiz questions (`subject`, `difficulty`, `questionCount`) |
| `POST` | `/quiz/evaluate` | Yes | Evaluate submitted answers and save the attempt |
| `GET` | `/leaderboard` | No | Top 20 attempts (supports `?subject=` and `?difficulty=`) |
| `GET` | `/analytics/:userId` | Yes | Personal stats, weak areas, and attempt history |

## Production Build

To build the frontend for production:

```bash
cd client
npm run build
```

To run the backend in production mode:

```bash
cd server
npm start
```
