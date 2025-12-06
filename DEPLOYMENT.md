# 🚀 Deployment Guide - CertChain

This guide will help you deploy both frontend and backend on **Render** (free platform).

## 📋 Prerequisites

1. **GitHub Account** - Your code should be in a GitHub repository
2. **Render Account** - Sign up at [render.com](https://render.com) (free)
3. **Environment Variables** - Have all your API keys ready

## 🎯 Step-by-Step Deployment

### Step 1: Prepare Your Repository

1. **Push your code to GitHub** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. **Create a `.gitignore` file** (if not exists) in the root:
   ```
   node_modules/
   .env
   .env.local
   .env.production
   backend/uploads/
   backend/.env
   frontend/.env
   frontend/build/
   .DS_Store
   ```

### Step 2: Deploy Backend on Render

1. **Go to Render Dashboard**: https://dashboard.render.com
2. **Click "New +"** → **"Web Service"**
3. **Connect your GitHub repository**
4. **Configure the service**:
   - **Name**: `certchain-backend`
   - **Environment**: `Node`
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Plan**: `Free`

5. **Add Environment Variables** (click "Environment" tab):
   ```
   NODE_ENV=production
   PORT=10000
   FRONTEND_URL=https://your-frontend-url.onrender.com
   PRIVATE_KEY=your_private_key_here
   RPC_URL=your_rpc_url_here
   CONTRACT_ADDRESS=your_contract_address_here
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   PINATA_API_KEY=your_pinata_api_key
   PINATA_SECRET_KEY=your_pinata_secret_key
   JWT_SECRET=your_jwt_secret_here
   ```

6. **Click "Create Web Service"**
7. **Wait for deployment** (takes 5-10 minutes)
8. **Copy your backend URL** (e.g., `https://certchain-backend.onrender.com`)

### Step 3: Deploy Frontend on Render

1. **In Render Dashboard**, click **"New +"** → **"Static Site"**
2. **Connect your GitHub repository** (same repo)
3. **Configure the site**:
   - **Name**: `certchain-frontend`
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Publish Directory**: `frontend/build`
   - **Plan**: `Free`

4. **Add Environment Variable**:
   ```
   REACT_APP_API_URL=https://certchain-backend.onrender.com/api
   ```
   (Use the backend URL from Step 2)

5. **Click "Create Static Site"**
6. **Wait for deployment** (takes 5-10 minutes)
7. **Copy your frontend URL** (e.g., `https://certchain-frontend.onrender.com`)

### Step 4: Update Backend Environment Variable

1. **Go back to your backend service** in Render
2. **Update the `FRONTEND_URL`** environment variable:
   ```
   FRONTEND_URL=https://certchain-frontend.onrender.com
   ```
3. **Save and redeploy** (Render will auto-redeploy)

### Step 5: Update CORS Settings (if needed)

Your backend should already have CORS enabled. If you encounter CORS errors:

1. **Check `backend/server.js`** - Make sure `app.use(cors())` is present
2. **For production**, you might want to configure CORS:
   ```javascript
   app.use(cors({
     origin: process.env.FRONTEND_URL || 'https://certchain-frontend.onrender.com',
     credentials: true
   }));
   ```

### Step 6: Handle File Storage

**Important**: Render's free tier has ephemeral storage (files are deleted on restart).

**Options**:
1. **Use Supabase Storage** (recommended) - Already integrated with IPFS
2. **Use Cloudinary** - For image/file storage
3. **Use AWS S3** - If you have AWS account

For now, files uploaded to `/uploads` will work but won't persist across restarts. Your IPFS integration should handle this.

### Step 7: Verify Deployment

1. **Test Backend Health**: 
   - Visit: `https://certchain-backend.onrender.com/health`
   - Should return: `{"status":"OK",...}`

2. **Test Frontend**:
   - Visit: `https://certchain-frontend.onrender.com`
   - Should load your React app

3. **Test API Connection**:
   - Open browser console on frontend
   - Check if API calls are working

## 🔧 Troubleshooting

### Backend Issues

**Problem**: Backend won't start
- **Solution**: Check logs in Render dashboard
- Check if all environment variables are set
- Verify `PORT` is set to `10000` (Render's default)

**Problem**: CORS errors
- **Solution**: Update CORS configuration in `server.js`
- Make sure `FRONTEND_URL` is set correctly

**Problem**: Database connection fails
- **Solution**: Verify Supabase credentials
- Check if Supabase project is active

### Frontend Issues

**Problem**: Frontend shows blank page
- **Solution**: Check browser console for errors
- Verify `REACT_APP_API_URL` is set correctly
- Check if build completed successfully

**Problem**: API calls fail
- **Solution**: Verify backend URL is correct
- Check CORS settings
- Verify backend is running (check health endpoint)

### Common Render Free Tier Limitations

1. **Sleep after inactivity**: Free services sleep after 15 minutes of inactivity
   - **Solution**: Use a service like [UptimeRobot](https://uptimerobot.com) to ping your backend every 5 minutes

2. **Build time limits**: 90 minutes
   - **Solution**: Usually not an issue, but optimize your build if needed

3. **Storage**: Ephemeral (cleared on restart)
   - **Solution**: Use external storage (Supabase, Cloudinary, etc.)

## 📝 Additional Configuration

### Auto-Deploy on Git Push

Render automatically deploys when you push to your main branch. This is enabled by default.

### Custom Domain (Optional)

1. **In Render Dashboard**, go to your service
2. **Click "Settings"** → **"Custom Domains"**
3. **Add your domain** and follow DNS configuration instructions

### Environment-Specific Builds

You can create separate services for staging/production:
- `certchain-backend-staging`
- `certchain-frontend-staging`

## 🎉 Success!

Your application should now be live at:
- **Frontend**: `https://certchain-frontend.onrender.com`
- **Backend**: `https://certchain-backend.onrender.com`

## 📚 Alternative: Vercel Deployment

If you prefer Vercel, see `VERCEL_DEPLOYMENT.md` for instructions.

## 🔐 Security Notes

1. **Never commit `.env` files** to Git
2. **Use environment variables** in Render dashboard
3. **Rotate secrets** regularly
4. **Enable HTTPS** (Render does this automatically)

## 💡 Tips

1. **Monitor logs** in Render dashboard for debugging
2. **Set up alerts** for service failures
3. **Use Render's metrics** to monitor performance
4. **Keep dependencies updated** for security

---

**Need Help?** Check Render's documentation: https://render.com/docs

