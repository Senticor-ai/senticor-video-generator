# Quickstart Guide: Creating Your First Senticor Demo Video

## Overview

This system solves the **GenAI text rendering problem** by having you create clean screen recordings, then intelligently assembling them into branded videos.

**You provide the assets (clean recordings) → System assembles them (smart composition)**

## Step 1: Check What You Need

```bash
npm run check-assets
```

This shows exactly which videos and assets are missing.

## Step 2: Get Recording Instructions

```bash
npm run generate-plan
```

This gives you detailed instructions for each clip:
- What to show
- How long it should be
- Technical specs (resolution, FPS, etc.)
- Tips for best results

## Step 3: Record Your Clips

For the **15s LinkedIn teaser**, you need 4 clips:

### Clip 1: User Prompt (3s)
- Show LibreChat interface
- User typing: "Ich erstelle den Integrationsbericht Baden-Württemberg 2025..."
- Save as: `assets/recordings/clip1-user-prompt.mp4`

### Clip 2: Honeycomb Creation (3s)
- Agent proactively suggests creating honeycomb
- Show `create_honeycomb` MCP tool call
- Success message appears
- Save as: `assets/recordings/clip2-honeycomb-create.mp4`

### Clip 3: Tools in Action (3s)
- Multiple MCP tools running (`fetch`, `deutsche_gesetze_suchen`)
- Data extraction happening
- Save as: `assets/recordings/clip3-tools-in-action.mp4`

### Clip 4: Graph Visualization (2s)
- HIVE graph at localhost:8000
- Complete honeycomb with nodes and connections
- Save as: `assets/recordings/clip4-graph-viz.mp4`

## Step 4: Verify Your Recordings

```bash
npm run check-assets
```

Should now show ✅ for all your recordings!

## Step 5: Compose Video (Coming Soon)

```bash
npm run compose 15s-teaser
```

This will:
1. Take your 4 clean recordings
2. Add Senticor branding (colors, logo, styling)
3. Add intro/outro cards
4. Add subtle text overlays
5. Apply transitions
6. Export to LinkedIn-optimized format (1080x1080, 15s)

Output: `output/15s-teaser.mp4`

## Recording Setup Checklist

Before you start recording:

- [ ] **LibreChat** running with KI-Referent agent
- [ ] **HIVE API** running at localhost:8000
- [ ] **MCP servers** configured (honeycomb, rechtsinformationen, fetch)
- [ ] **Dark theme** enabled in browser (matches Senticor brand)
- [ ] **Zoom** set to 125% (text readability)
- [ ] **Screen recorder** ready (QuickTime, OBS, etc.)
- [ ] **Clean UI**: Hide bookmarks bar, maximize window
- [ ] **Test run**: Do a practice demo first

## Pro Tips

### Recording Quality
- **Resolution**: 1920x1080 (will be cropped to 1080x1080 for LinkedIn)
- **Frame rate**: 30fps
- **Format**: MP4 with H.264 codec
- **Duration**: Keep clips tight - trim any dead space
- **Mouse**: Smooth, deliberate movements

### Content Tips
- **Show, don't tell**: Let the interface speak for itself
- **Pace**: Not too fast - viewers need time to see what's happening
- **Focus**: Zoom in on key UI elements
- **Text**: Ensure all text is crisp and readable

### Common Mistakes to Avoid
- ❌ Recording too long (easy to trim, hard to extend)
- ❌ Mouse moving too fast or erratically
- ❌ Text too small to read
- ❌ Light theme (doesn't match Senticor brand)
- ❌ Including sensitive data or test credentials

## What Gets Generated Automatically

You **don't** need to create:
- ✅ Intro/outro cards (auto-generated with branding)
- ✅ Text overlays ("Step 1", "AI creates knowledge graph", etc.)
- ✅ Brand colors and styling
- ✅ Logo watermark
- ✅ Transitions between clips
- ✅ LinkedIn-optimized export settings

## Troubleshooting

### "Asset checker shows missing files"
- Make sure you saved files to `assets/recordings/` directory
- Check filenames match exactly (including `.mp4` extension)

### "Video quality looks bad"
- Ensure you recorded at 1920x1080
- Check frame rate is 30fps
- Use H.264 codec for MP4

### "Text is blurry"
- Increase browser zoom to 125%
- Ensure you're recording at full resolution
- Avoid scaling up lower-resolution recordings

## Next Steps

1. **Record your clips** following the guide
2. **Test the asset checker** to verify
3. **Wait for video composer** (coming soon) or manually edit with tools like:
   - Adobe Premiere Pro
   - DaVinci Resolve
   - iMovie
   - Descript

## Questions?

- Check [README.md](README.md) for full project documentation
- Review [config/demo-specs.json](config/demo-specs.json) for technical details
- See [config/brand-config.json](config/brand-config.json) for Senticor styling

---

**Ready to create professional demo videos!** 🎬
