# Documentation

Complete documentation for the video generator framework.

## Quick Navigation

### Getting Started
- [Main README](../README.md) - Project overview and quick start
- [Quick Start Guide](../QUICKSTART.md) - Get up and running fast
- [Command Reference](../CHEAT_SHEET.md) - All available commands

### Core Guides
- [Shotstack Integration](shotstack-guide.md) - Complete Shotstack API guide
- [E2E Testing](testing/e2e-automated.md) - Automated end-to-end testing
- [API Comparison](api-comparison.md) - FFmpeg vs Shotstack vs alternatives
- [Architecture](architecture.md) - System design and data flow

### Project Info
- [Summary](summary.md) - Complete feature overview
- [Status](status.md) - Current state and roadmap
- [Visual Overview](visual-overview.md) - Visual guide to the codebase

### Demo Recording
- [15s vs 60s Comparison](demos/15s-vs-60s.md) - Which format to use
- [15s Recording Guide](demos/15s-recording-guide.md) - Quick teaser guide
- [60s Recording Guide](demos/60s-recording-guide.md) - Full story guide

### Testing & Reports
- [E2E Automated Testing](testing/e2e-automated.md) - Automated test suite
- [Test Reports Archive](testing/reports/) - Historical test results

## By Use Case

### "I want to create a video now"
→ [Shotstack Guide - Quick Start](shotstack-guide.md#quick-start)

### "I need to set up testing"
→ [E2E Testing Guide](testing/e2e-automated.md)

### "I want to understand the system"
→ [Architecture](architecture.md)

### "Which API should I use?"
→ [API Comparison](api-comparison.md)

### "What's currently working?"
→ [Status](status.md)

## Document Structure

```
docs/
├── README.md                    # This file - navigation
├── shotstack-guide.md          # Complete Shotstack integration guide
├── architecture.md              # System design and architecture
├── api-comparison.md            # API comparison and research
├── summary.md                   # Project summary
├── status.md                    # Current status
├── visual-overview.md           # Visual codebase guide
├── demos/                       # Demo recording guides
│   ├── 15s-vs-60s.md
│   ├── 15s-recording-guide.md
│   └── 60s-recording-guide.md
└── testing/                     # Testing documentation
    ├── e2e-automated.md         # E2E testing guide
    └── reports/                 # Historical test reports
        ├── e2e-report.md
        ├── test-report.md
        └── composition-report.md
```

## Related Files

### Configuration
- [config/demo-specs.json](../config/demo-specs.json) - 15s video specification
- [config/demo-specs-elaborate.json](../config/demo-specs-elaborate.json) - 60s video specification
- [config/brand-config.json](../config/brand-config.json) - Brand guidelines
- [config/recording-guide.json](../config/recording-guide.json) - Recording instructions

### Source Code
- [src/composers/simple-composer.ts](../src/composers/simple-composer.ts) - FFmpeg composer
- [src/composers/shotstack-composer.ts](../src/composers/shotstack-composer.ts) - Shotstack composer
- [src/test/shotstack-e2e-automated.test.ts](../src/test/shotstack-e2e-automated.test.ts) - E2E test

### Scripts
- [scripts/auto-setup-e2e.sh](../scripts/auto-setup-e2e.sh) - E2E test setup
- [.env.sample](../.env.sample) - Environment template

## Learning Path

### Beginner (Day 1)
1. Read [Main README](../README.md) - Understand the project
2. Follow [Quick Start](../QUICKSTART.md) - Get it running
3. Review [Summary](summary.md) - Know what's available
4. Try `npm run compose-simple` - Generate your first video

### Intermediate (Day 2-3)
1. Read [Shotstack Guide](shotstack-guide.md) - Professional videos
2. Check [API Comparison](api-comparison.md) - Understand options
3. Try [E2E Testing](testing/e2e-automated.md) - Run automated tests
4. Review [Architecture](architecture.md) - Understand the design

### Advanced (Week 1)
1. Study [Architecture](architecture.md) - Deep system understanding
2. Read [60s Demo Guide](demos/60s-recording-guide.md) - Plan elaborate demos
3. Explore source code in [src/composers/](../src/composers/)
4. Customize [config files](../config/)

## Tips for Navigation

1. **Start with the main README** - Get the big picture
2. **Use the Quick Start** - Get running fast
3. **Check Status** - Know what's currently working
4. **Dive into specifics** - Use this index to find detailed docs
5. **Bookmark guides** - Keep frequently used docs handy

---

**Need help?** Check the [Main README](../README.md) or open an issue.

**In a hurry?** Jump to [Quick Start](../QUICKSTART.md).

**Want everything?** Read: Main README → Summary → Architecture
