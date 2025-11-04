# Automated E2E Testing

Complete guide to running the fully automated end-to-end video generation test.

## Overview

The automated E2E test provides **complete programmatic automation** of the video generation pipeline:

```
Local Files → HTTP Server → ngrok Tunnel → Shotstack API → Final Video
```

### Pipeline Steps

1. **Start HTTP Server** - Serves test clips from `assets/recordings/`
2. **Create ngrok Tunnel** - Exposes server publicly (e.g., `https://abc123.ngrok.io`)
3. **Generate Edit Config** - Creates Shotstack timeline configuration
4. **Submit Render** - Sends config to Shotstack API
5. **Poll for Completion** - Waits ~60 seconds for rendering
6. **Download Video** - Saves final video to output directory
7. **Cleanup** - Closes server and tunnel automatically

**Test File:** [src/test/shotstack-e2e-automated.test.ts](../../src/test/shotstack-e2e-automated.test.ts)

## Quick Start

### One Command Setup (Recommended)

```bash
./scripts/auto-setup-e2e.sh
```

This automated script will:
1. Open ngrok signup page in your browser
2. Guide you through copying the auth token
3. Automatically add it to `.env`
4. Test the connection
5. Run the E2E test
6. Generate `output/senticor-e2e-automated.mp4`

**Total time:** ~2 minutes

### Manual Setup

If you prefer to set up manually:

```bash
# 1. Visit ngrok and get your auth token
# https://dashboard.ngrok.com/get-started/your-authtoken

# 2. Add to .env
echo "NGROK_AUTH_TOKEN=your_token_here" >> .env

# 3. Run the test
npm run test:e2e:shotstack:automated
```

### Using .env.sample Template

```bash
cp .env.sample .env
# Edit .env and replace 'your_ngrok_token_here' with your actual token
npm run test:e2e:shotstack:automated
```

## Output Video

The test creates a 16-second demo video:

- **File:** `output/senticor-e2e-automated.mp4`
- **Duration:** 16 seconds
- **Resolution:** 1080x1080 (square)
- **Size:** ~2-3MB

### Video Structure

| Time | Content |
|------|---------|
| 0-2s | Intro card: "Senticor Demo / E2E Test" |
| 2-5s | Clip 1 with "Step 1: User Prompt" overlay |
| 5-8s | Clip 2 with "Step 2: AI Graph" overlay |
| 8-11s | Clip 3 with "Step 3: Tools" overlay |
| 11-14s | Clip 4 with "Step 4: Complete" overlay |
| 14-16s | Outro card: "E2E Test Complete / Sovereign Intelligence" |

### Video Specifications

```json
{
  "format": "mp4",
  "codec": "H.264",
  "resolution": "1080x1080",
  "aspectRatio": "1:1",
  "background": "#0a0a0a",
  "textColor": "#fef3c7"
}
```

## Why ngrok?

### The Problem

Shotstack requires **public URLs** to download video assets:
- Your test clips are in `assets/recordings/` (local files)
- Can't use `file://` or `localhost` URLs
- Shotstack cloud servers need to access files remotely

### The Solution

ngrok creates a secure public tunnel:
- Creates URL like `https://abc123.ngrok.io`
- Maps to your local server on port 8765
- Shotstack can download: `https://abc123.ngrok.io/assets/recordings/clip1.mp4`

### Why Auth Token?

- ngrok v5+ requires authentication for programmatic API
- Token is **free** and takes 30 seconds to get
- One-time setup, works forever
- Industry standard for local development tunneling

## Expected Output

When you run the test, you'll see:

