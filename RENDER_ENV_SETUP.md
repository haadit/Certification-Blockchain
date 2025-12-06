# 🔐 Environment Variables Setup for Render

Copy and paste these into Render dashboard for each service.

## Backend Service Environment Variables

Add these in Render Dashboard → Your Backend Service → Environment

```bash
NODE_ENV=production
PORT=10000
FRONTEND_URL=https://certchain-frontend.onrender.com
PRIVATE_KEY=your_ethereum_private_key_here
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
CONTRACT_ADDRESS=0xYourContractAddress
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key
JWT_SECRET=generate_a_random_secret_here_min_32_chars
```

## Frontend Service Environment Variables

Add this in Render Dashboard → Your Frontend Service → Environment

```bash
REACT_APP_API_URL=https://certchain-backend.onrender.com/api
```

## 🔑 How to Get Each Value

### PRIVATE_KEY
- Your Ethereum wallet private key (for contract interactions)
- **⚠️ Keep this secret!** Never commit to Git

### RPC_URL
- Get from Infura, Alchemy, or QuickNode
- Example: `https://sepolia.infura.io/v3/YOUR_KEY`

### CONTRACT_ADDRESS
- Your deployed smart contract address
- Format: `0x...` (42 characters)

### SUPABASE_URL & Keys
1. Go to https://supabase.com
2. Create/select your project
3. Go to Settings → API
4. Copy:
   - Project URL → `SUPABASE_URL`
   - anon public key → `SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY`

### PINATA Keys
1. Go to https://pinata.cloud
2. Sign up/login
3. Go to API Keys section
4. Create new API key
5. Copy:
   - API Key → `PINATA_API_KEY`
   - Secret Key → `PINATA_SECRET_KEY`

### JWT_SECRET
Generate a random string (minimum 32 characters):
```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Or use online generator
# https://randomkeygen.com/
```

## 📋 Checklist

Before deploying, ensure you have:
- [ ] All backend environment variables set
- [ ] Frontend `REACT_APP_API_URL` set to backend URL
- [ ] Backend `FRONTEND_URL` set to frontend URL
- [ ] All API keys are valid and active
- [ ] Smart contract is deployed and address is correct
- [ ] Supabase database is set up with schema

## 🔄 After First Deploy

1. **Get your backend URL** from Render (e.g., `https://certchain-backend.onrender.com`)
2. **Update frontend** `REACT_APP_API_URL` to use backend URL
3. **Get your frontend URL** from Render (e.g., `https://certchain-frontend.onrender.com`)
4. **Update backend** `FRONTEND_URL` to use frontend URL
5. **Both services will auto-redeploy**

## 🛡️ Security Best Practices

1. ✅ **Never commit** `.env` files to Git
2. ✅ **Use environment variables** in Render dashboard
3. ✅ **Rotate secrets** every 90 days
4. ✅ **Use different keys** for staging/production
5. ✅ **Limit access** to Render dashboard
6. ✅ **Enable 2FA** on Render account

## 🧪 Testing Environment Variables

After deployment, test your backend:
```bash
curl https://your-backend.onrender.com/health
```

Should return:
```json
{
  "status": "OK",
  "timestamp": "...",
  "service": "Certificate Verification Backend"
}
```

