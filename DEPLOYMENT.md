# Deployment Guide - Dobel Domino Games

## 🚀 Vercel Deployment

Aplikasi ini sudah dikonfigurasi untuk deployment otomatis ke Vercel melalui GitHub integration.

### Konfigurasi Vercel

File `vercel.json` sudah dikonfigurasi dengan:
- **Build Command**: `npm run vercel-build`
- **Output Directory**: `client/dist`
- **Node.js Runtime**: `@vercel/node`
- **Max Duration**: 30 detik

### Setup Autodeployment

1. **Login ke Vercel Dashboard**
   - Buka [vercel.com](https://vercel.com)
   - Login dengan akun GitHub Anda

2. **Import Project**
   - Klik "New Project"
   - Pilih repository `rahmivinnn/Dobel-Domino-Games`
   - Vercel akan otomatis mendeteksi konfigurasi dari `vercel.json`

3. **Deploy**
   - Klik "Deploy"
   - Vercel akan otomatis build dan deploy aplikasi

### Manual Deployment

Jika ingin deploy manual:

```bash
# Install Vercel CLI
npm install -g vercel

# Login ke Vercel
vercel login

# Deploy ke production
vercel --prod
```

### Environment Variables

Pastikan environment variables berikut di-set di Vercel Dashboard:

- `NODE_ENV=production`
- Database connection strings (jika ada)

### Build Process

1. **Client Build**: `npm run build:client`
   - Build React app dengan Vite
   - Output ke `client/dist`

2. **Server Build**: `npm run build:server`
   - Build Express server dengan esbuild
   - Output ke `dist/`

### URL Deployment

Setelah deployment berhasil, aplikasi akan tersedia di:
- **Production**: `https://dobel-domino-games.vercel.app`
- **Preview**: `https://dobel-domino-games-git-[branch].vercel.app`

### Monitoring

- **Logs**: Bisa dilihat di Vercel Dashboard > Functions
- **Analytics**: Tersedia di Vercel Dashboard > Analytics
- **Performance**: Monitor di Vercel Dashboard > Speed Insights

## 🔧 Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📱 Features

- ✅ Futuristic Sci-Fi Background
- ✅ Modern Domino Design (White + Black Border + Red Dots)
- ✅ Responsive Design
- ✅ Drag & Drop Gameplay
- ✅ Real-time Multiplayer Support
- ✅ Economy System
- ✅ AI Bot Players

## 🎮 Game Modes

- **Casual Mode**: Bermain santai melawan AI
- **Ranked Mode**: Kompetitif dengan ranking system
- **Tournament Mode**: Turnamen dengan hadiah
- **Training Mode**: Latihan untuk pemula

---

**Status**: ✅ Ready for Production Deployment
**Last Updated**: $(date)
**Version**: 1.0.0