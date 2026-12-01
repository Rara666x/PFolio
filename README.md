# Minimalist Responsive Portfolio

Vite + React + TypeScript + Tailwind CSS portfolio featuring full-viewport horizontal scrolling on computers (`>= 1025px`) and touch-friendly vertical scrolling on tablets (`641px–1024px`) and cellphones (`<= 640px`).

## Run Locally in VS Code

1. Install dependencies:
   ```bash
   npm install
   ```
2. Add your portrait photo to `public/profile.jpg` (optional — a minimalist `JL` fallback appears if omitted).
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Deploy

Push this folder to GitHub and import the repository in **Vercel** or **Netlify** (Build command: `npm run build`, Output directory: `dist`).
