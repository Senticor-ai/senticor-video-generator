#!/usr/bin/env node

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

// Use sandbox for testing (free, watermarked) or v1 for production
const apiUrl = process.env.SHOTSTACK_STAGE === 'v1'
  ? 'https://api.shotstack.io/v1'
  : 'https://api.shotstack.io/stage';
defaultClient.basePath = apiUrl;

const api = new Shotstack.EditApi();

interface ShotstackConfig {
  clips: Array<{
    src: string;
    start: number;
    length: number;
    trim?: number;
    text?: string;
  }>;
  titleCards: Array<{
    text: string[];
    start: number;
    length: number;
  }>;
  outputPath: string;
}

async function uploadClipsToShotstack(): Promise<string[]> {
  console.log(chalk.yellow('\n⚠️  Note: Using local file paths for now'));
  console.log(chalk.gray('For production, upload clips to a public URL (S3, CDN, etc.)\n'));

  const clips = [
    path.join(ROOT_DIR, 'assets/recordings/clip1-user-prompt.mp4'),
    path.join(ROOT_DIR, 'assets/recordings/clip2-honeycomb-create.mp4'),
    path.join(ROOT_DIR, 'assets/recordings/clip3-tools-in-action.mp4'),
    path.join(ROOT_DIR, 'assets/recordings/clip4-graph-viz.mp4'),
  ];

  // For now, we'll use file:// URLs (Shotstack requires public URLs in production)
  // You'll need to upload these to S3/CDN for production use
  return clips.map(clip => `file://${clip}`);
}

