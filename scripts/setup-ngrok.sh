#!/bin/bash

# Setup script for ngrok authentication

echo ""
echo "🔧 ngrok Setup for Automated E2E Test"
echo "======================================"
echo ""
echo "The automated E2E test requires ngrok to expose your local server"
echo "publicly so Shotstack can download the test video clips."
echo ""
echo "📝 Steps:"
echo ""
echo "1. Visit https://ngrok.com and sign up (it's free!)"
echo "2. Go to https://dashboard.ngrok.com/get-started/your-authtoken"
echo "3. Copy your authtoken"
echo "4. Add it to your .env file:"
echo ""
echo "   NGROK_AUTH_TOKEN=your_token_here"
echo ""
echo "Then run: npm run test:e2e:shotstack:automated"
echo ""
echo "⏱️  This takes about 30 seconds total."
echo ""

# Check if .env exists
if [ -f .env ]; then
    echo "✅ Found .env file"

    # Check if NGROK_AUTH_TOKEN already exists
    if grep -q "NGROK_AUTH_TOKEN" .env; then
        echo "⚠️  NGROK_AUTH_TOKEN already exists in .env"
        echo ""
        echo "Current value:"
        grep "NGROK_AUTH_TOKEN" .env
        echo ""
        read -p "Do you want to update it? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            echo "Keeping existing token."
            exit 0
        fi
    fi

    echo ""
    read -p "Enter your ngrok authtoken (or press Enter to skip): " token

    if [ -n "$token" ]; then
        # Remove existing NGROK_AUTH_TOKEN if present
        if grep -q "NGROK_AUTH_TOKEN" .env; then
            sed -i.bak '/NGROK_AUTH_TOKEN/d' .env
        fi

        # Add new token
        echo "NGROK_AUTH_TOKEN=$token" >> .env
        echo ""
        echo "✅ Added NGROK_AUTH_TOKEN to .env"
        echo ""
        echo "🎬 Ready to run! Execute:"
        echo "   npm run test:e2e:shotstack:automated"
        echo ""
    else
        echo ""
        echo "⏭️  Skipped. Add manually to .env when ready:"
        echo "   NGROK_AUTH_TOKEN=your_token_here"
        echo ""
    fi
else
    echo "❌ .env file not found!"
    echo ""
    echo "Creating .env file..."
    touch .env
    echo "✅ Created .env"
    echo ""
    echo "Please add your keys to .env:"
    echo "   SHOTSTACK_API_KEY=your_key"
    echo "   NGROK_AUTH_TOKEN=your_token"
    echo ""
fi
