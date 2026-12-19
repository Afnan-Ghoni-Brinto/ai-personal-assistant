# Using and sharing NEXORA

On your own computer, NEXORA keeps your tasks and notes in a file (`backend/nexora.db`). The first time you open it, create an account. It only exists on your computer.

## 1. Launch it (you)

1. Install Python 3.11 or newer (https://www.python.org/downloads/). Tick "Add Python to PATH".
2. Double-click **START-NEXORA.bat**.
3. The first time, it creates `backend\.env` and stops. Open that file and paste your free key:
   `AI_API_KEY=your_key` (get one at https://console.groq.com/keys, no credit card).
4. Double-click **START-NEXORA.bat** again. Your browser opens at http://127.0.0.1:8000. Create an account (any username, a password of 8+ characters). Tasks and notes from the older version are moved into the first account you create.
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

## 4. Put it online for friends and classmates

NEXORA now has accounts, so each person has private tasks and notes. Follow **PUBLISH-ONLINE.md** to publish it on free services (about 30 minutes).

## Troubleshooting

| Message | Fix |
|---|---|
| "AI is not configured" | Add `AI_API_KEY` to `backend\.env`, restart |
| "AI model not found" | Change `AI_MODEL` in `backend\.env` to a model listed at https://console.groq.com/docs/models |
| "Free-tier rate limit reached" | Wait a minute and try again |
| "Can't reach the NEXORA backend" | The black window was closed. Run START-NEXORA.bat again |
