#!/bin/bash

# Harada Method - Cloud Run Deployment Script
# This script deploys the app to Google Cloud Run

echo "🚀 Harada Method - Cloud Run Deployment"
echo "========================================"
echo ""

# Test build locally first
echo "🔨 Testing build locally..."
npm run build

if [ $? -ne 0 ]; then
  echo "❌ Build failed! Please fix errors before deploying."
  exit 1
fi

echo "✅ Build successful!"
echo ""

# Deploy to Cloud Run
echo "☁️  Deploying to Google Cloud Run..."
echo "This will take 3-5 minutes..."
echo ""

gcloud run deploy harada-method \
  --source . \
  --region us-central1 \
  --allow-unauthenticated

if [ $? -eq 0 ]; then
  echo ""
  echo "✅ Deployment successful!"
  echo ""
  echo "🎉 Your Harada Method app is live!"
  echo ""
  echo "Next steps:"
  echo "1. Visit the URL above to test your app"
  echo "2. Test all features (localStorage, PDF export, all views)"
  echo "3. Share the URL with others!"
  echo ""
  echo "Note: This app uses localStorage for data persistence."
  echo "All data stays in the user's browser."
else
  echo "❌ Deployment failed. Check the error messages above."
  exit 1
fi
