# Shotstack Integration Guide

Complete guide to using Shotstack API for professional video generation with this framework.

## Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Setup Options](#setup-options)
- [Creating Videos](#creating-videos)
- [Video Specifications](#video-specifications)
- [Troubleshooting](#troubleshooting)
- [API Comparison](#api-comparison)

## Overview

This framework uses Shotstack API to create professional videos with:
- Professional title cards with custom branding
- Text overlays with styling
- Smooth fade transitions
- Perfect aspect ratios (1:1 square, 16:9, etc.)
- LinkedIn/social media optimization

### What's Included

- Shotstack SDK installed
- API key configuration via `.env`
- Composer implemented at [src/composers/shotstack-composer.ts](../src/composers/shotstack-composer.ts)
- Edit configuration with intro, clips, outro, and text overlays
- E2E automated testing (see [E2E Testing](testing/e2e-automated.md))

### Requirements

Shotstack requires **public URLs** for video files since processing happens on their cloud servers. You cannot use:
- Local `file://` paths
- `localhost` URLs
- Paths on your local filesystem

## Quick Start

Get your video in 10 minutes:

### Step 1: Upload Clips (5 minutes)

**Easiest: Use Dropbox**

1. Go to https://dropbox.com
2. Upload your video clips
3. For each file:
   - Right-click → "Copy link"
   - **Change `?dl=0` to `?dl=1` at the end**

Example:
```
Before: https://www.dropbox.com/s/abc123/clip1.mp4?dl=0
After:  https://www.dropbox.com/s/abc123/clip1.mp4?dl=1
                                                      ^ change to 1
```

### Step 2: Configure URLs (2 minutes)

**Option A: Interactive Setup (Recommended)**

```bash
npm run setup-shotstack
```

Follow the prompts and paste your URLs.

**Option B: Manual Configuration**

Edit [src/composers/shotstack-composer.ts](../src/composers/shotstack-composer.ts):

```typescript
const clipUrls = [
  'https://www.dropbox.com/s/xxxxx/clip1.mp4?dl=1',
  'https://www.dropbox.com/s/xxxxx/clip2.mp4?dl=1',
  'https://www.dropbox.com/s/xxxxx/clip3.mp4?dl=1',
  'https://www.dropbox.com/s/xxxxx/clip4.mp4?dl=1',
];
```

Uncomment the render code block (around line 155).

### Step 3: Render (60 seconds)

```bash
# Test with watermark (free sandbox)
npm run compose-shotstack

# Or production quality (no watermark, uses free credits)
SHOTSTACK_STAGE=v1 npm run compose-shotstack
```

Output will be at: `output/senticor-shotstack-15s.mp4`

## Setup Options

### Option 1: Interactive Wizard (Easiest)

```bash
npm run setup-shotstack
```

The wizard will:
1. Prompt you for each clip URL
2. Update the composer automatically
3. Uncomment the render code
4. Tell you exactly what to run next

### Option 2: Shell Script (macOS/Linux)

```bash
./update-urls.sh \
  'https://www.dropbox.com/s/abc/clip1.mp4?dl=1' \
  'https://www.dropbox.com/s/def/clip2.mp4?dl=1' \
  'https://www.dropbox.com/s/ghi/clip3.mp4?dl=1' \
  'https://www.dropbox.com/s/jkl/clip4.mp4?dl=1'
```

This will update URLs and uncomment render code automatically.

### Option 3: Manual Setup

See Step 2 in Quick Start above for manual configuration.

## Creating Videos

### Using the Composer

```bash
# Check available assets
npm run check-assets

# Generate and submit render (sandbox)
npm run compose-shotstack

# Production render (no watermark)
SHOTSTACK_STAGE=v1 npm run compose-shotstack

# View output
open output/senticor-shotstack-15s.mp4
```

### Video Structure Example

A typical 15-second video includes:

| Time | Content |
|------|---------|
| 0-2s | **Intro card:** "Your Brand - Your Tagline" |
| 2-5s | **Clip 1** + Text overlay: "Step 1: Description" |
| 5-8s | **Clip 2** + Text overlay: "Step 2: Description" |
| 8-11s | **Clip 3** + Text overlay: "Step 3: Description" |
| 11-13s | **Clip 4** + Text overlay: "Step 4: Description" |
| 13-15s | **Outro card:** "Your CTA - your-url.com" |

### Features

- Professional title cards with custom branding
- Text overlays with custom colors
- Smooth fade transitions
- Perfect 1080x1080 square format (configurable)
- Social media optimized
- Optional: Trim clips, adjust timing, etc.

## Video Specifications

### Output Formats

```json
{
  "output": {
    "format": "mp4",
    "aspectRatio": "1:1",
    "size": {
      "width": 1080,
      "height": 1080
    }
  }
}
```

Supported aspect ratios:
- `1:1` - Square (Instagram, LinkedIn)
- `16:9` - Widescreen (YouTube)
- `9:16` - Vertical (Stories, TikTok)
- `4:5` - Portrait (Instagram Feed)

### Configuration Example

```json
{
  "timeline": {
    "tracks": [
      {
        "clips": [
          {
            "asset": {
              "type": "title",
              "text": "Intro",
              "style": "minimal",
              "color": "#ffffff",
              "size": "large"
            },
            "length": 2
          },
          {
            "asset": {
              "type": "video",
              "src": "https://example.com/clip1.mp4",
              "volume": 0
            },
            "start": 2,
            "length": 3,
            "fit": "crop"
          }
        ]
      }
    ]
  }
}
```

## Hosting Options

### Recommended: Dropbox (5 minutes)

**Pros:**
- Free tier: 2GB
- Quick setup
- Direct download links
- No technical knowledge required

**Cons:**
- Not ideal for production
- Links may expire if not accessed
- Bandwidth limits on free tier

### Alternative: Google Drive

**Setup:**
1. Upload clips to Google Drive
2. Right-click → "Get link" → "Anyone with the link"
3. Convert format:

```
Original: https://drive.google.com/file/d/FILE_ID/view?usp=sharing
Direct:   https://drive.google.com/uc?export=download&id=FILE_ID
```

### Production: AWS S3 / Cloudflare R2

Best for production use:

**Cloudflare R2** (Recommended):
- 10GB free storage
- No egress fees
- Fast global CDN
- Simple setup

**AWS S3**:
- Industry standard
- More complex setup
- Better for enterprise
- Pay for bandwidth

## Troubleshooting

### "API key invalid"

Check your `.env` file:

```bash
cat .env | grep SHOTSTACK
# Should show: SHOTSTACK_API_KEY=your_key_here
```

Get your API key at https://dashboard.shotstack.io/

### "Cannot access video URL"

**Dropbox:**
- Make sure you changed `?dl=0` to `?dl=1`
- Test: Paste URL in browser - should start download

**Google Drive:**
- Use `uc?export=download` format
- Ensure file is set to "Anyone with the link"

**Test URL:**
```bash
curl -I "YOUR_URL"
# Should return 200 OK and Content-Type: video/mp4
```

### "Render failed"

Common issues:
- **Video format not supported:** Use MP4 H.264
- **URL not accessible:** Test in browser
- **Video too large:** Keep under 100MB per clip
- **Incorrect aspect ratio:** Check video dimensions

Check error details in console output.

### "Render takes too long"

- Typical: 30-90 seconds
- If over 5 minutes: Check https://dashboard.shotstack.io/
- May need to restart render

### Port Issues (E2E Test)

If running automated E2E test:

```bash
# Kill process on port 8765
lsof -ti:8765 | xargs kill -9
```

## Cost

### Sandbox (Testing)
- **Free forever**
- Watermarked with Shotstack branding
- Perfect for testing and development
- Unlimited renders

### Production (No Watermark)
- Uses free tier: **20 credits**
- 15s video = **0.25 credits**
- **You can render 80 videos for free!**
- After free tier: Pay per credit

### Cost Calculator

| Video Length | Credits | Free Tier Renders |
|--------------|---------|-------------------|
| 10 seconds | 0.17 | 120 |
| 15 seconds | 0.25 | 80 |
| 30 seconds | 0.50 | 40 |
| 60 seconds | 1.00 | 20 |

## API Comparison

### FFmpeg vs Shotstack

| Feature | FFmpeg (simple-composer) | Shotstack |
|---------|-------------------------|-----------|
| **Text overlays** | ❌ Basic | ✅ Professional |
| **Title cards** | ❌ None | ✅ Styled cards |
| **Transitions** | ⚠️ Simple | ✅ Smooth fades |
| **Setup** | ✅ Easy (local) | ⚠️ Requires URLs |
| **Render time** | ✅ 15 seconds | ⚠️ 60 seconds |
| **Cost** | ✅ Free (local) | ✅ Free tier |
| **Quality** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

**Choose FFmpeg if:**
- You need quick local renders
- Basic concatenation is sufficient
- No need for advanced styling

**Choose Shotstack if:**
- You want professional output
- Need advanced text overlays
- Want smooth transitions
- Targeting social media

## Quick Reference

### Common Commands

```bash
# Check assets
npm run check-assets

# Interactive setup
npm run setup-shotstack

# Render (sandbox/watermarked)
npm run compose-shotstack

# Render (production/no watermark)
SHOTSTACK_STAGE=v1 npm run compose-shotstack

# E2E automated test
npm run test:e2e:shotstack:automated

# View output
open output/senticor-shotstack-15s.mp4
```

### Environment Variables

Required in `.env`:

```bash
# Shotstack API key (required)
SHOTSTACK_API_KEY=your_key_here

# Stage: 'stage' (free/watermarked) or 'v1' (production)
SHOTSTACK_STAGE=stage

# For E2E testing only
NGROK_AUTH_TOKEN=your_token_here
```

See [.env.sample](../.env.sample) for template.

## Pro Tips

1. **Test with sandbox first** - Free and instant feedback
2. **Verify URLs work** - Paste in browser, should download
3. **Dropbox is fastest** - 5 minutes to get all URLs
4. **For production use** - Set up AWS S3 or Cloudflare R2
5. **Check render progress** - Visit https://dashboard.shotstack.io/
6. **Optimize video size** - Keep clips under 100MB each
7. **Use H.264 codec** - Best compatibility
8. **Test aspect ratios** - Different platforms need different ratios

## Additional Resources

- **E2E Testing:** [testing/e2e-automated.md](testing/e2e-automated.md)
- **API Comparison:** [api-comparison.md](api-comparison.md)
- **Shotstack Docs:** https://shotstack.io/docs/guide/
- **Dashboard:** https://dashboard.shotstack.io/

---

**Ready to create professional videos?** Start with the Quick Start guide above!
