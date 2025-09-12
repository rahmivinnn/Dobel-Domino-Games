# 🚀 Setup Vercel Autodeployment

## Langkah 1: Login ke Vercel

1. Buka [vercel.com](https://vercel.com)
2. Klik "Sign Up" atau "Login"
3. Pilih "Continue with GitHub"
4. Authorize Vercel untuk mengakses repository GitHub Anda

## Langkah 2: Import Project

1. Di Vercel Dashboard, klik "New Project"
2. Pilih repository `rahmivinnn/Dobel-Domino-Games`
3. Vercel akan otomatis mendeteksi konfigurasi dari `vercel.json`
4. Klik "Deploy"

## Langkah 3: Setup Environment Variables (Opsional)

Jika diperlukan, tambahkan environment variables di Vercel Dashboard:
- `NODE_ENV=production`
- `VERCEL_TOKEN` (otomatis)
- `VERCEL_ORG_ID` (otomatis)
- `VERCEL_PROJECT_ID` (otomatis)

## Langkah 4: Setup GitHub Secrets (Untuk CI/CD)

Jika ingin menggunakan GitHub Actions untuk deployment:

1. Buka repository GitHub: `https://github.com/rahmivinnn/Dobel-Domino-Games`
2. Klik "Settings" > "Secrets and variables" > "Actions"
3. Klik "New repository secret"
4. Tambahkan secrets berikut:

### VERCEL_TOKEN
- Buka Vercel Dashboard > Settings > Tokens
- Klik "Create Token"
- Copy token dan paste ke GitHub Secrets

### ORG_ID
- Buka Vercel Dashboard > Settings > General
- Copy "Team ID" dan paste ke GitHub Secrets

### PROJECT_ID
- Buka project di Vercel Dashboard
- Copy "Project ID" dari URL atau settings
- Paste ke GitHub Secrets

## Langkah 5: Test Deployment

1. Push perubahan ke branch `main`
2. Vercel akan otomatis build dan deploy
3. Cek status di Vercel Dashboard
4. Aplikasi akan tersedia di URL yang diberikan

## 🔧 Konfigurasi yang Sudah Disiapkan

### ✅ Vercel Configuration (`vercel.json`)
- Build command: `npm run build:client`
- Output directory: `client/dist`
- SPA routing dengan rewrites
- Security headers

### ✅ GitHub Actions (`.github/workflows/`)
- Auto-deploy pada push ke `main`
- Build dan test otomatis
- Deploy ke Vercel production

### ✅ Build Configuration
- Vite build untuk client
- TypeScript checking
- Asset optimization

## 📱 URL Deployment

Setelah setup selesai, aplikasi akan tersedia di:
- **Production**: `https://dobel-domino-games.vercel.app`
- **Preview**: `https://dobel-domino-games-git-[branch].vercel.app`

## 🎮 Features yang Sudah Ready

- ✅ Futuristic Sci-Fi Background
- ✅ Modern Domino Design (White + Black + Red)
- ✅ Responsive Layout
- ✅ SPA Routing
- ✅ Auto-deployment
- ✅ Security Headers

## 🚨 Troubleshooting

### Error 404
- Pastikan `vercel.json` sudah benar
- Cek build output di `client/dist`
- Pastikan `index.html` ada di root

### Build Error
- Cek Node.js version (18+)
- Pastikan dependencies terinstall
- Cek TypeScript errors

### Deployment Error
- Cek Vercel logs
- Pastikan GitHub secrets sudah di-set
- Cek repository permissions

---

**Status**: ✅ Ready for Autodeployment! 🎉