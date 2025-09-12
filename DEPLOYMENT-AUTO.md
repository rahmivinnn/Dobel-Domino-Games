# 🚀 Autodeployment ke Vercel

## ⚡ Quick Start

### Opsi 1: Setup Otomatis (Recommended)
```bash
# Jalankan script setup otomatis
npm run setup:vercel
```

### Opsi 2: Manual Setup
```bash
# Install Vercel CLI
npm install -g vercel

# Login ke Vercel
vercel login

# Deploy ke production
npm run deploy
```

## 🔧 Konfigurasi yang Sudah Disiapkan

### ✅ Vercel Configuration
- **File**: `vercel.json`
- **Build Command**: `npm run build:client`
- **Output Directory**: `client/dist`
- **Framework**: Static Site
- **Routing**: SPA dengan rewrites

### ✅ GitHub Actions
- **File**: `.github/workflows/vercel-deploy.yml`
- **Trigger**: Push ke `main` branch
- **Actions**: Build → Test → Deploy

### ✅ Build Configuration
- **Vite**: Client build dengan optimasi
- **TypeScript**: Type checking
- **Assets**: Fonts, images, sounds

## 🌐 Setup Vercel Dashboard

### 1. Import Project
1. Buka [vercel.com](https://vercel.com)
2. Klik "New Project"
3. Pilih repository `rahmivinnn/Dobel-Domino-Games`
4. Vercel akan auto-detect konfigurasi
5. Klik "Deploy"

### 2. GitHub Integration
- Vercel akan otomatis connect ke GitHub
- Setiap push ke `main` akan trigger deployment
- Preview deployments untuk pull requests

### 3. Environment Variables (Opsional)
```
NODE_ENV=production
```

## 📱 URL Deployment

Setelah setup selesai:
- **Production**: `https://dobel-domino-games.vercel.app`
- **Preview**: `https://dobel-domino-games-git-[branch].vercel.app`

## 🔄 Autodeployment Flow

```mermaid
graph LR
    A[Push to main] --> B[GitHub Actions]
    B --> C[Build Client]
    C --> D[Type Check]
    D --> E[Deploy to Vercel]
    E --> F[Live Site]
```

## 🎮 Features Ready

- ✅ **Futuristic Background**: Teal-green diamond panel
- ✅ **Modern Domino Design**: White + black border + red dots
- ✅ **Responsive Layout**: Mobile & desktop optimized
- ✅ **SPA Routing**: Single Page Application
- ✅ **Auto-deployment**: Push to deploy
- ✅ **Security Headers**: XSS protection, etc.

## 🚨 Troubleshooting

### Build Error
```bash
# Clear cache dan rebuild
rm -rf node_modules client/dist
npm install
npm run build:client
```

### Deployment Error
```bash
# Check Vercel status
vercel ls

# Check logs
vercel logs [deployment-url]
```

### 404 Error
- Pastikan `vercel.json` sudah benar
- Cek `client/dist/index.html` ada
- Pastikan rewrites configuration

## 📊 Monitoring

### Vercel Dashboard
- **Analytics**: Traffic dan performance
- **Functions**: Serverless function logs
- **Deployments**: History dan status

### GitHub Actions
- **Actions Tab**: Build dan deploy logs
- **Status Checks**: PR dan commit status

## 🔧 Commands

```bash
# Development
npm run dev              # Start dev server

# Build
npm run build:client     # Build client only
npm run build:server     # Build server only
npm run build            # Build all

# Deploy
npm run deploy           # Deploy to production
npm run deploy:preview   # Deploy preview
npm run setup:vercel     # Setup autodeployment

# Check
npm run check            # TypeScript check
```

## 📚 Documentation

- **Setup Guide**: `setup-vercel.md`
- **Deployment Guide**: `DEPLOYMENT.md`
- **Main README**: `README.md`

---

**Status**: ✅ **Ready for Autodeployment!** 🎉

**Next Step**: Jalankan `npm run setup:vercel` untuk setup otomatis!