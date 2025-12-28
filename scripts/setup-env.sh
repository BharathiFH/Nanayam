#!/bin/bash

# Setup script for environment variables
# This script helps set up the .env file securely

set -e

echo "🔒 Nanayam - Secure Credentials Setup"
echo "======================================"
echo ""

# Check if .env already exists
if [ -f .env ]; then
    echo "⚠️  .env file already exists!"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 0
    fi
fi

# Copy example file
if [ ! -f .env.example ]; then
    echo "❌ .env.example not found!"
    exit 1
fi

cp .env.example .env

echo "✅ Created .env file from .env.example"
echo ""
echo "📝 Next steps:"
echo "1. Open .env file in your editor"
echo "2. Fill in your actual credentials:"
echo "   - GOOGLE_WEB_CLIENT_ID: Get from Google Cloud Console"
echo "   - FIREBASE_*: Get from Firebase Console"
echo ""
echo "⚠️  IMPORTANT:"
echo "   - Never commit .env to Git"
echo "   - Keep your credentials secure"
echo "   - Share credentials via secure channels only"
echo ""
echo "📚 See SECURE_CREDENTIALS_GUIDE.md for detailed instructions"

