#!/bin/bash

# Helper script to update Shotstack URLs and uncomment render code
# Usage: ./update-urls.sh <url1> <url2> <url3> <url4>

if [ "$#" -ne 4 ]; then
    echo "Usage: ./update-urls.sh <url1> <url2> <url3> <url4>"
    echo ""
    echo "Example:"
    echo "./update-urls.sh \\"
    echo "  'https://www.dropbox.com/s/abc/clip1.mp4?dl=1' \\"
    echo "  'https://www.dropbox.com/s/def/clip2.mp4?dl=1' \\"
    echo "  'https://www.dropbox.com/s/ghi/clip3.mp4?dl=1' \\"
    echo "  'https://www.dropbox.com/s/jkl/clip4.mp4?dl=1'"
    exit 1
fi

URL1="$1"
URL2="$2"
URL3="$3"
URL4="$4"

COMPOSER_FILE="src/composers/shotstack-composer.ts"

echo "🔧 Updating Shotstack composer with your URLs..."

# Create a temporary file with the updated URLs
cat > /tmp/clipUrls.txt <<EOF
  const clipUrls = [
    '$URL1',
    '$URL2',
    '$URL3',
    '$URL4',
  ];
EOF

# Use sed to replace the clipUrls array
# This finds the array and replaces it
sed -i '' '/const clipUrls = \[/,/\];/{
    /const clipUrls = \[/r /tmp/clipUrls.txt
    /const clipUrls = \[/,/\];/d
}' "$COMPOSER_FILE"

echo "✅ URLs updated in $COMPOSER_FILE"

# Uncomment the render code
echo "🔓 Uncommenting render code..."

# Remove the /* before "Step 3: Submit render"
sed -i '' '/Uncomment this when you have public URLs:/,/\*\//{
    /\/\*/d
    /\*\//d
}' "$COMPOSER_FILE"

echo "✅ Render code uncommented"
echo ""
echo "🎬 Ready to render! Run:"
echo "   npm run compose-shotstack"
echo ""
echo "Or for production quality (no watermark):"
echo "   SHOTSTACK_STAGE=v1 npm run compose-shotstack"

rm /tmp/clipUrls.txt
