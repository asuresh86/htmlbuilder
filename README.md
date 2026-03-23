# Image → HTML Studio

Convert any image into clean HTML, CSS, SCSS, or React code using Claude AI.

## Requirements

- **Node.js v20+** — check with `node -v`, upgrade at [nodejs.org](https://nodejs.org) if needed

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Add your API key

Create a `.env.local` file in the project root:
```
ANTHROPIC_API_KEY=your_api_key_here
```
Get your key from [console.anthropic.com](https://console.anthropic.com).

### 3. Run
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── api/generate/route.ts   ← Server-side API (key never exposed to browser)
│   ├── layout.tsx
│   ├── page.tsx
│   ├── page.module.css
│   └── globals.css
├── components/
│   ├── DropZone.tsx
│   ├── OptionPanel.tsx
│   └── CodePanel.tsx
└── lib/
    ├── types.ts
    └── prompt.ts
```

## Features

- **6 output types:** HTML Page, HTML Component, React FC, React + TypeScript, HTML Email, Landing Section
- **Style languages:** CSS, SCSS, LESS
- **Frameworks:** Vanilla, Tailwind CSS, Bootstrap 5, CSS Grid, Styled Components, Emotion
- Separate CSS file output, live preview, copy & download
