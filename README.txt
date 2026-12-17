NEXORA LAUNCH FILES

Copy START-BACKEND.bat and START-FRONTEND.bat into:
C:\ai-personal-assistant

Then:
1. Double-click START-BACKEND.bat.
2. Wait. It checks Python packages, connects to PostgreSQL, creates tables if needed, and starts the API.
3. Leave that black terminal window open.
4. Double-click START-FRONTEND.bat.
5. Leave that terminal window open too.
6. Open http://localhost:5173

If the backend reports a database error:
- Open pgAdmin and confirm PostgreSQL 19 is connected.
- Confirm the database nexora_db exists.
- Confirm backend\.env exists and contains the correct password locally.
- Never send anyone your .env file or password.
