# Senticor Video Generator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Note:** This is an open-source template/framework for creating professional demo videos. The Senticor branding is included as an example implementation - you can customize it for your own product or brand.

Asset-driven video generator for creating professional LinkedIn demo videos. Originally built for showcasing Senticor's Sovereign Intelligence Platform, but designed to be customizable for any product.

## 🎯 Problem Solved

GenAI video tools struggle with text rendering (often gibberish). This project takes a **hybrid approach**:
- **You create** clean screen recordings and assets
- **The system intelligently assembles** them into branded, polished videos

## ✨ Features

- **Asset Planning**: Tells you exactly what videos to record
- **Smart Assembly**: Combines your recordings with brand overlays
- **Multi-Platform Export**: LinkedIn (1:1), Twitter, YouTube formats
- **Brand Consistency**: Automatic Senticor styling and colors
- **Quality Control**: Validates assets before composition

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Check What Assets You Need

```bash
npm run check-assets
```

This will show you:
- ✅ Which assets are ready
- ❌ Which assets are missing
- ⚠️  Any warnings about file quality

### 3. Generate Recording Guide

```bash
npm run generate-plan
```

This creates a detailed guide showing:
- What to record for each clip
- Exact duration needed
- Technical specs (resolution, FPS, etc.)
- Key moments to capture
- Tips for best results

**Save as Markdown:**
```bash
npm run generate-plan 15s-teaser markdown
```

### 4. Record Your Clips

Follow the guide and save recordings to:
```
assets/recordings/
├── clip1-user-prompt.mp4
├── clip2-honeycomb-create.mp4
├── clip3-tools-in-action.mp4
└── clip4-graph-viz.mp4
```

**Recording Tips:**
- Use 1920x1080 resolution
- Record at 30fps
- Use dark theme for brand consistency
- Zoom to 125% for text readability
- Keep clips tight (trim dead space)

### 5. Verify Assets Again

```bash
npm run check-assets
```

Should show all green ✅

### 6. Compose Video

**Option A: Local FFmpeg (Quick Test)**
```bash
npm run compose-simple
```
Outputs to: `output/senticor-demo-15s.mp4` (basic concatenation, 15 seconds)

**Option B: Shotstack API (Professional Quality)**
```bash
npm run setup-shotstack  # Interactive URL setup
npm run compose-shotstack
```
Outputs to: `output/senticor-shotstack-15s.mp4` (with title cards, text overlays, transitions)

See **[docs/shotstack-guide.md](docs/shotstack-guide.md)** for detailed Shotstack setup.

## 📁 Project Structure

```
senticor-video-generator/
├── assets/
│   ├── brand/              # Logo, watermark, icons
│   ├── recordings/         # Your screen recordings
│   ├── title-cards/        # Intro/outro cards
│   ├── audio/              # Background music, voiceovers
│   └── subtitles/          # SRT caption files
├── config/
│   ├── demo-specs.json     # Video composition specs
│   ├── brand-config.json   # Senticor colors, fonts, layout
│   └── recording-guide.json # Recording instructions
├── src/
│   ├── cli/                # Command-line tools
│   ├── composers/          # Video assembly logic
│   ├── exporters/          # Platform-specific exports
│   └── generators/         # Title card, subtitle generation
├── output/                 # Generated videos
└── test-vids/              # Sample recordings

```

## 🎬 Current Demo: 15s LinkedIn Teaser

### Storyboard

| Time | Content |
|------|---------|
| 0-2s | Intro card: Senticor logo + tagline |
| 2-5s | User typing integration report prompt |
| 5-8s | AI creates knowledge graph (honeycomb) |
| 8-11s | MCP tools fetch legal docs & press releases |
| 11-13s | Complete graph visualization |
| 13-15s | Outro: "AI that shows its work" + URL |

### Required Assets

1. **clip1-user-prompt.mp4** (3s)
   - Show user typing prompt in LibreChat
   - Focus on text input

2. **clip2-honeycomb-create.mp4** (3s)
   - Agent proactively suggests honeycomb
   - Shows `create_honeycomb` tool call
   - Success confirmation

3. **clip3-tools-in-action.mp4** (3s)
   - Multiple MCP tools running
   - `fetch` and `deutsche_gesetze_suchen` visible
   - Data extraction in progress

4. **clip4-graph-viz.mp4** (2s)
   - HIVE graph at localhost:8000
   - Complete honeycomb with entities
   - Slight pan for dynamism

## 🛠️ Available Commands

