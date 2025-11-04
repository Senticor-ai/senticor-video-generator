# Senticor Video Generator - Architecture

This document explains how the system works and how all the pieces fit together.

---

## 🏗️ System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Senticor Video Generator                     │
│                                                                   │
│  Problem: GenAI video tools produce gibberish text               │
│  Solution: Asset-driven approach (real recordings + AI assembly) │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  You Record     │───▶│  System Plans    │───▶│  AI Assembles   │
│  Clean Clips    │    │  & Validates     │    │  Professional   │
│  (Real Text)    │    │  Assets          │    │  Video          │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

---

## 📦 Component Architecture

### 1. Configuration Layer

**Purpose:** Define video specifications and brand guidelines

```
config/
├── demo-specs.json           # 15s teaser spec
├── demo-specs-elaborate.json # 60s complete story spec
├── brand-config.json         # Senticor colors, fonts
└── recording-guide.json      # Recording instructions
```

**Key Specs:**
- Video duration and format (1080x1080)
- Segment breakdown (intro, clips, outro)
- Text overlays and styling
- Brand colors (#0a0a0a, #fef3c7)

---

### 2. Asset Layer

**Purpose:** Store source materials

```
assets/
├── recordings/          # Your screen recordings (MP4)
│   ├── clip1-user-prompt.mp4        (524KB)
│   ├── clip2-honeycomb-create.mp4   (786KB)
│   ├── clip3-tools-in-action.mp4    (227KB)
│   └── clip4-graph-viz.mp4          (1.57MB)
├── title-cards/         # Intro/outro cards (future)
├── brand/               # Logo, watermark (future)
└── audio/               # Background music (future)
```

**Validation:** `npm run check-assets` scans and reports status

---

### 3. CLI Tools Layer

**Purpose:** Interactive tools for planning and setup

```typescript
src/cli/
├── check-assets.ts       // Scan and validate recordings
├── generate-recording-plan.ts  // Create recording guide
└── setup-shotstack.ts    // Interactive URL configuration
```

**Workflow:**
```bash
npm run check-assets      # "You need clip1, clip2, clip3, clip4"
npm run generate-plan     # "Here's what to record for each clip"
npm run setup-shotstack   # "Paste your Dropbox URLs here"
```

---

### 4. Composition Layer

**Purpose:** Assemble videos from assets

#### Path A: FFmpeg Local (Simple)

```typescript
src/composers/simple-composer.ts
```

**What it does:**
1. Crops/scales clips to 1080x1080 (scale-and-pad)
2. Concatenates clips in sequence
3. Renders locally with FFmpeg

**Speed:** 15 seconds
**Output:** `output/senticor-demo-15s.mp4` (178KB)
**Quality:** Basic (no titles, no overlays)

```
Input Clips (4 files)
     ↓
Scale & Pad to 1080x1080
     ↓
Concatenate
     ↓
Output Video (11s)
```

#### Path B: Shotstack API (Professional)

```typescript
src/composers/shotstack-composer.ts
```

**What it does:**
1. Creates Shotstack edit configuration:
   - Intro title card (2s)
   - Video clips with text overlays (11s)
   - Outro title card (2s)
2. Submits to Shotstack cloud API
3. Polls for completion (~60s)
4. Downloads rendered video

**Speed:** 60 seconds (cloud rendering)
**Output:** `output/senticor-shotstack-15s.mp4`
**Quality:** Professional (titles, overlays, transitions)

```
Public URLs (Dropbox/S3)
     ↓
Create Edit Config
  - Timeline with tracks
  - Video clips + trim
  - Text overlays (amber #fef3c7)
  - Title cards (intro/outro)
  - Transitions (fade)
     ↓
POST to Shotstack API
     ↓
Poll for completion
     ↓
Download MP4
```

---

## 🔄 Data Flow

### FFmpeg Path (Local)

```
User Records Clips
     ↓
Saves to assets/recordings/
     ↓
npm run compose-simple
     ↓
simple-composer.ts
  1. Reads demo-specs.json
  2. Validates clips exist
  3. Crops each to 1080x1080
  4. Creates concat list
  5. Runs FFmpeg command
     ↓
output/senticor-demo-15s.mp4
```

### Shotstack Path (Cloud)

```
User Records Clips
     ↓
Uploads to Dropbox/S3
     ↓
npm run setup-shotstack
  (Prompts for URLs)
     ↓
shotstack-composer.ts
  1. Reads demo-specs-elaborate.json
  2. Creates Shotstack Edit object
  3. Adds intro title card
  4. Adds 4 video clips with:
     - Source URL
     - Trim (clip1 starts at 2s)
     - Duration
     - Text overlay (styled)
  5. Adds outro title card
  6. Sets output format (1080x1080)
     ↓
POST /render to Shotstack API
     ↓
GET /render/{id} (poll every 5s)
     ↓
Download from returned URL
     ↓
output/senticor-shotstack-15s.mp4
```

---

## 🎨 Shotstack Edit Structure

```typescript
Edit {
  timeline: {
    tracks: [
      Track {
        clips: [
          // Intro (2s)
          Clip {
            asset: TitleAsset("Senticor\nSovereign Intelligence Platform"),
            start: 0,
            length: 2,
            transition: { in: 'fade', out: 'fade' }
          },

          // Clip 1 + Overlay (3s)
          Clip {
            asset: VideoAsset(url1, trim: 2s),
            start: 2,
            length: 3
          },
          Clip {
            asset: TitleAsset("Step 1: User describes task"),
            start: 2,
            length: 3,
            position: 'bottom',
            color: '#fef3c7'  // Amber
          },

          // Clip 2 + Overlay (3s)
          Clip {
            asset: VideoAsset(url2),
            start: 5,
            length: 3
          },
          Clip {
            asset: TitleAsset("AI creates knowledge graph"),
            start: 5,
            length: 3
          },

          // ... repeat for clip3, clip4

          // Outro (2s)
          Clip {
            asset: TitleAsset("AI that shows its work\nsenticor.runs.onstackit.cloud"),
            start: 13,
            length: 2
          }
        ]
      }
    ]
  },
  output: {
    format: 'mp4',
    resolution: 'sd',
    aspectRatio: '1:1',
    size: { width: 1080, height: 1080 }
  }
}
```

---

## 🔐 Security & Configuration

### Environment Variables

```bash
# .env file
SHOTSTACK_API_KEY=HTx53bNkbpMM5E0WttPSUea5bMFAHHdluYDUeF5u
SHOTSTACK_STAGE=stage  # or 'v1' for production
```

### API Configuration

```typescript
// shotstack-composer.ts
const defaultClient = Shotstack.ApiClient.instance;
const DeveloperKey = defaultClient.authentications['DeveloperKey'];
DeveloperKey.apiKey = process.env.SHOTSTACK_API_KEY;

const apiUrl = process.env.SHOTSTACK_STAGE === 'v1'
  ? 'https://api.shotstack.io/v1'      // Production (no watermark)
  : 'https://api.shotstack.io/stage';  // Sandbox (watermarked)
```

---

## 🎯 Decision Tree: Which Path to Use?

```
Need video?
    ↓
Is this a test/iteration?
    ├─ YES → Use FFmpeg (npm run compose-simple)
    │         - Fast (15s)
    │         - Local
    │         - No setup
    │
    └─ NO → Need professional quality for LinkedIn?
            ├─ YES → Use Shotstack (npm run compose-shotstack)
            │         - Title cards
            │         - Text overlays
            │         - Smooth transitions
            │         - Brand styling
            │
            └─ NO → Use FFmpeg (good enough)
```

---

## 🔧 Technical Stack

### Dependencies

```json
{
  "dependencies": {
    "shotstack-sdk": "^0.2.9",    // Cloud video editing
    "fluent-ffmpeg": "^2.1.2",    // Local video processing
    "chalk": "^5.3.0",            // Terminal colors
    "ora": "^7.0.1",              // Spinners
    "dotenv": "^17.2.3",          // Env vars
    "canvas": "^2.11.2"           // Title card generation (future)
  }
}
```

### System Requirements

- **Node.js:** v18+
- **FFmpeg:** Installed system-wide (for simple-composer)
- **Internet:** Required for Shotstack API
- **Storage:** ~10MB for output videos

---

## 📐 Video Specifications

### Input Clips

```yaml
Format: MP4 (H.264)
Resolution: Any (1722x932, 1920x1080, etc.)
Frame Rate: 30fps
Duration: 2-10 seconds per clip
Audio: Optional (muted in output)
```

### Output Video

```yaml
Format: MP4 (H.264)
Resolution: 1080x1080 (square)
Frame Rate: 30fps
Duration: 15 seconds
  - Intro: 2s
  - Clips: 11s (3s + 3s + 3s + 2s)
  - Outro: 2s
File Size:
  - FFmpeg: ~200KB
  - Shotstack: ~2-5MB
Aspect Ratio: 1:1 (LinkedIn optimized)
```

---

## 🎨 Branding System

### Color Palette

```typescript
{
  background: {
    dark: '#0a0a0a',      // Near black
    card: '#1a1a1a'       // Slightly lighter
  },
  accent: {
    amber: '#fef3c7',     // Warm amber (text overlays)
    yellow: '#fbbf24'     // Bright yellow (highlights)
  },
  text: {
    primary: '#ffffff',   // White
    secondary: '#9ca3af'  // Muted gray
  }
}
```

### Typography

```typescript
{
  heading: {
    family: 'Inter',
    weight: 700,          // Bold
    size: '48-64px'
  },
  body: {
    family: 'Inter',
    weight: 400,          // Regular
    size: '32-40px'
  },
  overlay: {
    family: 'Inter',
    weight: 600,          // SemiBold
    size: '24-32px'
  }
}
```

---

## 🔄 Error Handling

### FFmpeg Composer

```typescript
try {
  await cropToSquare(inputPath, outputPath);
} catch (error) {
  // Fallback: Use scale-and-pad instead of crop
  // Handles any input resolution
}
```

### Shotstack Composer

```typescript
async function pollRenderStatus(renderId: string) {
  let attempts = 0;
  const maxAttempts = 60;  // 5 minutes max

  while (attempts < maxAttempts) {
    const response = await api.getRender(renderId);

    if (response.data.status === 'done') {
      return response.data;  // Success
    }

    if (response.data.status === 'failed') {
      throw new Error(response.data.error);  // Failure
    }

    await sleep(5000);  // Wait 5s
    attempts++;
  }

  throw new Error('Render timed out');
}
```

---

## 📊 Performance Characteristics

### FFmpeg (Local)

| Metric | Value |
|--------|-------|
| **Render Time** | ~15 seconds |
| **CPU Usage** | High (single-threaded) |
| **Memory** | ~200MB |
| **Network** | None (local) |
| **Cost** | $0 |

### Shotstack (Cloud)

| Metric | Value |
|--------|-------|
| **Render Time** | ~60 seconds |
| **CPU Usage** | Low (API calls only) |
| **Memory** | ~50MB |
| **Network** | Upload config (~50KB), Download video (~2-5MB) |
| **Cost** | 0.25 credits (~$0.0125 production, $0 sandbox) |

---

## 🔮 Future Architecture

### Phase 2: Enhancements

```
src/generators/
├── title-card-generator.ts   // Automated title cards with Canvas
├── subtitle-generator.ts     // Whisper AI for captions
└── brand-extractor.ts        // Extract colors from website
```

### Phase 3: Automation

```
src/ai/
├── script-generator.ts       // GPT-4 writes demo scripts
├── voiceover-generator.ts    // ElevenLabs TTS
└── linkedin-publisher.ts     // Auto-post to LinkedIn API
```

---

## 📚 Key Design Decisions

### 1. Why Asset-Driven?
**Problem:** GenAI text rendering produces gibberish
**Solution:** Use real screen recordings with clean text

### 2. Why Two Paths?
**Reason:** Different use cases
- FFmpeg for iteration (fast, local)
- Shotstack for polish (professional, cloud)

### 3. Why Public URLs?
**Limitation:** Shotstack is a cloud service
**Requirement:** Must download videos from accessible URLs

### 4. Why Scale-and-Pad?
**Problem:** Input videos vary in size (1722x932, 1920x1080)
**Solution:** Scale to fit 1080x1080, pad with black bars
**Alternative:** Center crop (loses content)

### 5. Why 15 Seconds?
**Target:** LinkedIn attention span
**Breakdown:** 2s intro + 11s content + 2s outro
**Result:** Complete story in digestible format

---

## 🎓 Learning Resources

### Understanding the Codebase

1. **Start here:** [README.md](README.md)
2. **Quick test:** [QUICK_START_SHOTSTACK.md](QUICK_START_SHOTSTACK.md)
3. **Deep dive:** [SHOTSTACK_COMPLETE_GUIDE.md](SHOTSTACK_COMPLETE_GUIDE.md)
4. **Status:** [STATUS.md](STATUS.md)

### Key Code Files

1. **Entry point:** [package.json](package.json) - All npm scripts
2. **FFmpeg:** [src/composers/simple-composer.ts](src/composers/simple-composer.ts)
3. **Shotstack:** [src/composers/shotstack-composer.ts](src/composers/shotstack-composer.ts)
4. **Setup:** [src/cli/setup-shotstack.ts](src/cli/setup-shotstack.ts)

---

**This architecture enables fast iteration with FFmpeg and professional results with Shotstack, all driven by real screen recordings to avoid GenAI text issues.**
