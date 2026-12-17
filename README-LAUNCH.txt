NEXORA LAUNCH FILES

Copy START-BACKEND.bat and START-FRONTEND.bat into:
C:\ai-personal-assistant

Then:
1. Double-click START-BACKEND.bat.
2. Wait. It checks Python packages and starts the API.
   The local database file (nexora.db) is created automatically. No PostgreSQL needed.
3. Leave that black terminal window open.
4. Double-click START-FRONTEND.bat.
5. Leave that terminal window open too.
6. Open http://localhost:5173

First time only:
- Open backend\.env and set AI_API_KEY (free key from https://console.groq.com/keys).
- Never send anyone your .env file or API key.

If AI Chat says "model not found": change AI_MODEL in backend\.env to a model
listed at https://console.groq.com/docs/models and restart the backend.