| Command | Description |
|---------|-------------|
| `npm run check-assets` | Scan and report on asset availability |
| `npm run generate-plan` | Show detailed recording instructions |
| `npm run compose-simple` | FFmpeg local video assembly (basic) |
| `npm run setup-shotstack` | Interactive Shotstack URL configuration |
| `npm run compose-shotstack` | Shotstack API rendering (professional) |
| `npm run extract-brand` | Extract colors from Senticor website |
| `npm run generate-titles` | Auto-create title cards |
| `npm run compose` | Assemble final video (Phase 2) |
| `npm run preview` | Preview in browser before rendering |
| `npm run export` | Export for specific platforms |

## 🎨 Brand Guidelines

Based on [senticor.runs.onstackit.cloud](https://www.senticor.runs.onstackit.cloud):

- **Colors**: Dark theme (#0a0a0a) with amber accents (#fef3c7)
- **Typography**: Inter for headings/body, monospace for code
- **Style**: Modern, minimalist, enterprise-grade
- **Icons**: Hub, shield, timeline, account_tree

## 📋 Recording Checklist

Before you start recording:

- [ ] LibreChat running with KI-Referent agent
- [ ] HIVE API running at localhost:8000
- [ ] MCP servers configured (honeycomb, rechtsinformationen, fetch)
- [ ] Dark theme enabled in browser
- [ ] Zoom set to 125%
- [ ] Screen recording software ready (QuickTime, OBS, etc.)
- [ ] Clear browser cache for clean UI
- [ ] Hide bookmarks bar
- [ ] Full screen or maximize window

## 🎯 Workflow

```
1. Check Assets       → Identify what's missing
2. Generate Plan      → Get recording instructions
3. Record Clips       → Create source materials
4. Verify Assets      → Confirm quality
5. Compose Video      → Automated assembly
6. Export             → Platform-specific formats
7. Publish            → LinkedIn, Twitter, etc.
```

## 📽️ Two Video Generation Paths

### Path A: FFmpeg Local (Simple)
**Best for:** Quick tests, iteration, offline work

**Pros:**
- ✅ Fast (~15 seconds)
- ✅ Free
- ✅ No internet required
- ✅ Works anywhere

**Cons:**
- ❌ Basic quality
- ❌ No title cards
- ❌ Simple transitions
- ❌ Manual text overlays

**Output:** [output/senticor-demo-15s.mp4](output/senticor-demo-15s.mp4) (178KB)

### Path B: Shotstack API (Professional)
**Best for:** Final renders, LinkedIn posts, polished demos

**Pros:**
- ✅ Professional title cards
- ✅ Styled text overlays
- ✅ Smooth transitions
- ✅ Brand-perfect styling
- ✅ Cloud rendering

**Cons:**
- ⚠️ Requires public URLs (Dropbox, S3)
- ⚠️ 60-second render time
- ⚠️ Uses API credits (free tier: 80 videos)

**Output:** [output/senticor-shotstack-15s.mp4](output/senticor-shotstack-15s.mp4)

**See:** [docs/shotstack-guide.md](docs/shotstack-guide.md) for setup

---

## 🔮 Roadmap

### Phase 1: Core ✅ COMPLETE
- [x] Asset checker CLI
- [x] Recording plan generator
- [x] Demo specs and configs
- [x] FFmpeg video composer (simple-composer.ts)
- [x] Shotstack API integration (shotstack-composer.ts)
- [x] Interactive setup wizard (setup-shotstack.ts)

### Phase 2: Enhancements
- [ ] Automated title card generator
- [ ] Subtitle auto-generation (Whisper AI)
- [ ] Brand color extractor from website
- [ ] Multi-platform export (Twitter, YouTube)
- [ ] Preview system

### Phase 3: Automation
- [ ] AI voiceover generation (ElevenLabs)
- [ ] Automated transitions
- [ ] LinkedIn API publishing
- [ ] Batch processing

## 📖 Documentation

Complete documentation is available in the [docs/](docs/) directory:

- **[Quick Start Guide](QUICKSTART.md)** - Fast setup (5 minutes)
- **[Command Reference](CHEAT_SHEET.md)** - All available commands
- **[Shotstack Guide](docs/shotstack-guide.md)** - Professional video generation
- **[E2E Testing](docs/testing/e2e-automated.md)** - Automated testing
- **[API Comparison](docs/api-comparison.md)** - FFmpeg vs Shotstack
- **[Architecture](docs/architecture.md)** - System design
- **[More Documentation](docs/)** - Complete docs index

### Configuration Files

- `config/demo-specs.json` - Video composition specifications
- `config/recording-guide.json` - Detailed recording instructions
- `config/brand-config.json` - Senticor brand guidelines

## 🤝 Contributing

This is an internal Senticor project for creating demo videos.

## 📄 License

MIT

---

**Built for Senticor** | Sovereign Intelligence Platform | [senticor.runs.onstackit.cloud](https://www.senticor.runs.onstackit.cloud)
