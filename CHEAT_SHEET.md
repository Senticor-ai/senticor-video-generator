# Senticor Video Generator - Quick Reference

## 🚀 Commands

```bash
# Check what assets you need
npm run check-assets

# Get detailed recording instructions
npm run generate-plan

# Export recording guide as markdown
npm run generate-plan 15s-teaser markdown

# Compose video (Phase 2 - coming soon)
npm run compose 15s-teaser
```

---

## 📹 Recording Specs

| Spec | Value |
|------|-------|
| Resolution | 1920x1080 |
| Frame Rate | 30fps |
| Format | MP4 (H.264) |
| Theme | Dark mode |
| Zoom | 125% |

---

## 🎬 15s Teaser Clips

| Clip | Duration | What to Show |
|------|----------|--------------|
| clip1-user-prompt.mp4 | 3s | User typing prompt in LibreChat |
| clip2-honeycomb-create.mp4 | 3s | Agent creates honeycomb |
| clip3-tools-in-action.mp4 | 3s | MCP tools fetching data |
| clip4-graph-viz.mp4 | 2s | HIVE graph visualization |

**Save to:** `assets/recordings/`

---

## 🎨 Brand Colors

```json
{
  "background": "#0a0a0a",
  "accent": "#fef3c7",
  "text": "#ffffff"
}
```

---

## 📂 File Locations

```
assets/
├── recordings/       ← Your screen recordings
├── title-cards/      ← Intro/outro cards
├── brand/           ← Logo, watermark
└── audio/           ← Background music
```

---

## ✅ Pre-Recording Checklist

- [ ] LibreChat running with KI-Referent agent
- [ ] HIVE API running at localhost:8000
- [ ] MCP servers configured
- [ ] Dark theme enabled
- [ ] Zoom set to 125%
- [ ] Screen recorder ready

---

## 📖 Documentation

- **README.md** - Full documentation
- **QUICKSTART.md** - 5-step guide
- **TEST_REPORT.md** - Test results
- **PROJECT_SUMMARY.md** - Project overview
- **This file** - Quick reference

---

## 🎯 Workflow

1. **Plan** → `npm run generate-plan`
2. **Record** → Follow the guide
3. **Verify** → `npm run check-assets`
4. **Compose** → `npm run compose 15s-teaser` (coming soon)

---

## 💡 Pro Tips

- Keep clips tight (trim dead space)
- Smooth mouse movements
- Text must be readable
- Dark theme for brand consistency
- Type at natural pace
- Show key moments clearly

---

## 🔧 Troubleshooting

**"Missing assets"**
→ Check filename matches exactly (including `.mp4`)

**"Text is blurry"**
→ Increase zoom to 125%

**"Wrong resolution"**
→ Ensure 1920x1080 recording

---

## 📞 Quick Help

```bash
# Stuck? Check the guides
cat README.md
cat QUICKSTART.md

# Need recording details?
npm run generate-plan

# Want to see what's missing?
npm run check-assets
```

---

**Ready to create!** 🎬
