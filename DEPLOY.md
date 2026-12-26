# Deploying Wasteland Racer (Milestone 5)

This guide deploys the Node/Socket.IO backend (`server/`) and Vite React frontend (`client/`) so two students on separate devices can connect via a public URL.

---

## 1. Local Development Check
Run two terminals from the project root:

```powershell
# Terminal 1 — Node + Socket.IO server (port 3001)
cd server
npm start
```

```powershell
# Terminal 2 — Vite client (port 5173)
cd client
npm run dev
```

Open `http://localhost:5173/`. The bottom of the Menu card should show a green dot: **`Server: Online (Ready for 1v1)`**.

---

## 2. Deploy `server/` on Render (Free Web Service)
1. Push this repo to GitHub (make sure `client/node_modules` and `server/node_modules` are gitignored).
2. On [render.com](https://render.com), click **New + → Web Service** and select your repo.
3. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
   - **Environment Variables:**
     - `CLIENT_ORIGIN` = `*` (change to your exact Vercel URL like `https://wasteland-racer.vercel.app` once deployed)
4. Click **Create Web Service** and copy the public URL (e.g., `https://wasteland-racer-server.onrender.com`).
5. Verify `https://<your-render-url>/health` returns `{"ok":true,...}`.

---

## 3. Deploy `client/` on Vercel (Free Static Hosting)
1. On [vercel.com](https://vercel.com), click **Add New → Project** and import the same GitHub repo.
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variables:**
     - `VITE_SERVER_URL` = `https://<your-render-url>` *(no trailing slash)*
3. Click **Deploy**.
4. Open your Vercel URL on **two devices** (e.g., laptop + phone on mobile data) and confirm both show **`Server: Online (Ready for 1v1)`**.

---

## 4. Demo-Day Cold-Start Tip
Render's free tier spins down after ~15 minutes of inactivity (taking 30–60 seconds to wake up). **Two minutes before your class demo**, open `https://<your-render-url>/health` in a browser tab so the server is warm and instant when you present.
