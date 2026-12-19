# Put NEXORA online for your friends and classmates

After this, anyone you give the link to can open NEXORA on a phone or laptop, create their own account, and keep their own private tasks and notes. It uses free services, with a few limits explained below.

**What you need (all free, about 30 minutes the first time):**
1. A GitHub account (you have one) with this project uploaded.
2. A free Groq key: https://console.groq.com/keys
3. A free database at Neon: https://neon.com
4. A free web host at Render: https://render.com

## Step 1. Make a free database (Neon)

1. Sign up at https://neon.com and create a project (any name, for example `nexora`).
2. On the project page, find **Connection string** and copy it. It looks like
   `postgresql://user:password@something.neon.tech/neondb?sslmode=require`
3. Keep it somewhere private for step 3. This is your database password. Never put it in GitHub.

## Step 2. Upload the latest code to GitHub

```powershell
cd C:\ai-personal-assistant
git add .
git commit -m "Accounts and online hosting"
git push
```
If Git says the push was rejected, run `git pull --rebase -X theirs` and then `git push` again.

## Step 3. Create the website on Render

1. Sign up at https://render.com. Choose **New +**, then **Web Service**, then connect your GitHub and pick `ai-personal-assistant`.
2. Set **Language / Runtime** to **Docker** (Render finds the `Dockerfile` by itself). Choose the **Free** instance type.
3. Open **Environment Variables** and add these:

| Name | Value |
|---|---|
| `DB_URL` | the Neon connection string from step 1 |
| `AI_API_KEY` | your Groq key |
| `SECRET_KEY` | any long random text (mash the keyboard for 40 or more characters) |
| `INVITE_CODE` | a code you choose, for example `cs-class-2026`. Only people who know it can create accounts. This protects your free AI quota |
| `DOCS_ENABLED` | `false` |
| `AI_MODEL` | `openai/gpt-oss-120b` |
| `AI_BASE_URL` | `https://api.groq.com/openai/v1` |

4. Click **Create Web Service**. The first build takes several minutes.
5. When it says **Live**, open the address at the top of the page (it ends in `.onrender.com`). That is your website.

(There is also a `render.yaml` file that sets most of this up for you, but the steps above work just as well.)

## Step 4. Share it

Send your friends:
- the link (`https://your-name.onrender.com`)
- the invite code

They tap **Create account**, enter the invite code, pick a username and password, and they're in. Their data is private to them. You can't see their passwords, because only a scrambled version is stored.

## What to expect on the free plans

- **The first visit can take about a minute.** Render's free app goes to sleep after 15 minutes with no visitors, then wakes on the next visit. After it wakes it is fast.
- **Your data is safe across restarts**, because it lives in Neon, not on Render.
- **Neon's free database** has 1 GB of storage. That is a lot of text for friends and a class.
- **The AI is shared.** Everyone uses your one Groq free key. NEXORA limits each person to 12 messages a minute and 120 a day (change `AI_PER_MINUTE` and `AI_PER_DAY`). If your free Groq limits run out, the chat shows a friendly error and the rest of the app keeps working.
- **Render gives a fixed number of free hours per month.** A sleeping app doesn't use them. A small class is fine.

Free plans change. Check the current limits on the Render and Neon pricing pages before you promise anything to a large group.

## Keeping it running

- **Update the website:** push new code to GitHub. Render rebuilds by itself.
- **Someone forgot their password:** there is no reset yet. They can create a new account, or you can ask me to add a reset feature.
- **Change the invite code or AI key:** edit the variables in Render, then choose **Manual Deploy**.
- **Delete an account:** each person can do this under Settings.

## If something goes wrong

| What you see | What to do |
|---|---|
| Build fails on Render | Open the **Logs** tab and read the last red lines |
| "Can't reach NEXORA" | The app is waking up. Wait a minute and refresh |
| Can't create an account: "invite code isn't right" | Check `INVITE_CODE` in Render matches what you told them |
| Everyone is signed out after a deploy | `SECRET_KEY` wasn't set. Add it |
| "AI is not configured" | `AI_API_KEY` is missing in Render |
