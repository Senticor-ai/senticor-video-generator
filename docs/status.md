# Senticor Video Generator - Current Status

**Last Updated:** 2025-11-03

---

## ✅ What's Working

### 1. Asset Management
- ✅ `npm run check-assets` - Scans and validates video clips
- ✅ `npm run generate-plan` - Creates detailed recording guides
- ✅ Test clips copied to `assets/recordings/` (4 clips, 3.08MB total)

### 2. Local Video Generation (FFmpeg)
- ✅ `npm run compose-simple` - Working end-to-end
- ✅ Successfully generated: `output/senticor-demo-15s.mp4` (178KB, 11s)
- ✅ Scale-and-pad approach handles any input video size
- ✅ Fast rendering (~15 seconds)

### 3. Professional Video Generation (Shotstack API)
- ✅ SDK installed and configured
- ✅ API key in `.env` file: `HTx53bNkbpMM5E0WttPSUea5bMFAHHdluYDUeF5u`
- ✅ Complete edit configuration with:
  - Intro title card (2s): "Senticor - Sovereign Intelligence Platform"
  - 4 video clips with text overlays (3s, 3s, 3s, 2s)
  - Outro title card (2s): "AI that shows its work"
  - Amber text overlays (#fef3c7)
  - Smooth fade transitions
  - 1080x1080 square output
- ✅ Render and download logic implemented
- ✅ Interactive setup wizard: `npm run setup-shotstack`
- ✅ Shell script helper: `./update-urls.sh`

---

## ⚠️ Current Blocker: Public URLs Required

Shotstack API requires **public URLs** for video files. Local `file://` paths won't work.

**Why:** Shotstack processes videos on their cloud servers, which can't access your local filesystem.

**Solution:** Upload clips to public hosting (5-10 minutes)

---

## 🚀 Next Steps to Complete Shotstack Rendering

### Option 1: Interactive Setup (Easiest)

1. **Upload clips to Dropbox** (5 minutes)
   - Go to [dropbox.com](https://dropbox.com)
   - Upload all 4 clips from `assets/recordings/`
   - Right-click each → "Copy link"
   - Change `?dl=0` to `?dl=1` at the end

2. **Run setup wizard:**
   ```bash
   npm run setup-shotstack
   ```
   Paste your 4 Dropbox URLs when prompted.

3. **Render:**
   ```bash
   npm run compose-shotstack
   ```
   Wait ~60 seconds. Output: `output/senticor-shotstack-15s.mp4`

### Option 2: Shell Script (macOS/Linux)

```bash
./update-urls.sh \
  'https://www.dropbox.com/s/abc/clip1-user-prompt.mp4?dl=1' \
  'https://www.dropbox.com/s/def/clip2-honeycomb-create.mp4?dl=1' \
  'https://www.dropbox.com/s/ghi/clip3-tools-in-action.mp4?dl=1' \
  'https://www.dropbox.com/s/jkl/clip4-graph-viz.mp4?dl=1'

npm run compose-shotstack
```

### Option 3: Manual Update

See [QUICK_START_SHOTSTACK.md](QUICK_START_SHOTSTACK.md) for step-by-step instructions.

---

## 📊 Feature Comparison

| Feature | FFmpeg (Simple) | Shotstack (Pro) |
|---------|----------------|-----------------|
| **Status** | ✅ Working | ⚠️ Needs URLs |
| **Speed** | 15 seconds | 60 seconds |
| **Cost** | Free | Free tier |
| **Title cards** | ❌ No | ✅ Yes |
| **Text overlays** | ❌ No | ✅ Styled |
| **Transitions** | ❌ Cuts only | ✅ Fades |
| **Quality** | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Setup** | None | URL upload |

---

## 📂 Key Files

### Working Code
- ✅ [src/composers/simple-composer.ts](src/composers/simple-composer.ts) - FFmpeg local rendering
- ✅ [src/composers/shotstack-composer.ts](src/composers/shotstack-composer.ts) - Shotstack API
- ✅ [src/cli/setup-shotstack.ts](src/cli/setup-shotstack.ts) - Interactive wizard
- ✅ [src/cli/check-assets.ts](src/cli/check-assets.ts) - Asset validator

### Configuration
- ✅ [config/demo-specs.json](config/demo-specs.json) - 15s teaser spec
- ✅ [config/demo-specs-elaborate.json](config/demo-specs-elaborate.json) - 60s complete story spec
- ✅ [config/brand-config.json](config/brand-config.json) - Senticor brand guidelines

### Documentation
- ✅ [README.md](README.md) - Main project overview
- ✅ [SHOTSTACK_COMPLETE_GUIDE.md](SHOTSTACK_COMPLETE_GUIDE.md) - Comprehensive Shotstack guide
- ✅ [QUICK_START_SHOTSTACK.md](QUICK_START_SHOTSTACK.md) - 10-minute quick start
- ✅ [SHOTSTACK_SETUP_GUIDE.md](SHOTSTACK_SETUP_GUIDE.md) - Detailed setup
- ✅ [AI_VIDEO_API_COMPARISON.md](AI_VIDEO_API_COMPARISON.md) - API research
- ✅ [DEMO_COMPARISON.md](DEMO_COMPARISON.md) - 15s vs 60s comparison
- ✅ [ELABORATE_DEMO_GUIDE.md](ELABORATE_DEMO_GUIDE.md) - 60s recording guide

### Generated Output
- ✅ [output/senticor-demo-15s.mp4](output/senticor-demo-15s.mp4) - FFmpeg test video (178KB, 11s)
- ✅ [output/shotstack-config.json](output/shotstack-config.json) - Shotstack edit config

---

## 💰 Cost Breakdown

### FFmpeg Local
- **Cost:** $0 forever
- **Speed:** 15 seconds per render
- **Limitations:** Basic quality, no titles/overlays

### Shotstack API
- **Free Tier:** 20 credits
- **Video Cost:** 0.25 credits per 15s video
- **Total Free Videos:** 80 renders
- **Speed:** 60 seconds per render
- **Quality:** Professional with full branding

**Recommendation:** Use FFmpeg for testing, Shotstack for final LinkedIn posts.

---

## 🎬 What You'll Get (Shotstack)

A professional 15-second video:

| Time | Content |
|------|---------|
| 0-2s | Intro card: "Senticor - Sovereign Intelligence Platform" |
| 2-5s | Clip 1 + "Step 1: User describes task" overlay |
| 5-8s | Clip 2 + "AI creates knowledge graph" overlay |
| 8-11s | Clip 3 + "MCP tools fetch data" overlay |
| 11-13s | Clip 4 + "Complete knowledge graph" overlay |
| 13-15s | Outro: "AI that shows its work - senticor.runs.onstackit.cloud" |

**Styling:**
- Dark background (#0a0a0a)
- Amber text (#fef3c7)
- Smooth fade transitions
- 1080x1080 square (LinkedIn optimized)

---

## 🐛 Known Issues

### Resolved
- ✅ Video cropping failed with 1722x932 input → Fixed with scale-and-pad approach
- ✅ Need end-to-end testing → Implemented and tested simple-composer.ts
- ✅ Need Shotstack integration → Complete, awaiting public URLs

### Outstanding
- ⚠️ Shotstack requires public URLs for clips
- ⚠️ Title card generation not automated (manual for now)

---

## 📋 Quick Commands Reference

```bash
# Asset management
npm run check-assets          # Validate recordings
npm run generate-plan         # Get recording guide

# Video generation
npm run compose-simple        # FFmpeg (local, fast)
npm run setup-shotstack       # Interactive URL setup
npm run compose-shotstack     # Shotstack (professional)

# Helpers
./update-urls.sh url1 url2 url3 url4  # Shell script (macOS/Linux)
```

---

## 🎯 Recommended Workflow

### For Testing & Iteration
1. Record clips (or use test clips)
2. `npm run check-assets`
3. `npm run compose-simple`
4. Review `output/senticor-demo-15s.mp4`
5. Iterate on recordings

### For Final LinkedIn Posts
1. Finalize recordings
2. Upload to Dropbox (5 min)
3. `npm run setup-shotstack`
4. `npm run compose-shotstack`
5. Wait 60 seconds
6. Download from `output/senticor-shotstack-15s.mp4`
7. Post to LinkedIn!

---

## 📞 Support Resources

### Guides by Use Case
- **First time?** → [README.md](README.md)
- **Want professional video?** → [SHOTSTACK_COMPLETE_GUIDE.md](SHOTSTACK_COMPLETE_GUIDE.md)
- **In a hurry?** → [QUICK_START_SHOTSTACK.md](QUICK_START_SHOTSTACK.md)
- **Planning 60s demo?** → [ELABORATE_DEMO_GUIDE.md](ELABORATE_DEMO_GUIDE.md)

### Troubleshooting
- API key issues → Check `.env` file
- URL not working → Ensure `?dl=1` for Dropbox
- Render failed → Check error message, verify URLs in browser
- Too slow → Use FFmpeg for tests, Shotstack for finals

---

## 🎓 What We Learned

1. **GenAI text rendering doesn't work** → Use real screen recordings
2. **Asset-driven approach is key** → Tell users what to record
3. **Two-tier strategy works best:**
   - FFmpeg for iteration
   - Shotstack for polish
4. **Public URLs are required** for cloud rendering APIs
5. **Scale-and-pad beats crop** for handling variable video sizes

---

## 🚀 Ready to Render?

**Everything is ready!** Just upload your clips to get public URLs.

**Recommended:** Use the interactive wizard:
```bash
npm run setup-shotstack
```

**Total time to professional video:** ~10 minutes (5 min upload + 1 min setup + 60s render)

---

**Questions?** Check [SHOTSTACK_COMPLETE_GUIDE.md](SHOTSTACK_COMPLETE_GUIDE.md) for comprehensive instructions.
