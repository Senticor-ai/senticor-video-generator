# AI Video Editing API Comparison for Senticor Teaser

## Goal

Use GenAI video APIs to automatically cut, trim, and enhance the existing 4 test clips into a polished 15-second teaser with:
- Intelligent editing (best moments selection)
- Professional transitions
- Text overlays
- Brand styling
- Optimal pacing

---

## 🏆 Top API Recommendations

### 1. **Shotstack** ⭐ RECOMMENDED

**Why:**
- ✅ **Proven video editing API** (not just generation)
- ✅ **Template-based** + programmatic editing
- ✅ **Trim, merge, overlay** - exactly what we need
- ✅ **Affordable**: Free tier (20 credits = 20 min video)
- ✅ **Node.js SDK** available
- ✅ **Fast rendering** (cloud-based)
- ✅ **Well-documented** API

**Pricing:**
- Free: 20 credits (20 minutes of video)
- Basic: $49/month (200 credits)
- 1 credit = 1 minute of video

**Perfect for:**
- Trimming our 4 clips to best moments
- Adding text overlays
- Merging with transitions
- Adding title cards
- Applying brand colors

**API Example:**
```javascript
{
  "timeline": {
    "tracks": [
      {
        "clips": [
          {
            "asset": { "type": "video", "src": "clip1.mp4" },
            "start": 0,
            "length": 3,
            "trim": 2  // Start from 2 seconds in
          },
          {
            "asset": { "type": "video", "src": "clip2.mp4" },
            "start": 3,
            "length": 3
          }
        ]
      }
    ]
  },
  "output": {
    "format": "mp4",
    "resolution": "1080x1080"
  }
}
```

**Website:** https://shotstack.io/
**Docs:** https://shotstack.io/docs/api/

---

### 2. **Creatomate**

**Why:**
- ✅ Video editing API
- ✅ Template system
- ✅ Node.js, Python SDKs
- ✅ AWS-powered (scalable)
- ✅ JSON-based configuration

**Pricing:**
- Free trial available
- Pay-as-you-go model
- Similar to Shotstack

**Good for:**
- Similar capabilities to Shotstack
- More template-focused
- Good alternative if Shotstack doesn't work

**Website:** https://creatomate.com/
**Docs:** https://creatomate.com/developers

---

### 3. **Runway ML** (Gen-3 Alpha)

**Why:**
- ✅ Cutting-edge AI video generation
- ✅ Video-to-video transformations
- ✅ Style transfer
- ✅ Advanced AI capabilities

**Pricing:**
- API access for developers
- Enterprise-focused
- Higher cost

**Good for:**
- AI enhancements (style, effects)
- Video generation from scratch
- Advanced use cases

**Limitations:**
- ❌ More expensive
- ❌ Overkill for simple editing
- ❌ Focused on generation, not editing

**Website:** https://runwayml.com/api
**Docs:** https://docs.dev.runwayml.com/

---

### 4. **Banuba Video Editing API**

**Why:**
- AI-powered clipping
- Beat-matching to music
- Mobile-focused

**Limitations:**
- ❌ Primarily for mobile apps (iOS/Android)
- ❌ Not ideal for our use case

---

## 🎯 Recommendation: Shotstack

**Reasons:**

1. **Perfect fit for our needs:**
   - Trim clips to best moments
   - Add text overlays ("Step 1", "Step 2")
   - Apply transitions
   - Merge into final video
   - Add title cards

2. **Easy to integrate:**
   - Simple REST API
   - Node.js SDK
   - JSON configuration
   - Well-documented

3. **Affordable:**
   - Free tier good for testing
   - $49/month for production use
   - Only pay for what you render

4. **Fast:**
   - Cloud rendering
   - Typical render: 30-60 seconds
   - Can handle multiple videos in parallel

5. **Production-ready:**
   - Used by thousands of developers
   - Reliable infrastructure
   - Enterprise options available

---

## 📋 Implementation Plan

### Phase 1: Setup (15 minutes)

1. **Sign up for Shotstack**
   ```bash
   # Visit: https://shotstack.io/
   # Sign up for free account
   # Get API key from dashboard
   ```

2. **Install SDK**
   ```bash
   npm install shotstack-sdk
   ```

3. **Configure environment**
   ```bash
   # Add to .env
   SHOTSTACK_API_KEY=your_api_key_here
   SHOTSTACK_STAGE=v1  # or 'sandbox' for testing
   ```

### Phase 2: Create Editing Script (30-60 minutes)

Create `src/composers/shotstack-composer.ts`:

