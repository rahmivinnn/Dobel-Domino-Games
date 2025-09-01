# Vercel Deployment Guide

## Automatic Deployment Setup

This project is configured for automatic deployment to Vercel. Follow these steps:

### 1. Prerequisites
- GitHub/GitLab/Bitbucket repository
- Vercel account
- PostgreSQL database (Neon, Supabase, or similar)

### 2. Database Setup
1. Create a PostgreSQL database (recommended: [Neon](https://neon.tech) for serverless)
2. Get your database connection string
3. Set up the database schema by running:
   ```bash
   npm run db:push
   ```

### 3. Deploy to Vercel

#### Option A: Via Vercel Dashboard
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your repository
4. Vercel will automatically detect the configuration
5. Add environment variables:
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `NODE_ENV`: `production`
6. Click "Deploy"

#### Option B: Via Vercel CLI
1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```
2. Login to Vercel:
   ```bash
   vercel login
   ```
3. Deploy:
   ```bash
   vercel --prod
   ```
4. Add environment variables via dashboard or CLI:
   ```bash
   vercel env add DATABASE_URL
   vercel env add NODE_ENV
   ```

### 4. Environment Variables
Set these in your Vercel project settings:

| Variable | Value | Description |
|----------|-------|-------------|
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string |
| `NODE_ENV` | `production` | Node environment |

### 5. Auto-Deployment
Once connected to your Git repository, Vercel will automatically:
- Deploy on every push to main/master branch
- Create preview deployments for pull requests
- Build and serve your application

### 6. Custom Domain (Optional)
1. Go to your project settings in Vercel
2. Navigate to "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

## Project Structure
```
├── server/          # Backend Express server
├── client/          # Frontend React app
├── shared/          # Shared types and schemas
├── vercel.json      # Vercel configuration
├── .vercelignore    # Files to ignore during deployment
└── package.json     # Dependencies and build scripts
```

## Build Process
1. `npm install` - Install dependencies
2. `npm run vercel-build` - Build frontend (Vite)
3. Vercel builds the serverless function from `server/index.ts`

## Troubleshooting
- Check Vercel function logs for errors
- Ensure DATABASE_URL is properly set
- Verify all dependencies are in `dependencies` (not `devDependencies`)
- Check build logs for any TypeScript errors

## Support
- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Discord](https://vercel.com/discord)