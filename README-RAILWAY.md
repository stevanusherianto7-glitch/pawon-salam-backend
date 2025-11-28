# 🚂 Pawon Salam Backend - Railway Deployment

## Prerequisites

1. **Railway Account**: Sign up at [railway.app](https://railway.app)
2. **Node.js**: Version 18 or higher
3. **Railway CLI**: `npm install -g @railway/cli`

## Quick Deploy

### Option 1: Automated Script (Recommended)

```bash
# Run deployment script
./deploy-to-railway.sh
```

### Option 2: Manual Deployment

```bash
# 1. Login to Railway
railway login

# 2. Initialize project
railway init
# Choose "Empty Project"
# Name: pawon-salam-backend

# 3. Add PostgreSQL database
railway add postgresql

# 4. Set environment variables
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=your-super-secret-jwt-key-here
railway variables set FRONTEND_URL=https://pawonsalam.my.id

# 5. Deploy
railway up

# 6. Get your backend URL
railway domain
```

## Environment Variables

Railway will automatically set:
- `DATABASE_URL` - PostgreSQL connection string

You need to set manually:
- `JWT_SECRET` - Random string for JWT tokens
- `FRONTEND_URL` - Your frontend domain
- `NODE_ENV=production`

## Database Setup

Railway automatically:
1. ✅ Creates PostgreSQL database
2. ✅ Sets DATABASE_URL environment variable
3. ✅ Runs migrations on deploy
4. ✅ Seeds initial data

## API Endpoints

Once deployed, your API will be available at:
```
https://your-railway-app.railway.app/api/
```

Example endpoints:
- `GET /api/health` - Health check
- `POST /api/auth/login` - User login
- `GET /api/employees` - List employees
- And more...

## Update Frontend

After deployment, update your frontend API URL:

```javascript
// services/api.ts
const API_BASE_URL = 'https://your-railway-app.railway.app/api';
```

## Monitoring

```bash
# View logs
railway logs

# View environment variables
railway variables

# View database
railway connect postgresql
```

## Troubleshooting

### Build Fails
```bash
# Check build logs
railway logs --build

# Rebuild
railway up --detach
```

### Database Issues
```bash
# Reset database
railway run npx prisma migrate reset

# View database
railway connect postgresql
```

### Environment Variables
```bash
# Check variables
railway variables

# Update variable
railway variables set KEY=value
```

## Production Checklist

- [ ] JWT_SECRET is set to a secure random string
- [ ] FRONTEND_URL matches your domain
- [ ] Database is seeded with initial data
- [ ] API endpoints are working
- [ ] CORS is properly configured

## Cost Estimation

Railway offers generous free tier:
- **Free**: $5/month credit
- **Hobby**: $5/month (1GB RAM, 512MB storage)
- **Pro**: $10/month (4GB RAM, 8GB storage)

## Support

- Railway Docs: https://docs.railway.app/
- Prisma Docs: https://www.prisma.io/docs
- Pawon Salam Issues: Create GitHub issue

---

**🎉 Happy Deploying!**
