
# 🌱 DCCI x Hack4Impact
Empowering community data collection & volunteer management  
A nonprofit partnership building digital tools to serve our community  

[Setup Guide](#️-environment-setup) | [Project Structure](#️-project-structure) | [System Overview](#️-system-overview) | [Style Guide](#️-style-guide)

---

## 📋 About

This project modernizes and streamlines volunteer logging, resource tracking, and data reporting for the **Delaware Community Composting Initiative (DCCI)**.  
Built in collaboration with **Hack4Impact**, this tool will help DCCI track volunteer efforts, improve organizational transparency, and make data-driven decisions.

This repository contains the full codebase, documentation, and setup guides to contribute or run the DCCI Volunteer Management App.  
If you have questions, feel free to open an issue or reach out via GitHub Discussions!

---

## 📖 Contents

- ⚙️ [Environment Setup](#️-environment-setup)
- 🗺️ [System Overview](#️-system-overview)

---

## ⚙️ Environment Setup

### 📂 Initial Steps

GitHub SSH Configuration:  
[Follow this GitHub Guide.](https://docs.github.com/en/authentication/connecting-to-github-with-ssh)

Clone the Repository:

```bash
git clone <your-repo-url>
cd dcci
```

### 🌐 Running the App Locally (Frontend + Supabase)

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

---

### 🛡️ Supabase Setup (Backend)

1. Create a free [Supabase](https://supabase.com) project.
2. Configure your Supabase `.env.local` file with:

```bash
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

3. Set up your database schema using the Supabase SQL Editor or migrations.
4. Enable Realtime and Auth.

---

## 🗺️ System Overview

### Frontend
- Next.js (React + TypeScript)
- Supabase integration (Auth, Database, Realtime)
- Tailwind CSS
- Modular component system

### Backend (via Supabase)
- Postgres Database with Row-Level Security (RLS)
- Supabase Auth (email/password, OAuth)
- Supabase Edge Functions (for future automation)
- Realtime data updates

---

## 🎉 Happy coding! 🎉
Together, let's build tools that help communities thrive. 🌟