function createShotstackEdit(clipUrls: string[]): any {
  // Define the complete video edit
  const edit = new Shotstack.Edit();
  const timeline = new Shotstack.Timeline();
  const track = new Shotstack.Track();

  const clips: any[] = [];
  let currentTime = 0;

  // Intro title card
  const introTitle = new Shotstack.TitleAsset();
  introTitle.text = 'Senticor\nSovereign Intelligence Platform';
  introTitle.style = 'minimal';
  introTitle.color = '#ffffff';
  introTitle.size = 'large';
  introTitle.background = '#0a0a0a';

  const introClip = new Shotstack.Clip();
  introClip.asset = introTitle;
  introClip.start = currentTime;
  introClip.length = 2;
  introClip.fit = 'none';
  introClip.transition = new Shotstack.Transition();
  introClip.transition._in = 'fade';
  introClip.transition.out = 'fade';

  clips.push(introClip);
  currentTime += 2;

  // Clip 1: User prompt (3 seconds, trim first 2s)
  const video1 = new Shotstack.VideoAsset();
  video1.src = clipUrls[0];
  video1.trim = 2; // Start 2 seconds in
  video1.volume = 0; // Mute audio

  const clip1 = new Shotstack.Clip();
  clip1.asset = video1;
  clip1.start = currentTime;
  clip1.length = 3;
  clip1.fit = 'crop';
  clip1.scale = 1.0;

  clips.push(clip1);

  // Text overlay for Clip 1
  const text1 = new Shotstack.TitleAsset();
  text1.text = 'Step 1: User describes task';
  text1.style = 'subtitle';
  text1.color = '#fef3c7';
  text1.size = 'small';
  text1.background = 'rgba(10,10,10,0.8)';
  text1.position = 'bottom';

  const textClip1 = new Shotstack.Clip();
  textClip1.asset = text1;
  textClip1.start = currentTime;
  textClip1.length = 3;
  textClip1.fit = 'none';

  clips.push(textClip1);
  currentTime += 3;

  // Clip 2: Honeycomb creation (3 seconds)
  const video2 = new Shotstack.VideoAsset();
  video2.src = clipUrls[1];
  video2.volume = 0;

  const clip2 = new Shotstack.Clip();
  clip2.asset = video2;
  clip2.start = currentTime;
  clip2.length = 3;
  clip2.fit = 'crop';

  clips.push(clip2);

  const text2 = new Shotstack.TitleAsset();
  text2.text = 'AI creates knowledge graph';
  text2.style = 'subtitle';
  text2.color = '#fef3c7';
  text2.size = 'small';
  text2.background = 'rgba(10,10,10,0.8)';
  text2.position = 'bottom';

  const textClip2 = new Shotstack.Clip();
  textClip2.asset = text2;
  textClip2.start = currentTime;
  textClip2.length = 3;
  textClip2.fit = 'none';

  clips.push(textClip2);
  currentTime += 3;

  // Clip 3: MCP tools (3 seconds)
  const video3 = new Shotstack.VideoAsset();
  video3.src = clipUrls[2];
  video3.volume = 0;

  const clip3 = new Shotstack.Clip();
  clip3.asset = video3;
  clip3.start = currentTime;
  clip3.length = 3;
  clip3.fit = 'crop';

  clips.push(clip3);

  const text3 = new Shotstack.TitleAsset();
  text3.text = 'MCP tools fetch data';
  text3.style = 'subtitle';
  text3.color = '#fef3c7';
  text3.size = 'small';
  text3.background = 'rgba(10,10,10,0.8)';
  text3.position = 'bottom';

  const textClip3 = new Shotstack.Clip();
  textClip3.asset = text3;
  textClip3.start = currentTime;
  textClip3.length = 3;
  textClip3.fit = 'none';

  clips.push(textClip3);
  currentTime += 3;

  // Clip 4: Graph visualization (2 seconds)
  const video4 = new Shotstack.VideoAsset();
  video4.src = clipUrls[3];
  video4.volume = 0;

  const clip4 = new Shotstack.Clip();
  clip4.asset = video4;
  clip4.start = currentTime;
  clip4.length = 2;
  clip4.fit = 'crop';

  clips.push(clip4);

  const text4 = new Shotstack.TitleAsset();
  text4.text = 'Complete knowledge graph';
  text4.style = 'subtitle';
  text4.color = '#fef3c7';
  text4.size = 'small';
  text4.background = 'rgba(10,10,10,0.8)';
  text4.position = 'bottom';

  const textClip4 = new Shotstack.Clip();
  textClip4.asset = text4;
  textClip4.start = currentTime;
  textClip4.length = 2;
  textClip4.fit = 'none';

  clips.push(textClip4);
  currentTime += 2;

  // Outro title card
  const outroTitle = new Shotstack.TitleAsset();
  outroTitle.text = 'AI that shows its work\nsenticor.runs.onstackit.cloud';
  outroTitle.style = 'minimal';
  outroTitle.color = '#ffffff';
  outroTitle.size = 'medium';
  outroTitle.background = '#0a0a0a';

  const outroClip = new Shotstack.Clip();
  outroClip.asset = outroTitle;
  outroClip.start = currentTime;
  outroClip.length = 2;
  outroClip.fit = 'none';
  outroClip.transition = new Shotstack.Transition();
  outroClip.transition._in = 'fade';
  outroClip.transition.out = 'fade';

  clips.push(outroClip);

  // Add all clips to track
  track.clips = clips;
  timeline.tracks = [track];
  timeline.background = '#0a0a0a';

  edit.timeline = timeline;

  // Output settings
  const output = new Shotstack.Output();
  output.format = 'mp4';
  output.resolution = 'sd'; // Will be 1080x1080 with aspect ratio
  output.aspectRatio = '1:1'; // Square for LinkedIn
  output.size = new Shotstack.Size();
  output.size.width = 1080;
  output.size.height = 1080;

  edit.output = output;

  return edit;
}

