# Nexus Chat

A modern, AI-integrated messaging application built with React and Gemini.

## How to Deploy

### Option 1: Vercel (Recommended)
1. Push this code to a GitHub repository.
2. Go to [Vercel.com](https://vercel.com) and sign up/login.
3. Click "Add New Project" and select your repository.
4. Vercel will automatically detect the settings (Vite).
5. Click **Deploy**.

### Option 2: Netlify
1. Push this code to GitHub.
2. Go to [Netlify.com](https://netlify.com).
3. Click "Add new site" -> "Import an existing project".
4. Select your repository.
5. Build command: `npm run build`
6. Publish directory: `dist`
7. Click **Deploy Site**.

### Manual Build
To run locally:
```bash
npm install
npm run dev
```

To build for production:
```bash
npm run build
```
The output will be in the `dist` folder.
