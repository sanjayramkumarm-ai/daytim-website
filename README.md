# DAYTIM website

Landing page for the DAYTIM app. React + TypeScript + Tailwind CSS + Vite.

## Run locally
```
npm install
npm run dev
```
Open the URL it prints (usually http://localhost:5173).

## Build for production
```
npm run build
```
Output goes to `dist/`. Upload that folder to any static host.

## Deploy
- Vercel / Netlify: import the GitHub repo. Build command `npm run build`, output directory `dist`.

## Where things are
- `src/App.tsx` – all sections of the page
- `src/index.css` – colors, fonts, animations
- `src/assets/` – logo, mascot, phone mockup
- `public/favicon.webp` – browser tab icon
