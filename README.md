# Creating Resumes

Advanced AI Resume Builder landing page built with Next.js.

## Features Included

This website includes the complete 40-feature startup-level plan:

- Authentication, OTP, Google, GitHub, LinkedIn, teams, recruiters, sync, backups, and sharing.
- AI resume generation, conversational builder, ATS scoring, templates, cover letters, LinkedIn optimization, and writing assistant.
- Interview preparation, career guidance, job recommendations, GitHub import, certificate verification, portfolio generator, analytics, collaboration, and heatmaps.
- Export formats, QR code, voice resume builder, video resume, mobile app features, admin panel, subscriptions, security, blockchain verification, avatar coach, and SaaS dashboards.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Enable Real AI Generation

1. Copy `.env.example` to `.env.local`.
2. Choose one provider:

```text
AI_PROVIDER=openai
OPENAI_API_KEY=your_openai_key_here
```

or:

```text
AI_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_key_here
```

3. Restart the server:

```bash
npm run dev
```

4. Use `Create Resume` > `Generate With Real AI`.

Never put AI keys in browser code. This project calls AI through `/api/ai/resume`.

## Create A Resume

1. Open the website at `http://localhost:3000`.
2. Click `Create Resume`.
3. Fill in your name, role, education, skills, projects, achievements, internship, and certificates.
4. Use the recommended skill buttons to add ATS keywords.
5. Check the live resume preview and ATS score.
6. Click `Print / Save PDF` to save the resume as a PDF from your browser.

## Open The Built Website

This project now uses backend API routes for real AI features. For full features, run it with:

```text
npm run dev
```

Do not use VS Code Live Server for the app.

## Build

```bash
npm run build
```