async function pollRenderStatus(renderId: string): Promise<any> {
  const spinner = ora('Rendering video...').start();

  let attempts = 0;
  const maxAttempts = 60; // 5 minutes max (5s intervals)

  while (attempts < maxAttempts) {
    try {
      const response = await api.getRender(renderId);
      const status = response.data.status;
      const progress = response.data.progress || 0;

      spinner.text = `Rendering video... ${Math.round(progress * 100)}% (${status})`;

      if (status === 'done') {
        spinner.succeed(chalk.green('Rendering complete!'));
        return response.data;
      }

      if (status === 'failed') {
        spinner.fail(chalk.red('Rendering failed'));
        throw new Error(`Render failed: ${response.data.error}`);
      }

      // Wait 5 seconds before checking again
      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;

    } catch (error: any) {
      spinner.fail(chalk.red('Error checking render status'));
      throw error;
    }
  }

  spinner.fail(chalk.red('Render timed out'));
  throw new Error('Render timed out after 5 minutes');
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
  console.log(chalk.bold.cyan('\n🎬 Shotstack AI Video Composer\n'));

  // Check API key
  if (!process.env.SHOTSTACK_API_KEY) {
    console.error(chalk.red('❌ SHOTSTACK_API_KEY not found in .env file'));
    process.exit(1);
  }

  const stage = process.env.SHOTSTACK_STAGE || 'stage';
  console.log(chalk.gray(`Using ${stage} environment (${stage === 'stage' ? 'sandbox/watermarked' : 'production'})\n`));

  // Step 1: Prepare clip URLs
  console.log(chalk.bold('📹 Step 1: Preparing clips...\n'));

  console.log(chalk.yellow('⚠️  Note: Shotstack requires public URLs'));
  console.log(chalk.yellow('For testing, we\'ll use a workaround'));
  console.log(chalk.gray('For production: Upload clips to S3/CDN and update URLs\n'));

  // Since Shotstack needs public URLs, let's create a simple approach
  console.log(chalk.red('❌ Cannot use local file:// URLs with Shotstack'));
  console.log(chalk.yellow('\n💡 Quick Solution:'));
  console.log(chalk.white('1. Upload your clips to a public URL (S3, Dropbox, Google Drive)'));
  console.log(chalk.white('2. Or use a temporary service like https://file.io or https://tmpfiles.org'));
  console.log(chalk.white('3. Update the URLs in the composer and re-run\n'));

  console.log(chalk.cyan('📖 For now, I\'ll show you the Shotstack configuration:\n'));

  const clipUrls = [
    'https://example.com/clip1-user-prompt.mp4',  // Replace with actual URLs
    'https://example.com/clip2-honeycomb-create.mp4',
    'https://example.com/clip3-tools-in-action.mp4',
    'https://example.com/clip4-graph-viz.mp4',
  ];

  // Step 2: Create edit configuration
  const edit = createShotstackEdit(clipUrls);

  console.log(chalk.green('✅ Edit configuration created'));
  console.log(chalk.gray('Timeline: 2s intro + 3s clip1 + 3s clip2 + 3s clip3 + 2s clip4 + 2s outro = 15s total\n'));

  // For demo purposes, save the configuration
  const configPath = path.join(ROOT_DIR, 'output', 'shotstack-config.json');
  await fs.writeFile(configPath, JSON.stringify(edit, null, 2));
  console.log(chalk.green(`✅ Configuration saved: ${configPath}\n`));

  console.log(chalk.bold.yellow('🚀 Next Steps:\n'));
  console.log(chalk.white('1. Upload your 4 clips to a public URL (S3, CDN, etc.)'));
  console.log(chalk.white('2. Update the URLs in src/composers/shotstack-composer.ts'));
  console.log(chalk.white('3. Run: npm run compose-shotstack --production'));
  console.log(chalk.white('4. Wait ~60 seconds for render'));
  console.log(chalk.white('5. Download your polished video!\n'));

  // Uncomment this when you have public URLs:
  /*
  // Step 3: Submit render
  console.log(chalk.bold('🎬 Step 2: Submitting render...\n'));
  const response = await api.postRender(edit);
  const renderId = response.data.id;

  console.log(chalk.green(`✅ Render submitted: ${renderId}\n`));

  // Step 4: Poll for completion
  console.log(chalk.bold('⏳ Step 3: Waiting for render...\n'));
  const renderData = await pollRenderStatus(renderId);

  // Step 5: Download
  console.log(chalk.bold('\n📥 Step 4: Downloading video...\n'));
  const outputPath = path.join(ROOT_DIR, 'output', 'senticor-shotstack-15s.mp4');
  await downloadVideo(renderData.url, outputPath);

  // Done!
  const stats = await fs.stat(outputPath);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);

  console.log(chalk.bold.green('\n✅ Video composed successfully!\n'));
  console.log(chalk.white('📹 Output:', chalk.cyan(outputPath)));
  console.log(chalk.white('📊 Size:', chalk.cyan(`${sizeMB}MB`)));
  console.log(chalk.white('⏱️  Duration:', chalk.cyan('15 seconds')));
  console.log(chalk.white('📐 Resolution:', chalk.cyan('1080x1080 (LinkedIn optimized)')));
  console.log();
  */
}

main().catch((error) => {
  console.error(chalk.red('\n❌ Error:'), error.message);
  if (error.response) {
    console.error(chalk.red('API Response:'), error.response.data);
  }
  process.exit(1);
});
