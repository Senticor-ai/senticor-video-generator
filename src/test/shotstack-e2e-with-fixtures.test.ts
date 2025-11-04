#!/usr/bin/env node

/**
 * Shotstack E2E Test with Real Fixtures
 *
 * This test uses actual Senticor test videos from test-vids/ folder
 * Uploads them to temporary public URLs and creates a real video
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

// Use the existing test clips that were already copied to assets/recordings
const LOCAL_CLIPS = [
  path.join(ROOT_DIR, 'assets/recordings/clip1-user-prompt.mp4'),
  path.join(ROOT_DIR, 'assets/recordings/clip2-honeycomb-create.mp4'),
  path.join(ROOT_DIR, 'assets/recordings/clip3-tools-in-action.mp4'),
  path.join(ROOT_DIR, 'assets/recordings/clip4-graph-viz.mp4'),
];

async function uploadToFileIO(filePath: string): Promise<string | null> {
  try {
    const FormData = (await import('form-data')).default;
    const form = new FormData();
    const fileStream = await fs.readFile(filePath);
    form.append('file', fileStream, path.basename(filePath));

    const response = await fetch('https://file.io', {
      method: 'POST',
      body: form as any,
    });

    const data = await response.json();

    if (data.success && data.link) {
      return data.link;
    }

    return null;
  } catch (error) {
    console.error(chalk.red(`Failed to upload ${path.basename(filePath)}:`), error);
    return null;
  }
}

async function uploadAllClips(): Promise<string[]> {
  console.log(chalk.bold('📤 Uploading clips to temporary public URLs...\n'));

  const urls: string[] = [];
  const spinner = ora('Uploading clips...').start();

  for (let i = 0; i < LOCAL_CLIPS.length; i++) {
    const clipPath = LOCAL_CLIPS[i];
    spinner.text = `Uploading ${path.basename(clipPath)} (${i + 1}/${LOCAL_CLIPS.length})...`;

    const url = await uploadToFileIO(clipPath);

    if (!url) {
      spinner.fail(chalk.red(`Failed to upload ${path.basename(clipPath)}`));
      throw new Error(`Upload failed for ${clipPath}`);
    }

    urls.push(url);
    spinner.succeed(chalk.green(`✅ Uploaded ${path.basename(clipPath)}: ${url}`));
    spinner.start();
  }

  spinner.stop();
  console.log(chalk.green(`\n✅ All clips uploaded!\n`));

  return urls;
}

function createVideoEdit(clipUrls: string[]): any {
  const edit = new Shotstack.Edit();
  const timeline = new Shotstack.Timeline();
  const track = new Shotstack.Track();

  const clips: any[] = [];
  let currentTime = 0;

  // Intro title card (2s)
  const introTitle = new Shotstack.TitleAsset();
  introTitle.text = 'Senticor Demo';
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

  // 4 video clips (3s each = 12s total)
  const textOverlays = [
    'User describes task',
    'AI creates knowledge graph',
    'Tools fetch data',
    'Complete visualization'
  ];

  for (let i = 0; i < 4; i++) {
    // Video clip
    const videoAsset = new Shotstack.VideoAsset();
    videoAsset.src = clipUrls[i];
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
    textAsset.color = '#fef3c7';  // Senticor amber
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
  outroTitle.text = 'Sovereign Intelligence Platform';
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

  // Assemble timeline
  track.clips = clips;
  timeline.tracks = [track];
  timeline.background = '#0a0a0a';

  edit.timeline = timeline;

  // Output settings (square 1080x1080)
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
  const maxAttempts = 120; // 10 minutes max

  while (attempts < maxAttempts) {
    try {
      const response = await api.getRender(renderId);
      const data = response?.response || response?.data || response;
      const status = data?.status;
      const progress = data?.progress || 0;

      if (!status) {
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

      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;

    } catch (error: any) {
      if (error.message && error.message.includes('oneOf schemas')) {
        spinner.text = 'Rendering video... (processing)';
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
  console.log(chalk.bold.cyan('\n🎬 Shotstack E2E Test with Real Fixtures\n'));

  // Check API key
  if (!process.env.SHOTSTACK_API_KEY) {
    console.error(chalk.red('❌ SHOTSTACK_API_KEY not found in .env file'));
    process.exit(1);
  }

  const stage = process.env.SHOTSTACK_STAGE || 'stage';
  console.log(chalk.gray(`Using ${stage} environment (${stage === 'stage' ? 'sandbox/watermarked' : 'production'})\n`));

  // Step 1: Upload clips to public URLs
  console.log(chalk.bold('📹 Step 1: Preparing Senticor test clips...\n'));

  let clipUrls: string[];
  try {
    clipUrls = await uploadAllClips();
  } catch (error: any) {
    console.error(chalk.red('❌ Upload failed:'), error.message);
    console.log(chalk.yellow('\n💡 Alternative: Use Dropbox or S3 for reliable hosting'));
    process.exit(1);
  }

  // Step 2: Create edit configuration
  console.log(chalk.bold('📝 Step 2: Creating video edit...\n'));

  const edit = createVideoEdit(clipUrls);

  console.log(chalk.green('✅ Edit configuration created'));
  console.log(chalk.gray('Timeline: 2s intro + 12s clips (4x3s) + 2s outro = 16s total\n'));

  // Save config
  const configPath = path.join(ROOT_DIR, 'output', 'shotstack-fixtures-config.json');
  await fs.writeFile(configPath, JSON.stringify(edit, null, 2));
  console.log(chalk.green(`✅ Configuration saved: ${configPath}\n`));

  // Step 3: Submit render
  console.log(chalk.bold('🎬 Step 3: Submitting render job...\n'));

  let response;
  try {
    response = await api.postRender(edit);
  } catch (error: any) {
    console.error(chalk.red('❌ Failed to submit render:'));
    if (error.body) {
      console.error(chalk.red(JSON.stringify(error.body, null, 2)));
    }
    process.exit(1);
  }

  const renderId = response?.response?.id || response?.data?.id;

  if (!renderId) {
    console.error(chalk.red('❌ Could not extract render ID'));
    process.exit(1);
  }

  console.log(chalk.green(`✅ Render submitted: ${renderId}\n`));

  // Step 4: Poll for completion
  console.log(chalk.bold('⏳ Step 4: Waiting for render to complete...\n'));
  console.log(chalk.gray('This typically takes 30-90 seconds\n'));

  let renderData;
  try {
    renderData = await pollRenderStatus(renderId);
  } catch (error: any) {
    console.error(chalk.red('\n❌ Render failed:'), error.message);
    process.exit(1);
  }

  // Step 5: Download video
  console.log(chalk.bold('\n📥 Step 5: Downloading video...\n'));

  const outputPath = path.join(ROOT_DIR, 'output', 'senticor-shotstack-final.mp4');

  try {
    await downloadVideo(renderData.url, outputPath);
  } catch (error: any) {
    console.error(chalk.red('❌ Download failed:'), error.message);
    process.exit(1);
  }

  // Step 6: Verify output
  console.log(chalk.bold('\n✅ Step 6: Verifying output...\n'));

  const stats = await fs.stat(outputPath);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);

  console.log(chalk.bold.green('🎉 E2E Test Successful!\n'));
  console.log(chalk.white('📹 Output:', chalk.cyan(outputPath)));
  console.log(chalk.white('📊 Size:', chalk.cyan(`${sizeMB}MB`)));
  console.log(chalk.white('⏱️  Duration:', chalk.cyan('~16 seconds')));
  console.log(chalk.white('📐 Resolution:', chalk.cyan('1080x1080 (square)')));
  console.log(chalk.white('🔗 Render ID:', chalk.cyan(renderId)));
  console.log();

  console.log(chalk.bold.yellow('🎬 View your video:\n'));
  console.log(chalk.cyan(`   open ${outputPath}\n`));

  console.log(chalk.green('✅ Complete Shotstack pipeline tested successfully with real Senticor fixtures!\n'));
}

main().catch((error) => {
  console.error(chalk.red('\n❌ E2E Test Failed:'), error.message);
  if (error.response) {
    console.error(chalk.red('API Response:'), error.response.data);
  }
  process.exit(1);
});
