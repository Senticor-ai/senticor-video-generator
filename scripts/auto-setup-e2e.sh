#!/bin/bash

# Automated E2E Test Setup
# This script will open the ngrok signup page and guide you through adding the token

set -e

echo ""
echo "🎬 Automated E2E Test - One-Time Setup"
echo "======================================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "Creating .env from .env.sample..."
    cp .env.sample .env
    echo "✅ Created .env"
    echo ""
fi

# Check if ngrok token already exists
if grep -q "^NGROK_AUTH_TOKEN=..*" .env 2>/dev/null; then
    current_token=$(grep "^NGROK_AUTH_TOKEN=" .env | cut -d'=' -f2)
    if [ "$current_token" != "your_ngrok_token_here" ] && [ -n "$current_token" ]; then
        echo "✅ ngrok token already configured!"
        echo ""
        read -p "Run the E2E test now? (Y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Nn]$ ]]; then
            npm run test:e2e:shotstack:automated
        fi
        exit 0
    fi
fi

echo "📋 Steps to complete:"
echo ""
echo "1. Sign up for ngrok (free, takes 30 seconds)"
echo "2. Copy your auth token"
echo "3. Paste it when prompted"
echo "4. Test runs automatically"
echo ""
read -p "Ready? Press Enter to open ngrok signup page..."

# Open ngrok dashboard
if command -v open &> /dev/null; then
    # macOS
    open "https://dashboard.ngrok.com/get-started/your-authtoken"
elif command -v xdg-open &> /dev/null; then
    # Linux
    xdg-open "https://dashboard.ngrok.com/get-started/your-authtoken"
elif command -v start &> /dev/null; then
    # Windows
    start "https://dashboard.ngrok.com/get-started/your-authtoken"
else
    echo ""
    echo "Please open this URL in your browser:"
    echo "https://dashboard.ngrok.com/get-started/your-authtoken"
fi

echo ""
echo "🌐 Browser opened to ngrok dashboard..."
echo ""
echo "📝 Instructions:"
echo "   1. Sign up or log in to ngrok"
echo "   2. Copy your 'Authtoken' from the page"
echo "   3. Return here and paste it below"
echo ""

# Prompt for token
read -p "Paste your ngrok authtoken: " token

if [ -z "$token" ]; then
    echo ""
    echo "❌ No token provided. Exiting."
    exit 1
fi

# Validate token format (basic check)
if [ ${#token} -lt 20 ]; then
    echo ""
    echo "⚠️  Warning: Token seems too short. Are you sure this is correct?"
    read -p "Continue anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Add token to .env
if grep -q "^NGROK_AUTH_TOKEN=" .env; then
    # Replace existing line
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s|^NGROK_AUTH_TOKEN=.*|NGROK_AUTH_TOKEN=$token|" .env
    else
        # Linux
        sed -i "s|^NGROK_AUTH_TOKEN=.*|NGROK_AUTH_TOKEN=$token|" .env
    fi
else
    # Add new line
    echo "NGROK_AUTH_TOKEN=$token" >> .env
fi

echo ""
echo "✅ Token added to .env!"
echo ""
echo "🧪 Testing ngrok connection..."

# Test ngrok connection
node -e "
const ngrok = require('ngrok');
(async () => {
  try {
    const url = await ngrok.connect({
      addr: 8888,
      authtoken: '$token'
    });
    console.log('✅ ngrok connection successful!');
    console.log('   Test URL:', url);
    await ngrok.disconnect();
    await ngrok.kill();
    console.log('');
    console.log('🎉 Setup complete!');
    console.log('');
    process.exit(0);
  } catch (error) {
    console.log('❌ ngrok connection failed:', error.message);
    console.log('');
    console.log('Please check your token and try again.');
    process.exit(1);
  }
})();
" || {
    echo ""
    echo "❌ Token validation failed. Please check your token and try again."
    echo "   You can manually edit .env to update the token."
    exit 1
}

echo "🚀 Ready to run E2E test!"
echo ""
read -p "Run the automated E2E test now? (Y/n): " -n 1 -r
echo

if [[ ! $REPLY =~ ^[Nn]$ ]]; then
    echo ""
    echo "🎬 Starting E2E test..."
    echo ""
    npm run test:e2e:shotstack:automated
else
    echo ""
    echo "Test skipped. Run it later with:"
    echo "   npm run test:e2e:shotstack:automated"
    echo ""
fi
