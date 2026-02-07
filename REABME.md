# KrishiSahay AI - Setup Guide

This project is a React-based agricultural assistant. To run it without errors, follow these steps:

## Prerequisites
1. **Node.js**: Download and install from [nodejs.org](https://nodejs.org/).
2. **VS Code**: Download and install from [code.visualstudio.com](https://code.visualstudio.com/).

## Local Setup
1. Open this folder in VS Code.
2. Open the terminal in VS Code (`Ctrl + ` `).
3. Run `npm install` to download libraries.
4. Create a file named `.env` in this root folder and add your key:
   `VITE_API_KEY=your_gemini_api_key_here`
5. Run `npm run dev` to start the app.

## Troubleshooting "Language is Unknown" in VS Code
If VS Code shows an error about "Unknown Language":
1. Open `App.tsx`.
2. Look at the bottom right corner of VS Code.
3. If it says "Plain Text", click it and select **TypeScript JSX**.
4. Ensure you have deleted the `importmap` section from `index.html` (the latest version of this code handles that for you).

## Project Structure
- `App.tsx`: Main application logic.
- `services/gemini.ts`: AI connection settings.
- `components/`: User interface parts like Weather and Chat.