```
🎬 Shotstack E2E Test - Fully Automated

Using stage environment (sandbox/watermarked)

🌐 Step 1: Starting local file server...
✅ Server started on port 8765

🔗 Step 2: Creating public tunnel...
✅ Public URL created: https://abc123.ngrok.io
✅ Files accessible at: https://abc123.ngrok.io

📝 Step 3: Creating video edit...
✅ Edit configuration created
Timeline: 2s intro + 12s clips + 2s outro = 16s total
✅ Configuration saved: output/shotstack-automated-config.json

🎬 Step 4: Submitting render job...
✅ Render submitted: 4929edbe-2746-471d-b12d-bbfe41b7a3f8

⏳ Step 5: Waiting for render to complete...
This typically takes 30-90 seconds. The tunnel will stay open.
✅ Rendering complete!

📥 Step 6: Downloading video...
✅ Video downloaded!

🎉 E2E Test Successful!

📹 Output: output/senticor-e2e-automated.mp4
📊 Size: 2.5MB
⏱️  Duration: ~16 seconds
📐 Resolution: 1080x1080
🔗 Render ID: 4929edbe-2746-471d-b12d-bbfe41b7a3f8

🎬 View your video:
   open output/senticor-e2e-automated.mp4

🧹 Cleaning up...
✅ Cleanup complete

✅ Complete automated E2E test with real fixtures!
```

## Files Generated

After successful run:

```
output/
├── senticor-e2e-automated.mp4          # Final rendered video
└── shotstack-automated-config.json     # Edit configuration (for inspection)
```

## Troubleshooting

### "invalid tunnel configuration"

You need an ngrok auth token. Run:

```bash
./scripts/auto-setup-e2e.sh
```

Or manually add to `.env`:

```bash
NGROK_AUTH_TOKEN=your_token_here
```

### "SHOTSTACK_API_KEY not found"

Add your Shotstack API key to `.env`:

```bash
SHOTSTACK_API_KEY=your_key_here
```

Get your key at https://dashboard.shotstack.io/

### "Port 8765 already in use"

Kill the existing process:

```bash
lsof -ti:8765 | xargs kill -9
```

### "Asset URL not downloadable"

This means the ngrok tunnel didn't stay open. The test handles this automatically - the tunnel stays open during rendering. If you see this error:

1. Check your ngrok token is correct
2. Verify ngrok is installed: `npm list @ngrok/ngrok`
3. Try running the setup script again

### Test runs but no video created

Check the error output for details. Common issues:
- Invalid API key
- Network connectivity problems
- ngrok tunnel closed prematurely
- Shotstack API rate limiting

## Technical Details

### Server Implementation

```typescript
const app = express();
const port = 8765;

// Serve assets directory
app.use('/assets', express.static(path.join(ROOT_DIR, 'assets')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const server = app.listen(port);
```

URLs become publicly accessible:
```
https://abc123.ngrok.io/assets/recordings/clip1-user-prompt.mp4
https://abc123.ngrok.io/assets/recordings/clip2-honeycomb-create.mp4
https://abc123.ngrok.io/assets/recordings/clip3-tools-in-action.mp4
https://abc123.ngrok.io/assets/recordings/clip4-graph-viz.mp4
```

### ngrok Integration

Using the official `@ngrok/ngrok` package:

```typescript
import ngrok from '@ngrok/ngrok';

// Create tunnel
const listener = await ngrok.forward({
  addr: port,
  authtoken: process.env.NGROK_AUTH_TOKEN
});

const url = listener.url();
// Returns: https://abc123.ngrok.io

// Cleanup
await listener.close();
```

### Shotstack Configuration

```typescript
const edit = new Shotstack.Edit();
const timeline = new Shotstack.Timeline();
const track = new Shotstack.Track();

// Create clips with public ngrok URLs
const videoAsset = new Shotstack.VideoAsset();
videoAsset.src = `${ngrokUrl}/assets/recordings/clip1-user-prompt.mp4`;
videoAsset.volume = 0;

const videoClip = new Shotstack.Clip();
videoClip.asset = videoAsset;
videoClip.start = 0;
videoClip.length = 3;
videoClip.fit = 'crop';

// Add text overlays
const textAsset = new Shotstack.TitleAsset();
textAsset.text = 'Step 1: User Prompt';
textAsset.style = 'subtitle';
textAsset.color = '#fef3c7';
textAsset.position = 'bottom';

const textClip = new Shotstack.Clip();
textClip.asset = textAsset;
textClip.start = 0;
textClip.length = 3;
```