```typescript
import Shotstack from 'shotstack-sdk';

// Configure with API key
const client = Shotstack.default;
const DeveloperApi = new client.DeveloperApi();
const api = new DeveloperApi();

api.apiClient.authentications['DeveloperKey'].apiKey = process.env.SHOTSTACK_API_KEY;

// Define edit (JSON structure)
const edit = {
  timeline: {
    soundtrack: {
      // Optional background music
    },
    tracks: [
      {
        clips: [
          // Intro title card
          {
            asset: {
              type: 'title',
              text: 'Senticor',
              style: 'minimal',
              size: 'large'
            },
            start: 0,
            length: 2,
            transition: { in: 'fade', out: 'fade' }
          },
          // Clip 1: User prompt (trimmed to best 3s)
          {
            asset: {
              type: 'video',
              src: 'clip1-user-prompt.mp4',
              trim: 2  // Start 2s in
            },
            start: 2,
            length: 3,
            transition: { in: 'fade', out: 'fade' }
          },
          // Text overlay for Clip 1
          {
            asset: {
              type: 'title',
              text: 'Step 1: User describes task',
              style: 'subtitle',
              position: 'bottom'
            },
            start: 2,
            length: 3
          },
          // Clip 2, 3, 4... (similar structure)
        ]
      }
    ]
  },
  output: {
    format: 'mp4',
    resolution: 'hd',
    aspectRatio: '1:1',  // Square for LinkedIn
    size: {
      width: 1080,
      height: 1080
    }
  }
};

// Render
const render = await api.postRender(edit);
console.log('Render ID:', render.response.id);

// Poll for completion
// ... (check status every few seconds)
```

### Phase 3: Test with Sandbox (15 minutes)

```bash
# Set to sandbox mode (free, watermarked)
SHOTSTACK_STAGE=sandbox

# Run composer
npm run compose-shotstack

# Download and review
```

### Phase 4: Production Render (5 minutes)

```bash
# Switch to production
SHOTSTACK_STAGE=v1

# Render final video
npm run compose-shotstack --production

# Output: Polished 15s teaser!
```

---

## 🎨 Shotstack Configuration for Senticor Teaser

### Complete Timeline Structure

```json
{
  "timeline": {
    "background": "#0a0a0a",
    "tracks": [
      {
        "clips": [
          {
            "asset": {
              "type": "title",
              "text": "Senticor\nSovereign Intelligence Platform",
              "style": "minimal",
              "color": "#ffffff",
              "size": "large",
              "background": "#0a0a0a",
              "font": {
                "family": "Inter",
                "weight": 700
              }
            },
            "start": 0,
            "length": 2,
            "transition": { "in": "fade", "out": "fade" },
            "effect": "zoomIn"
          },
          {
            "asset": {
              "type": "video",
              "src": "https://your-storage.com/clip1-user-prompt.mp4",
              "trim": 2,
              "volume": 0
            },
            "start": 2,
            "length": 3,
            "fit": "crop",
            "scale": 1.2,
            "position": "center"
          },
          {
            "asset": {
              "type": "title",
              "text": "User describes task",
              "style": "subtitle",
              "color": "#fef3c7",
              "background": "rgba(10,10,10,0.8)",
              "position": "bottom"
            },
            "start": 2,
            "length": 3
          },
          {
            "asset": {
              "type": "video",
              "src": "https://your-storage.com/clip2-honeycomb-create.mp4",
              "trim": 0,
              "volume": 0
            },
            "start": 5,
            "length": 3
          },
          {
            "asset": {
              "type": "title",
              "text": "AI creates knowledge graph",
              "style": "subtitle",
              "color": "#fef3c7",
              "background": "rgba(10,10,10,0.8)",
              "position": "bottom"
            },
            "start": 5,
            "length": 3
          },
          {
            "asset": {
              "type": "video",
              "src": "https://your-storage.com/clip3-tools-in-action.mp4",
              "trim": 0,
              "volume": 0
            },
            "start": 8,
            "length": 3
          },
          {
            "asset": {
              "type": "title",
              "text": "MCP tools fetch data",
              "style": "subtitle",
              "color": "#fef3c7",
              "position": "bottom"
            },
            "start": 8,
            "length": 3
          },
          {
            "asset": {
              "type": "video",
              "src": "https://your-storage.com/clip4-graph-viz.mp4",
              "trim": 0,
              "volume": 0
            },
            "start": 11,
            "length": 2
          },
          {
            "asset": {
              "type": "title",
              "text": "Complete knowledge graph",
              "style": "subtitle",
              "color": "#fef3c7",
              "position": "bottom"
            },
            "start": 11,
            "length": 2
          },
          {
            "asset": {
              "type": "title",
              "text": "AI that shows its work\nsenticor.runs.onstackit.cloud",
              "style": "minimal",
              "color": "#ffffff",
              "size": "medium",
              "background": "#0a0a0a"
            },
            "start": 13,
            "length": 2,
            "transition": { "in": "fade", "out": "fade" }
          }
        ]
      },
      {
        "clips": [
          {
            "asset": {
              "type": "image",
              "src": "https://your-storage.com/logo-watermark.png"
            },
            "start": 0,
            "length": 15,
            "position": "bottomRight",
            "offset": { "x": -0.05, "y": -0.05 },
            "scale": 0.15,
            "opacity": 0.6
          }
        ]
      }
    ]
  },
  "output": {
    "format": "mp4",
    "resolution": "1080x1080",
    "fps": 30,
    "quality": "high"
  }
}
```

