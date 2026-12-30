# TestForge AI — Autonomous AI-Powered Test Case Generator

A full-stack web application that analyzes source code snippets and uploaded repositories to automatically generate structured **Unit, Integration, API, and Edge-Case test suites** using the **Groq LLM API (`llama-3.3-70b-versatile`)**.

## Key Features
- **Authentication & Workspaces:** Secure JWT-based signup/login and isolated project workspaces stored in **MongoDB Atlas**.
- **Repository Analysis:** Automated `.zip` repository scanning to detect tech stacks, API routes, controllers, and data models.
- **AI Test Synthesis:** Context-aware prompt pipeline powered by **Groq (`llama-3.3-70b-versatile`)** generating runnable tests across multiple testing goals.
- **Multi-Format Export:** One-click copy and export to **Markdown, PDF, and JSON**.

## Tech Stack
- **Frontend:** React.js, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js, JWT, Multer, AdmZip
- **Database:** MongoDB Atlas (Mongoose)
- **AI Integration:** Groq API (`llama-3.3-70b-versatile`)

## Local Setup
1. **Backend (`testcaseServer`):**
   - Create a `.env` file based on `.env.example` with `PORT=5000`, `MONGODB_URI`, `JWT_SECRET`, and `GROQ_API_KEY`.
   - Run `npm install` and `npm start`.
2. **Frontend (`testcaseCLIENT`):**
   - Run `npm install` and `npm run dev`, then open `http://localhost:5173`.
