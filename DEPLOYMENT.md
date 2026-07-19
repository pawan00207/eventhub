# Deployment Guide - Campus Event Portal

Complete guide to deploying the Campus Event Portal to production.

## Pre-Deployment Checklist

- [ ] All tests passing locally
- [ ] Environment variables configured
- [ ] Database migrations completed
- [ ] Supabase project configured
- [ ] Admin users created in database
- [ ] Email notifications configured (optional)
- [ ] Analytics tracked

## Deployment Options

### Option 1: Vercel (Recommended)

#### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Campus Event Portal"
git branch -M main
git remote add origin https://github.com/yourusername/campus-event-portal.git
git push -u origin main
```

#### Step 2: Create Vercel Project

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Select the repository

#### Step 3: Configure Environment Variables

In Vercel dashboard, go to Settings → Environment Variables:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=https://yourdomain.vercel.app/auth/callback
```

#### Step 4: Deploy

Click "Deploy" - Vercel will automatically:
- Build the project with `pnpm build`
- Run tests
- Deploy to production
- Set up automatic deployments on push

### Option 2: Self-Hosted (Docker)

#### Create Dockerfile

```dockerfile
FROM node:18-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm install -g pnpm && pnpm build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

#### Build and Run

```bash
# Build image
docker build -t campus-event-portal:latest .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL=your_url \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key \
  campus-event-portal:latest
```

### Option 3: AWS EC2

#### 1. Launch EC2 Instance

- Ubuntu 22.04 LTS
- t3.medium or larger
- Configure security groups to allow ports 80, 443

#### 2. SSH into Instance

```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

#### 3. Install Dependencies

```bash
sudo apt update
sudo apt install -y nodejs npm
sudo npm install -g pnpm pm2
```

#### 4. Clone Repository

```bash
git clone https://github.com/yourusername/campus-event-portal.git
cd campus-event-portal
```

#### 5. Install and Build

```bash
pnpm install
pnpm build
```

#### 6. Create Environment File

```bash
cat > .env.production.local << EOF
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
EOF
```

#### 7. Start with PM2

```bash
pm2 start pnpm --name "campus-event" -- start
pm2 startup
pm2 save
```

#### 8. Setup Nginx Reverse Proxy

```bash
sudo apt install -y nginx
```

Create `/etc/nginx/sites-available/default`:

```nginx
server {
    listen 80 default_server;
    server_name _;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 9. Setup SSL

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### Option 4: Heroku

#### Step 1: Create Heroku Account

Go to [heroku.com](https://heroku.com) and sign up

#### Step 2: Install Heroku CLI

```bash
curl https://cli-assets.heroku.com/install.sh | sh
```

#### Step 3: Login and Create App

```bash
heroku login
heroku create your-app-name
```

#### Step 4: Set Environment Variables

```bash
heroku config:set NEXT_PUBLIC_SUPABASE_URL=your_url
heroku config:set NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

#### Step 5: Deploy

```bash
git push heroku main
```

## Database Backup & Recovery

### Backup Supabase Database

1. Go to Supabase Dashboard → Backups
2. Click "Create backup"
3. Download backup file

### Restore from Backup

1. In Supabase Dashboard → Backups
2. Click "Restore" on desired backup
3. Confirm restoration

## Monitoring & Logging

### Vercel Analytics

- Automatic Web Vitals tracking
- Performance metrics
- Error tracking

### Supabase Monitoring

Monitor in Supabase Dashboard:
- Database performance
- Query analytics
- Connection monitoring

### Add Custom Logging

```typescript
// lib/logger.ts
export function logEvent(name: string, data: any) {
  if (process.env.NODE_ENV === 'production') {
    fetch('/api/logs', {
      method: 'POST',
      body: JSON.stringify({ name, data, timestamp: new Date() })
    })
  }
}
```

## SSL Certificate Management

### Auto-Renewal (Let's Encrypt)

If using Certbot:

```bash
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

Check renewal status:

```bash
sudo certbot renew --dry-run
```

## Performance Optimization

### Enable Image Optimization

All images automatically optimized via Next.js Image component.

### Database Query Optimization

Indexes are already created for:
- `events(date, status)`
- `registrations(user_id, event_id)`
- `notifications(user_id, read)`

### Caching Strategy

- Static pages: 1 hour
- API responses: 5 minutes
- User data: Real-time

## Security Hardening

### Enable HTTPS Only

In `next.config.mjs`:

```javascript
async headers() {
  return [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload',
        },
      ],
    },
  ]
}
```

### Rate Limiting

Install rate limiter:

```bash
pnpm add next-rate-limit
```

### Content Security Policy

```javascript
async headers() {
  return [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: "default-src 'self'; script-src 'self' 'unsafe-inline'",
        },
      ],
    },
  ]
}
```

## Scaling Considerations

### Database Connection Pooling

Configure in Supabase:
- Settings → Connection pooling
- Max client connections: 100
- Min pool size: 10

### CDN Integration

Add Vercel CDN or Cloudflare:
1. Point domain DNS to CDN
2. Configure origin to your server
3. Enable caching headers

### Horizontal Scaling

If self-hosted:
- Run multiple instances behind load balancer
- Use Redis for session storage
- Distribute static files to CDN

## Rollback Procedure

### Vercel

1. Go to Deployments
2. Click on previous deployment
3. Click "Redeploy"

### Self-Hosted

```bash
git revert <commit-hash>
git push
# Rebuild and restart
```

## Support & Troubleshooting

### Check Application Logs

**Vercel:**
```bash
vercel logs
```

**Self-hosted:**
```bash
pm2 logs campus-event
```

### Database Connection Issues

```sql
-- Check active connections
SELECT datname, count(*) FROM pg_stat_activity GROUP BY datname;

-- Kill idle connections
SELECT pg_terminate_backend(pid) FROM pg_stat_activity 
WHERE state = 'idle';
```

### Memory Usage

**Monitor:**
```bash
free -h
top -b -n1 | head -20
```

## Maintenance Window

Schedule regular maintenance:

```bash
# Database maintenance
vercel env:pull
pnpm db:backup

# Security updates
pnpm update --save
pnpm audit fix

# Log cleanup
pm2 logs --lines 0
```

## Disaster Recovery

### Database Backup Schedule

- Daily automated backups
- Weekly manual backups
- 30-day retention

### Recovery Time Objectives

- RTO (Recovery Time Objective): 1 hour
- RPO (Recovery Point Objective): 1 day

### Backup Storage

- Primary: Supabase automated backups
- Secondary: AWS S3 cold storage
- Tertiary: Local encrypted backup

---

For additional help, check:
- [Vercel Deployment Documentation](https://vercel.com/docs/concepts/deployments/overview)
- [Supabase Deployment Guide](https://supabase.com/docs/guides/deployment)
- [Next.js Production Checklist](https://nextjs.org/learn/production)