---

## 📊 Cost Estimate

### Shotstack Free Tier

- **20 credits** = 20 minutes of video
- Our 15-second teaser = **0.25 credits**
- Can render **80 versions** on free tier!

### Testing Phase

- Render 10-20 test versions: **Free**
- Iterate and refine: **Free**
- Final production render: **Free**

### Production Use

If you render 100 videos/month:
- 100 × 15 seconds = 25 minutes
- Cost: **Free** (within 20 credit limit)

Or if you need more:
- $49/month = 200 credits (200 minutes)
- 800 × 15-second videos per month

**Verdict:** Free tier is perfect for our needs!

---

## 🎬 Alternative: Hybrid Approach

If you want to use AI for intelligent cutting:

### Option A: Shotstack (Simple, Reliable)

✅ You define the cuts
✅ Predictable results
✅ Full control
✅ Faster development

### Option B: Shotstack + AI Analysis

1. Use AI to analyze clips (local with FFmpeg)
2. Find "best moments" (face detection, motion, text visibility)
3. Pass timecodes to Shotstack
4. Shotstack does the editing

**Implementation:**
```typescript
// Step 1: Analyze with local AI/FFmpeg
const bestMoments = await analyzeVideo('clip1.mp4');
// Returns: { start: 2.5, end: 5.5, score: 0.95 }

// Step 2: Use in Shotstack config
const clip = {
  asset: { type: 'video', src: 'clip1.mp4' },
  trim: bestMoments.start,
  length: bestMoments.end - bestMoments.start
};
```

---

## 🚀 Recommended Next Steps

### Immediate (Today)

1. **Sign up for Shotstack free account**
   - Visit: https://shotstack.io/
   - Get API key

2. **Test with sandbox**
   - Render a simple test video
   - Verify it works

3. **Share API key with me**
   - I'll build the integration
   - Test with your clips

### This Week

1. **Build Shotstack composer**
   - Create TypeScript integration
   - Define teaser timeline
   - Test with existing clips

2. **Iterate on cuts**
   - Find best moments in each clip
   - Refine timing and transitions
   - Add text overlays

3. **Render final teaser**
   - Production quality
   - 15 seconds
   - LinkedIn-optimized

---

## 💡 Why This Approach is Better

### vs. Manual Editing
- ✅ **Faster:** 2-3 minutes vs. 30+ minutes
- ✅ **Reproducible:** Edit once, render many times
- ✅ **Iterative:** Change JSON, re-render instantly
- ✅ **Automated:** Can generate variations automatically

### vs. Pure AI Video Generation
- ✅ **Real footage:** Your actual screen recordings (no fake text!)
- ✅ **Predictable:** You control what goes where
- ✅ **Cheaper:** Editing is cheaper than generation
- ✅ **Better quality:** Real UI beats AI-generated UI

---

## 🎯 Expected Result

**Input:**
- 4 test clips (3.14MB total, variable quality)
- Brand colors & fonts
- Text overlay specifications

**Output:**
- Polished 15-second teaser
- Square format (1080x1080)
- Professional transitions
- Text overlays with brand styling
- Logo watermark
- Ready for LinkedIn
- <5MB file size

**Render time:** 30-60 seconds
**Cost:** Free (within free tier)

---

## ✅ Ready to Implement?

I can build the Shotstack integration now. Just need:

1. **Your Shotstack API key** (after you sign up)
2. **Confirmation** to proceed with implementation

Then I'll create:
- `src/composers/shotstack-composer.ts`
- `npm run compose-shotstack` command
- Automatic upload of clips to cloud storage (or use local URLs)
- Render and download final video

**Estimated time to first render:** 30-60 minutes after you provide API key

---

Ready to get started with Shotstack? It's the perfect fit for what we need! 🎬
