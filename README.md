# 🚀 InternIQ: AI-Powered Internship Matching Platform

InternIQ is a cutting-edge platform designed to bridge the gap between students and their dream internships. By leveraging advanced AI and vector similarity search, InternIQ analyzes your resume, matches you with the best-fitting opportunities, and provides a personalized roadmap to help you land the role.

![Dashboard Preview](https://raw.githubusercontent.com/SnehalProjects/InternshipFinder/main/public/preview.png) *(Note: Add a real preview image to your public folder and update this link)*

## ✨ Key Features

- **🧠 AI Resume Analysis**: Upload your resume (PDF/Docx) and let our AI automatically detect your skills, experience level, and predicted role.
- **🎯 Precise Matching**: Uses vector embeddings to match your profile against a database of internships with high accuracy.
- **📊 Interactive Insights**: 
    - **Match Breakdown**: Radar charts showing your fit across Required Match, Preferred Match, and Semantic Fit.
    - **Skill Comparison**: Clear visualization of matched vs. missing skills.
- **🛣️ Personalized Roadmaps**: Generate a week-by-week learning plan specifically tailored to bridge your skill gaps.
- **🎤 AI Mock Interviews**: Practice for your specific matched role with an AI-powered interview simulator.
- **💡 Project Suggester**: Get customized project ideas that will help you gain the exact missing skills required for a specific internship.
- **🎨 Premium UI**: A stunning, modern interface built with Glassmorphism, smooth Framer Motion animations, and a dark-themed aesthetic.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Database & Auth**: [Supabase](https://supabase.com/)
- **AI/ML**:
    - [Transformers.js (Xenova)](https://huggingface.co/docs/transformers.js/) for local text embeddings.
    - [Groq SDK](https://groq.com/) for high-speed LLM insights and roadmaps.
- **Charts**: [Recharts](https://recharts.org/)
- **File Parsing**: `mammoth` (Docx) & `pdf-parse` (PDF)

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/SnehalProjects/InternshipFinder.git
cd InternshipFinder
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env.local` file in the root directory and add your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key
```

### 4. Run the development server
```bash
npm run dev
```
Navigate to [http://localhost:3000](http://localhost:3000) to see the app in action.

## 📁 Project Structure

- `app/`: Next.js App Router pages and API routes.
- `components/`: Reusable UI components (Dashboard, Landing, UI primitives).
- `lib/`: Utility functions, database clients, and AI logic.
- `hooks/`: Custom React hooks for session and state management.
- `public/`: Static assets and icons.
- `supabase/`: Database schema and migrations (if applicable).

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

Built with ❤️ by [Snehal](https://github.com/SnehalProjects)
