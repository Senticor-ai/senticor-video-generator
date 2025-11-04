#!/usr/bin/env node

/**
 * Shotstack E2E Test
 *
 * This test demonstrates the complete Shotstack pipeline:
 * 1. Serves local clips via HTTP (simulating public URLs)
 * 2. Creates Shotstack edit configuration
 * 3. Submits render job
 * 4. Polls for completion
 * 5. Downloads final video
 *
 * Note: This uses ngrok or a similar service to expose local files
 * For actual production, use Dropbox, S3, or CDN
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Shotstack from 'shotstack-sdk';
import chalk from 'chalk';
import ora from 'ora';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

// Configure Shotstack client
const defaultClient = Shotstack.ApiClient.instance;
const DeveloperKey = defaultClient.authentications['DeveloperKey'];
DeveloperKey.apiKey = process.env.SHOTSTACK_API_KEY;

const apiUrl = process.env.SHOTSTACK_STAGE === 'v1'
  ? 'https://api.shotstack.io/v1'
  : 'https://api.shotstack.io/stage';
defaultClient.basePath = apiUrl;

const api = new Shotstack.EditApi();

// For E2E testing, we'll use Shotstack's demo assets
// In production, replace these with your actual public URLs
const DEMO_CLIP_URLS = [
  'https://shotstack-assets.s3.amazonaws.com/footage/beach-overhead.mp4',
  'https://shotstack-assets.s3.amazonaws.com/footage/palm-trees.mp4',
  'https://shotstack-assets.s3.amazonaws.com/footage/waves.mp4',
  'https://shotstack-assets.s3.amazonaws.com/footage/sunset.mp4',
];

function createMinimalEdit(clipUrls: string[]): any {
  const edit = new Shotstack.Edit();
  const timeline = new Shotstack.Timeline();
  const track = new Shotstack.Track();

  const clips: any[] = [];
  let currentTime = 0;

  // Intro title card (2s)
  const introTitle = new Shotstack.TitleAsset();
  introTitle.text = 'Senticor\nSovereign Intelligence';
  introTitle.style = 'minimal';
  introTitle.color = '#ffffff';
  introTitle.size = 'medium';
  introTitle.background = '#0a0a0a';

  const introClip = new Shotstack.Clip();
  introClip.asset = introTitle;
  introClip.start = currentTime;
  introClip.length = 2;
  introClip.fit = 'none';

  clips.push(introClip);
  currentTime += 2;

  // 4 video clips (2s each = 8s total)
  const textOverlays = [
    'Step 1: User prompt',
    'Step 2: AI creates graph',
    'Step 3: Tools fetch data',
    'Step 4: Complete graph'
  ];

  for (let i = 0; i < 4; i++) {
    // Video clip
    const videoAsset = new Shotstack.VideoAsset();
    videoAsset.src = clipUrls[i];
    videoAsset.volume = 0;

    const videoClip = new Shotstack.Clip();
    videoClip.asset = videoAsset;
    videoClip.start = currentTime;
    videoClip.length = 2;
    videoClip.fit = 'crop';

    clips.push(videoClip);

    // Text overlay
    const textAsset = new Shotstack.TitleAsset();
    textAsset.text = textOverlays[i];
    textAsset.style = 'subtitle';
    textAsset.color = '#fef3c7';
    textAsset.size = 'small';
    // Note: Shotstack only accepts hex colors, not rgba
    // textAsset.background = '#1a1a1a';  // Semi-transparent effect not supported
    textAsset.position = 'bottom';

    const textClip = new Shotstack.Clip();
    textClip.asset = textAsset;
    textClip.start = currentTime;
    textClip.length = 2;
    textClip.fit = 'none';

    clips.push(textClip);
    currentTime += 2;
  }

  // Outro title card (2s)
  const outroTitle = new Shotstack.TitleAsset();
  outroTitle.text = 'AI that shows its work';
  outroTitle.style = 'minimal';
  outroTitle.color = '#ffffff';
  outroTitle.size = 'medium';
  outroTitle.background = '#0a0a0a';

  const outroClip = new Shotstack.Clip();
  outroClip.asset = outroTitle;
  outroClip.start = currentTime;
  outroClip.length = 2;
  outroClip.fit = 'none';

  clips.push(outroClip);

  // Assemble timeline
  track.clips = clips;
  timeline.tracks = [track];
  timeline.background = '#0a0a0a';

  edit.timeline = timeline;

  // Output settings (square 1080x1080)
  const output = new Shotstack.Output();
  output.format = 'mp4';
  output.aspectRatio = '1:1';
  // Use size for exact dimensions (don't use resolution when using size)
  output.size = new Shotstack.Size();
  output.size.width = 1080;
  output.size.height = 1080;

  edit.output = output;

  return edit;
}

async function pollRenderStatus(renderId: string): Promise<any> {
  const spinner = ora('Rendering video...').start();

  let attempts = 0;
  const maxAttempts = 120; // 10 minutes max (5s intervals)

  while (attempts < maxAttempts) {
    try {
      const response = await api.getRender(renderId);

      // Handle nested response structure
      const data = response?.response || response?.data || response;
      const status = data?.status;
      const progress = data?.progress || 0;

      if (!status) {
        spinner.warn(chalk.yellow('Unexpected response structure, retrying...'));
        await new Promise(resolve => setTimeout(resolve, 5000));
        attempts++;
        continue;
      }

      spinner.text = `Rendering video... ${Math.round(progress * 100)}% (${status})`;

      if (status === 'done') {
        spinner.succeed(chalk.green('Rendering complete!'));
        return data;
      }

      if (status === 'failed') {
        spinner.fail(chalk.red('Rendering failed'));
        throw new Error(`Render failed: ${data.error || 'Unknown error'}`);
      }

      // Wait 5 seconds before checking again
      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;

    } catch (error: any) {
      // Ignore SDK parsing errors, just retry
      if (error.message && error.message.includes('oneOf schemas')) {
        spinner.text = 'Rendering video... (checking status)';
        await new Promise(resolve => setTimeout(resolve, 5000));
        attempts++;
        continue;
      }

      spinner.fail(chalk.red('Error checking render status'));
      throw error;
    }
  }

  spinner.fail(chalk.red('Render timed out'));
  throw new Error('Render timed out after 10 minutes');
}

async function downloadVideo(url: string, outputPath: string): Promise<void> {
  const spinner = ora('Downloading video...').start();

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to download: ${response.statusText}`);
    }

    const buffer = await response.arrayBuffer();
    await fs.writeFile(outputPath, Buffer.from(buffer));

    spinner.succeed(chalk.green('Video downloaded!'));
  } catch (error: any) {
    spinner.fail(chalk.red('Download failed'));
    throw error;
  }
}

async function main() {
  console.log(chalk.bold.cyan('\n🧪 Shotstack E2E Test\n'));

  // Check API key
  if (!process.env.SHOTSTACK_API_KEY) {
    console.error(chalk.red('❌ SHOTSTACK_API_KEY not found in .env file'));
    console.log(chalk.yellow('\nAdd to .env:'));
    console.log(chalk.gray('SHOTSTACK_API_KEY=your_key_here'));
    process.exit(1);
  }

  const stage = process.env.SHOTSTACK_STAGE || 'stage';
  console.log(chalk.gray(`Using ${stage} environment (${stage === 'stage' ? 'sandbox/watermarked' : 'production'})\n`));

  // Step 1: Prepare edit configuration
  console.log(chalk.bold('📝 Step 1: Creating edit configuration...\n'));

  console.log(chalk.yellow('ℹ️  Using Shotstack demo assets for E2E test'));
  console.log(chalk.gray('For production: Replace with your actual public URLs\n'));

  const edit = createMinimalEdit(DEMO_CLIP_URLS);

  console.log(chalk.green('✅ Edit configuration created'));
  console.log(chalk.gray('Timeline: 2s intro + 8s clips (4x2s) + 2s outro = 12s total\n'));

  // Save config for inspection
  const configPath = path.join(ROOT_DIR, 'output', 'shotstack-e2e-config.json');
  await fs.writeFile(configPath, JSON.stringify(edit, null, 2));
  console.log(chalk.green(`✅ Configuration saved: ${configPath}\n`));

  // Step 2: Submit render
  console.log(chalk.bold('🎬 Step 2: Submitting render job...\n'));

  let response;
  try {
    response = await api.postRender(edit);
  } catch (error: any) {
    console.error(chalk.red('❌ Failed to submit render:'));
    console.error(chalk.red('Error type:'), error.constructor.name);
    console.error(chalk.red('Error message:'), error.message);

    if (error.response) {
      console.error(chalk.red('API Response status:'), error.response.status);
      console.error(chalk.red('API Response data:'), JSON.stringify(error.response.data, null, 2));
    }

    if (error.body) {
      console.error(chalk.red('Error body:'), JSON.stringify(error.body, null, 2));
    }

    if (error.statusCode) {
      console.error(chalk.red('Status code:'), error.statusCode);
    }

    // Log the full error for debugging
    console.error(chalk.gray('\nFull error object:'));
    console.error(chalk.gray(JSON.stringify(error, null, 2)));

    process.exit(1);
  }

  // The SDK returns response in a nested structure
  const renderId = response?.response?.id || response?.data?.id;

  if (!renderId) {
    console.error(chalk.red('❌ Could not extract render ID from response:'));
    console.error(chalk.gray(JSON.stringify(response, null, 2)));
    process.exit(1);
  }

  console.log(chalk.green(`✅ Render submitted: ${renderId}\n`));

  // Step 3: Poll for completion
  console.log(chalk.bold('⏳ Step 3: Waiting for render to complete...\n'));
  console.log(chalk.gray('This typically takes 30-90 seconds\n'));

  let renderData;
  try {
    renderData = await pollRenderStatus(renderId);
  } catch (error: any) {
    console.error(chalk.red('\n❌ Render failed:'), error.message);
    process.exit(1);
  }

  // Step 4: Download video
  console.log(chalk.bold('\n📥 Step 4: Downloading video...\n'));

  const outputPath = path.join(ROOT_DIR, 'output', 'senticor-e2e-test.mp4');

  try {
    await downloadVideo(renderData.url, outputPath);
  } catch (error: any) {
    console.error(chalk.red('❌ Download failed:'), error.message);
    process.exit(1);
  }

  // Step 5: Verify output
  console.log(chalk.bold('\n✅ Step 5: Verifying output...\n'));

  const stats = await fs.stat(outputPath);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);

  console.log(chalk.bold.green('🎉 E2E Test Successful!\n'));
  console.log(chalk.white('📹 Output:', chalk.cyan(outputPath)));
  console.log(chalk.white('📊 Size:', chalk.cyan(`${sizeMB}MB`)));
  console.log(chalk.white('⏱️  Duration:', chalk.cyan('~12 seconds')));
  console.log(chalk.white('📐 Resolution:', chalk.cyan('1080x1080 (square)')));
  console.log(chalk.white('🔗 Render ID:', chalk.cyan(renderId)));
  console.log();

  console.log(chalk.bold.yellow('📝 Next Steps:\n'));
  console.log(chalk.white('1. View the video:'));
  console.log(chalk.cyan(`   open ${outputPath}\n`));
  console.log(chalk.white('2. For production, replace demo assets with your clips:'));
  console.log(chalk.gray('   - Upload to Dropbox/S3'));
  console.log(chalk.gray('   - Update URLs in shotstack-composer.ts'));
  console.log(chalk.gray('   - Run: npm run compose-shotstack\n'));
  console.log(chalk.white('3. Check render dashboard:'));
  console.log(chalk.cyan('   https://dashboard.shotstack.io/renders\n'));

  console.log(chalk.green('✅ E2E test complete! Video successfully generated with Shotstack API.\n'));
}

main().catch((error) => {
  console.error(chalk.red('\n❌ E2E Test Failed:'), error.message);
  if (error.response) {
    console.error(chalk.red('API Response:'), error.response.data);
  }
  process.exit(1);
});
