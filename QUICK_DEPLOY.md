# ⚡ Quick Deployment Guide - Render

## 🎯 Quick Start (5 Minutes)

### 1. Push to GitHub
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### 2. Deploy Backend

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Web Service"**
3. Connect GitHub repo
4. Settings:
   - **Name**: `certchain-backend`
   - **Build**: `cd backend && npm install`
   - **Start**: `cd backend && npm start`
   - **Plan**: Free
5. Add ALL environment variables (see below)
6. Click **"Create Web Service"**
7. **Copy the URL** (e.g., `https://certchain-backend.onrender.com`)

### 3. Deploy Frontend

1. In Render, click **"New +"** → **"Static Site"**
2. Connect same GitHub repo
3. Settings:
   - **Name**: `certchain-frontend`
   - **Build**: `cd frontend && npm install && npm run build`
   - **Publish**: `frontend/build`
   - **Plan**: Free
4. Add environment variable:
   ```
   REACT_APP_API_URL=https://certchain-backend.onrender.com/api
   ```
   (Use your actual backend URL from step 2)
5. Click **"Create Static Site"**

### 4. Update Backend CORS

1. Go back to backend service
2. Update environment variable:
   ```
   FRONTEND_URL=https://certchain-frontend.onrender.com
   ```
   (Use your actual frontend URL)
3. Save (auto-redeploys)

## 📝 Required Environment Variables

### Backend (All Required)
```
NODE_ENV=production
PORT=10000
FRONTEND_URL=https://certchain-frontend.onrender.com
PRIVATE_KEY=your_private_key
RPC_URL=your_rpc_url
CONTRACT_ADDRESS=your_contract_address
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
PINATA_API_KEY=your_pinata_key
PINATA_SECRET_KEY=your_pinata_secret
JWT_SECRET=your_jwt_secret
```

### Frontend (Required)
```
REACT_APP_API_URL=https://certchain-backend.onrender.com/api
```

## ✅ Verification

1. **Backend Health**: `https://your-backend.onrender.com/health`
2. **Frontend**: `https://your-frontend.onrender.com`

## ⚠️ Important Notes

- **Free tier sleeps** after 15 min inactivity → Use [UptimeRobot](https://uptimerobot.com) to keep it awake
- **First deploy** takes 5-10 minutes
- **Subsequent deploys** are faster (2-3 minutes)

## 🆘 Troubleshooting

**Backend won't start?**
- Check logs in Render dashboard
- Verify all environment variables are set
- Check PORT is 10000

**CORS errors?**
- Verify FRONTEND_URL matches your frontend URL exactly
- Check backend logs for CORS errors

**Frontend blank?**
- Check browser console
- Verify REACT_APP_API_URL is correct
- Check build logs in Render

---

**Full guide**: See `DEPLOYMENT.md` for detailed instructions.

