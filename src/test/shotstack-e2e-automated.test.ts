#!/usr/bin/env node

/**
 * Shotstack E2E Test - Fully Automated
 *
 * This test runs completely automated:
 * 1. Starts local HTTP server to serve test clips
 * 2. Exposes server via ngrok for public access
 * 3. Submits render to Shotstack with public URLs
 * 4. Polls for completion
 * 5. Downloads final video
 * 6. Cleans up server and tunnel
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import ngrok from '@ngrok/ngrok';
import Shotstack from 'shotstack-sdk';
import chalk from 'chalk';
import ora from 'ora';
import 'dotenv/config';
import { Server } from 'http';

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

const CLIP_PATHS = [
  'assets/recordings/clip1-user-prompt.mp4',
  'assets/recordings/clip2-honeycomb-create.mp4',
  'assets/recordings/clip3-tools-in-action.mp4',
  'assets/recordings/clip4-graph-viz.mp4',
];

async function startFileServer(): Promise<{ server: Server; port: number }> {
  const app = express();
  const port = 8765;

  // Serve assets directory
  app.use('/assets', express.static(path.join(ROOT_DIR, 'assets')));

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  const server = app.listen(port);

  return { server, port };
}

async function exposeViaNgrok(port: number): Promise<any> {
  const spinner = ora('Creating public tunnel...').start();

  try {
    // Use official @ngrok/ngrok API
    const listener = await ngrok.forward({
      addr: port,
      authtoken: process.env.NGROK_AUTH_TOKEN
    });

    const url = listener.url();
    spinner.succeed(chalk.green('Public URL created: ' + url));
    return listener;
  } catch (error: any) {
    spinner.fail(chalk.red('Failed to create tunnel'));
    console.error(chalk.yellow('\nNote: ngrok requires an auth token.'));
    console.error(chalk.yellow('Sign up at https://ngrok.com and add NGROK_AUTH_TOKEN to .env\n'));
    console.error(chalk.gray('Current NGROK_AUTH_TOKEN set:', process.env.NGROK_AUTH_TOKEN ? 'Yes' : 'No'));
    throw error;
  }
}

function createVideoEdit(baseUrl: string): any {
  const edit = new Shotstack.Edit();
  const timeline = new Shotstack.Timeline();
  const track = new Shotstack.Track();

  const clips: any[] = [];
  let currentTime = 0;

  // Intro title card (2s)
  const introTitle = new Shotstack.TitleAsset();
  introTitle.text = 'Senticor Demo\nE2E Test';
  introTitle.style = 'minimal';
  introTitle.color = '#ffffff';
  introTitle.size = 'large';
  introTitle.background = '#0a0a0a';

  const introClip = new Shotstack.Clip();
  introClip.asset = introTitle;
  introClip.start = currentTime;
  introClip.length = 2;
  introClip.fit = 'none';

  clips.push(introClip);
  currentTime += 2;

  // 4 video clips (3s each)
  const textOverlays = [
    'Step 1: User Prompt',
    'Step 2: AI Graph',
    'Step 3: Tools',
    'Step 4: Complete'
  ];

  for (let i = 0; i < CLIP_PATHS.length; i++) {
    // Video clip
    const videoUrl = `${baseUrl}/${CLIP_PATHS[i]}`;
    const videoAsset = new Shotstack.VideoAsset();
    videoAsset.src = videoUrl;
    videoAsset.volume = 0;

    const videoClip = new Shotstack.Clip();
    videoClip.asset = videoAsset;
    videoClip.start = currentTime;
    videoClip.length = 3;
    videoClip.fit = 'crop';

    clips.push(videoClip);

    // Text overlay
    const textAsset = new Shotstack.TitleAsset();
    textAsset.text = textOverlays[i];
    textAsset.style = 'subtitle';
    textAsset.color = '#fef3c7';
    textAsset.size = 'small';
    textAsset.position = 'bottom';

    const textClip = new Shotstack.Clip();
    textClip.asset = textAsset;
    textClip.start = currentTime;
    textClip.length = 3;
    textClip.fit = 'none';

    clips.push(textClip);
    currentTime += 3;
  }

  // Outro title card (2s)
  const outroTitle = new Shotstack.TitleAsset();
  outroTitle.text = 'E2E Test Complete\nSovereign Intelligence';
  outroTitle.style = 'minimal';
    outroTitle.color = '#fef3c7';
  outroTitle.size = 'medium';
  outroTitle.background = '#0a0a0a';

  const outroClip = new Shotstack.Clip();
  outroClip.asset = outroTitle;
  outroClip.start = currentTime;
  outroClip.length = 2;
  outroClip.fit = 'none';

  clips.push(outroClip);

  // Assemble
  track.clips = clips;
  timeline.tracks = [track];
  timeline.background = '#0a0a0a';
  edit.timeline = timeline;

  // Output
  const output = new Shotstack.Output();
  output.format = 'mp4';
  output.aspectRatio = '1:1';
  output.size = new Shotstack.Size();
  output.size.width = 1080;
  output.size.height = 1080;
  edit.output = output;

  return edit;
}

async function pollRenderStatus(renderId: string): Promise<any> {
  const spinner = ora('Rendering video...').start();

  let attempts = 0;
  const maxAttempts = 120; // 120 * 5s = 10 minutes

  const apiKey = process.env.SHOTSTACK_API_KEY;
  const apiUrl = process.env.SHOTSTACK_STAGE === 'v1'
    ? 'https://api.shotstack.io/v1'
    : 'https://api.shotstack.io/stage';

  while (attempts < maxAttempts) {
    try {
      // Use direct HTTP call instead of SDK to avoid parsing issues
      const response = await fetch(`${apiUrl}/render/${renderId}`, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey!,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const json = await response.json();
      const data = json.response;
      const status = data?.status;
      const progress = data?.progress || 0;

      if (!status) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        attempts++;
        continue;
      }

      spinner.text = 'Rendering video... ' + Math.round(progress * 100) + '% (' + status + ')';

      if (status === 'done') {
        spinner.succeed(chalk.green('Rendering complete!'));
        return data;
      }

      if (status === 'failed') {
        spinner.fail(chalk.red('Rendering failed'));
        throw new Error('Render failed: ' + (data.error || 'Unknown error'));
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;

    } catch (error: any) {
      spinner.fail(chalk.red('Error checking render status'));
      throw error;
    }
  }

  spinner.fail(chalk.red('Render timed out'));
  throw new Error('Render timed out');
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

async function cleanup(server: Server, ngrokListener: any) {
  console.log(chalk.gray('\n🧹 Cleaning up...'));

  // Close server
  server.close();

  // Close ngrok listener
  if (ngrokListener) {
    await ngrokListener.close();
  }

  console.log(chalk.green('✅ Cleanup complete\n'));
}

async function main() {
  console.log(chalk.bold.cyan('\n🎬 Shotstack E2E Test - Fully Automated\n'));

  // Check API key
  if (!process.env.SHOTSTACK_API_KEY) {
    console.error(chalk.red('❌ SHOTSTACK_API_KEY not found in .env file'));
    process.exit(1);
  }

  const stage = process.env.SHOTSTACK_STAGE || 'stage';
  console.log(chalk.gray('Using ' + stage + ' environment (' + (stage === 'stage' ? 'sandbox/watermarked' : 'production') + ')\n'));

  let server: Server;
  let ngrokListener: any;

  try {
    // Step 1: Start local file server
    console.log(chalk.bold('🌐 Step 1: Starting local file server...\n'));
    const serverInfo = await startFileServer();
    server = serverInfo.server;
    console.log(chalk.green('✅ Server started on port ' + serverInfo.port + '\n'));

    // Step 2: Expose via ngrok
    console.log(chalk.bold('🔗 Step 2: Creating public tunnel...\n'));
    ngrokListener = await exposeViaNgrok(serverInfo.port);
    const ngrokUrl = ngrokListener.url();
    console.log(chalk.green('✅ Files accessible at: ' + ngrokUrl + '\n'));

    // Step 3: Create edit
    console.log(chalk.bold('📝 Step 3: Creating video edit...\n'));
    const edit = createVideoEdit(ngrokUrl);
    console.log(chalk.green('✅ Edit configuration created'));
    console.log(chalk.gray('Timeline: 2s intro + 12s clips + 2s outro = 16s total\n'));

    // Save config
    const configPath = path.join(ROOT_DIR, 'output', 'shotstack-automated-config.json');
    await fs.writeFile(configPath, JSON.stringify(edit, null, 2));
    console.log(chalk.green('✅ Configuration saved: ' + configPath + '\n'));

    // Step 4: Submit render
    console.log(chalk.bold('🎬 Step 4: Submitting render job...\n'));

    let response;
    try {
      response = await api.postRender(edit);
    } catch (error: any) {
      console.error(chalk.red('❌ Failed to submit render:'));
      if (error.body) {
        console.error(chalk.red(JSON.stringify(error.body, null, 2)));
      }
      throw error;
    }

    const renderId = response?.response?.id || response?.data?.id;

    if (!renderId) {
      throw new Error('Could not extract render ID from response');
    }

    console.log(chalk.green('✅ Render submitted: ' + renderId + '\n'));

    // Step 5: Poll for completion
    console.log(chalk.bold('⏳ Step 5: Waiting for render to complete...\n'));
    console.log(chalk.gray('This typically takes 30-90 seconds. The tunnel will stay open.\n'));

    const renderData = await pollRenderStatus(renderId);

    // Step 6: Download video
    console.log(chalk.bold('\n📥 Step 6: Downloading video...\n'));

    const outputPath = path.join(ROOT_DIR, 'output', 'senticor-e2e-automated.mp4');
    await downloadVideo(renderData.url, outputPath);

    // Step 7: Verify
    const stats = await fs.stat(outputPath);
    const sizeMB = (stats.size / 1024 / 1024).toFixed(2);

    console.log(chalk.bold.green('\n🎉 E2E Test Successful!\n'));
    console.log(chalk.white('📹 Output:', chalk.cyan(outputPath)));
    console.log(chalk.white('📊 Size:', chalk.cyan(sizeMB + 'MB')));
    console.log(chalk.white('⏱️  Duration:', chalk.cyan('~16 seconds')));
    console.log(chalk.white('📐 Resolution:', chalk.cyan('1080x1080')));
    console.log(chalk.white('🔗 Render ID:', chalk.cyan(renderId)));
    console.log();

    console.log(chalk.bold.yellow('🎬 View your video:\n'));
    console.log(chalk.cyan('   open ' + outputPath + '\n'));

    // Cleanup
    await cleanup(server!, ngrokListener!);

    console.log(chalk.bold.green('✅ Complete automated E2E test with real Senticor fixtures!\n'));

  } catch (error: any) {
    console.error(chalk.red('\n❌ E2E Test Failed:'), error.message);

    // Cleanup on error
    if (server!) {
      try {
        await cleanup(server, ngrokListener!);
      } catch (cleanupError) {
        console.error(chalk.red('Cleanup error:'), cleanupError);
      }
    }

    process.exit(1);
  }
}

main().catch((error) => {
  console.error(chalk.red('\n❌ Fatal Error:'), error.message);
  process.exit(1);
});
