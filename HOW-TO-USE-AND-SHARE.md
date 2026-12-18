# Using and sharing NEXORA

NEXORA is a personal app. It runs on your own computer, and your tasks and notes stay in a file on that computer (`backend/nexora.db`).

## 1. Launch it (you)

1. Install Python 3.11 or newer (https://www.python.org/downloads/). Tick "Add Python to PATH".
2. Double-click **START-NEXORA.bat**.
3. The first time, it creates `backend\.env` and stops. Open that file and paste your free key:
   `AI_API_KEY=your_key` (get one at https://console.groq.com/keys, no credit card).
4. Double-click **START-NEXORA.bat** again. Your browser opens at http://127.0.0.1:8000.
5. Keep the black window open while you use NEXORA. Close it to stop.

Tasks, notes and the Study page's layout work even without a key. Only the AI parts need it.

## 2. Give it to a friend

Send them the project zip (without your `backend\.env`, `backend\.venv` and `backend\nexora.db`).
The zip already contains the built app, so they do **not** need Node.js. They follow the steps in section 1 with **their own** free Groq key.
Never send your own key. Anyone with it can use up your free quota.

## 3. Put it on GitHub

```powershell
cd C:\ai-personal-assistant
git add .
git commit -m "New design, study tools, one-click launch"
git push
```
`.env`, `.venv`, `node_modules`, `dist` and `nexora.db` are ignored, so nothing private is uploaded.
People who clone the repo run START-NEXORA.bat. It builds the app on first run, which needs Node.js (https://nodejs.org).

## 4. Make it a public website (read this first)

A public link that anyone can open needs more than this version has:

- **Accounts and login.** Today everyone who opens the app sees the same tasks and notes. A public version needs sign-up and login so each person gets private data.
- **A hosted database.** Free web hosts usually wipe local files when the app restarts, so `nexora.db` would lose its data. You would switch to a hosted database (PostgreSQL).
- **Protecting your AI key.** If the site uses your Groq key, every visitor spends your free quota. Limit usage per user, or ask each user to bring their own key.

These are a separate stage of work. If you want a public site, ask for "stage: accounts and public hosting" and it can be built step by step.

## Troubleshooting

| Message | Fix |
|---|---|
| "AI is not configured" | Add `AI_API_KEY` to `backend\.env`, restart |
| "AI model not found" | Change `AI_MODEL` in `backend\.env` to a model listed at https://console.groq.com/docs/models |
| "Free-tier rate limit reached" | Wait a minute and try again |
| "Can't reach the NEXORA backend" | The black window was closed. Run START-NEXORA.bat again |