### Polling Implementation

```typescript
async function pollRenderStatus(renderId: string): Promise<any> {
  const maxAttempts = 120; // 120 * 5s = 10 minutes
  let attempts = 0;

  while (attempts < maxAttempts) {
    const response = await fetch(`${apiUrl}/render/${renderId}`, {
      method: 'GET',
      headers: {
        'x-api-key': apiKey!,
        'Content-Type': 'application/json'
      }
    });

    const json = await response.json();
    const data = json.response;
    const status = data?.status;

    if (status === 'done') {
      return data;
    }

    if (status === 'failed') {
      throw new Error('Render failed: ' + (data.error || 'Unknown error'));
    }

    await new Promise(resolve => setTimeout(resolve, 5000));
    attempts++;
  }

  throw new Error('Render timed out');
}
```

### Cleanup

```typescript
async function cleanup(server: Server, ngrokListener: any) {
  // Close Express server
  server.close();

  // Close ngrok listener
  if (ngrokListener) {
    await ngrokListener.close();
  }
}
```

## Why This Approach?

### Alternatives Considered

1. ❌ **Manual upload to Dropbox/S3** - Not automated, requires manual steps
2. ❌ **file.io temporary hosting** - Unreliable, returns HTML errors
3. ❌ **Shotstack's demo assets** - Return 403 errors, can't be customized
4. ✅ **Local server + ngrok** - Fully automated, reliable, fast, flexible

### Benefits

- **Fully automated** - No manual upload steps
- **Fast** - No need to upload large files
- **Reliable** - ngrok is industry standard
- **Flexible** - Works with any local files
- **Repeatable** - Run tests anytime
- **Self-contained** - No external dependencies

## Environment Variables

Required in `.env`:

```bash
# Shotstack API key (required)
SHOTSTACK_API_KEY=your_key_here

# ngrok auth token (required for E2E test)
NGROK_AUTH_TOKEN=your_token_here

# Optional: Stage selection
SHOTSTACK_STAGE=stage  # 'stage' (free/watermarked) or 'v1' (production)
```

See [.env.sample](../../.env.sample) for template.

## Alternative: Manual URL Hosting

If you prefer not to use ngrok for production:

```bash
# 1. Upload clips to Dropbox/S3/Cloudflare R2
# 2. Get public URLs
# 3. Update src/composers/shotstack-composer.ts
# 4. Run:
npm run compose-shotstack
```

**Note:** This is suitable for production but defeats the purpose of **automated** E2E testing.

## Next Steps

After successful E2E test:

1. ✅ **Test proves integration works** - Shotstack API fully functional
2. **Upload production clips** - Use S3/Cloudflare R2 for permanent hosting
3. **Update composer** - Replace demo URLs with production URLs
4. **Production renders** - Run with `SHOTSTACK_STAGE=v1`

## Summary

This automated E2E test provides:

- ✅ Complete programmatic automation
- ✅ No manual steps required
- ✅ Self-hosting with ngrok
- ✅ Automatic render submission
- ✅ Automatic polling and download
- ✅ Automatic cleanup
- ✅ Uses real fixture clips
- ✅ Produces real final video

**Only requirement:** One-time ngrok auth token setup (30 seconds, free)

---

**Related Files:**
- Test: [src/test/shotstack-e2e-automated.test.ts](../../src/test/shotstack-e2e-automated.test.ts)
- Setup Script: [scripts/auto-setup-e2e.sh](../../scripts/auto-setup-e2e.sh)
- Environment Template: [.env.sample](../../.env.sample)

**Related Documentation:**
- [Shotstack Guide](../shotstack-guide.md)
- [API Comparison](../api-comparison.md)
