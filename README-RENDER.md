# 🚀 Pawon Salam Backend - Render Deployment

## Prerequisites

1. **Render Account**: Sign up at [render.com](https://render.com) (Free)
2. **GitHub Account**: For connecting repository
3. **Node.js**: Version 18 or higher

## Quick Deploy to Render

### Step 1: Push to GitHub
```bash
# If not already done
git add .
git commit -m "Deploy to Render"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/pawon-salam-backend.git
git push -u origin main
```

### Step 2: Deploy on Render

1. **Go to Render Dashboard**: https://dashboard.render.com
2. **Click "New +"** → **"Web Service"**
3. **Connect GitHub** → Select your backend repository
4. **Configure Service:**
   - **Name**: `pawon-salam-backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free` (for testing)

### Step 3: Add PostgreSQL Database

1. **Click "New +"** → **"PostgreSQL"**
2. **Configure Database:**
   - **Name**: `pawon-salam-db`
   - **Instance Type**: `Free`
3. **Copy DATABASE_URL** from database settings

### Step 4: Set Environment Variables

In your web service settings, add these environment variables:

| Key | Value | Description |
|-----|-------|-------------|
| `NODE_ENV` | `production` | Environment mode |
| `JWT_SECRET` | `your-super-secret-jwt-key-here` | JWT signing key |
| `FRONTEND_URL` | `https://pawonsalam.my.id` | Frontend URL |
| `DATABASE_URL` | `postgresql://...` | From PostgreSQL database |

### Step 5: Deploy

**Click "Create Web Service"** → Render will auto-deploy!

## Alternative: Manual Deploy

If you prefer manual setup:

```bash
# 1. Create PostgreSQL database on Render
# 2. Copy DATABASE_URL
# 3. Set environment variables
# 4. Deploy web service with above configuration
```

## Verify Deployment

### Check API Health:
```
https://your-render-app.onrender.com/api/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2025-..."
}
```

### Test Login:
```bash
curl -X POST https://your-render-app.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"081234567890","pin":"1234"}'
```

## Update Frontend

After backend is deployed, update `services/api.ts`:

```javascript
// Change this line:
const API_BASE_URL = window.location.hostname === 'pawonsalam.my.id' ? 'https://pawon-salam-backend.onrender.com/api' : 'http://localhost:3001/api';
```

## Production URLs

After deployment, you'll get:
- **Backend URL**: `https://pawon-salam-backend.onrender.com`
- **Database**: PostgreSQL on Render
- **Frontend**: `https://pawonsalam.my.id` (Cloudflare)

## Cost Estimation

- **Free Tier**: 750 hours/month, 1GB storage
- **Upgraded**: $7/month for unlimited usage

## Monitoring

- **Logs**: View in Render dashboard
- **Metrics**: CPU, Memory, Requests
- **Database**: PostgreSQL metrics

## Troubleshooting

### Build Fails
```bash
# Check build logs in Render dashboard
# Common issues:
# - Missing environment variables
# - Database connection issues
# - Prisma migration errors
```

### Database Issues
```bash
# Reset database if needed
npx prisma migrate reset --force
```

### CORS Issues
- Ensure `FRONTEND_URL` is set correctly
- Check CORS configuration in `server.ts`

## Next Steps

1. ✅ **Backend deployed** to Render
2. ⏳ **Update frontend** API URL
3. ⏳ **Redeploy frontend** to Cloudflare
4. ⏳ **Test production** with real backend

---

**🎉 Your backend will be live at:** `https://pawon-salam-backend.onrender.com`

**Happy Deploying!** 🚀
