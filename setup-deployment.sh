#!/bin/bash

# 🚀 Setup Vercel Autodeployment Script
echo "🚀 Setting up Vercel Autodeployment..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

# Check if user is logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Please login to Vercel..."
    vercel login
fi

# Build the project first
echo "🔨 Building project..."
npm run build:client

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
else
    echo "❌ Build failed! Please check errors above."
    exit 1
fi

# Deploy to Vercel
echo "🚀 Deploying to Vercel..."
vercel --prod --yes

# Check deployment status
if [ $? -eq 0 ]; then
    echo "🎉 Deployment successful!"
    echo "📱 Your app is now live at the URL shown above."
    echo ""
    echo "🔧 Next steps:"
    echo "1. Go to Vercel Dashboard to configure domain"
    echo "2. Set up GitHub integration for auto-deployment"
    echo "3. Configure environment variables if needed"
    echo ""
    echo "📚 For more info, see setup-vercel.md"
else
    echo "❌ Deployment failed! Please check errors above."
    exit 1
fi