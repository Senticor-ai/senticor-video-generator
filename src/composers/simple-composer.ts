#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';
import chalk from 'chalk';
import ora from 'ora';

const execAsync = promisify(exec);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

interface CompositionPlan {
  clips: string[];
  durations: number[];
  outputPath: string;
  width: number;
  height: number;
}

async function createCompositionPlan(): Promise<CompositionPlan> {
  const recordingsDir = path.join(ROOT_DIR, 'assets', 'recordings');

  return {
    clips: [
      path.join(recordingsDir, 'clip1-user-prompt.mp4'),
      path.join(recordingsDir, 'clip2-honeycomb-create.mp4'),
      path.join(recordingsDir, 'clip3-tools-in-action.mp4'),
      path.join(recordingsDir, 'clip4-graph-viz.mp4'),
    ],
    durations: [3, 3, 3, 2], // seconds
    outputPath: path.join(ROOT_DIR, 'output', 'senticor-demo-15s.mp4'),
    width: 1080,
    height: 1080,
  };
}

async function trimClip(
  inputPath: string,
  duration: number,
  outputPath: string
): Promise<void> {
  const cmd = `ffmpeg -i "${inputPath}" -t ${duration} -c:v libx264 -c:a aac -y "${outputPath}"`;
  await execAsync(cmd);
}

async function cropToSquare(inputPath: string, outputPath: string): Promise<void> {
  // Scale to 1080x1080 and pad if needed (handles any input size)
  const cmd = `ffmpeg -i "${inputPath}" -vf "scale=1080:1080:force_original_aspect_ratio=decrease,pad=1080:1080:(ow-iw)/2:(oh-ih)/2:black" -c:a aac -y "${outputPath}"`;
  await execAsync(cmd);
}

async function concatenateClips(clipPaths: string[], outputPath: string): Promise<void> {
  // Create concat file list
  const listPath = path.join(ROOT_DIR, 'output', 'concat_list.txt');
  const listContent = clipPaths.map(p => `file '${p}'`).join('\n');
  await fs.writeFile(listPath, listContent);

  // Concatenate
  const cmd = `ffmpeg -f concat -safe 0 -i "${listPath}" -c copy -y "${outputPath}"`;
  await execAsync(cmd);

  // Clean up
  await fs.unlink(listPath);
}

async function addBrandOverlay(inputPath: string, outputPath: string): Promise<void> {
  // Add dark overlay with brand colors (simple version - just add fade)
  const cmd = `ffmpeg -i "${inputPath}" -vf "fade=t=in:st=0:d=0.5,fade=t=out:st=14.5:d=0.5" -c:a copy -y "${outputPath}"`;
  await execAsync(cmd);
}

async function main() {
  console.log(chalk.bold.cyan('\n🎬 Senticor Simple Video Composer\n'));

  // Create output directory
  const outputDir = path.join(ROOT_DIR, 'output');
  await fs.mkdir(outputDir, { recursive: true });

  const plan = await createCompositionPlan();

  // Step 1: Trim clips to exact duration
  console.log(chalk.bold('\n📹 Step 1: Processing clips...\n'));

  const processedClips: string[] = [];

  for (let i = 0; i < plan.clips.length; i++) {
    const clipPath = plan.clips[i];
    const duration = plan.durations[i];
    const clipName = path.basename(clipPath);

    const spinner = ora(`Processing ${clipName} (${duration}s)`).start();

    try {
      // Trim
      const trimmedPath = path.join(outputDir, `trimmed_${i}_${clipName}`);
      await trimClip(clipPath, duration, trimmedPath);

      // Crop to square
      const croppedPath = path.join(outputDir, `cropped_${i}_${clipName}`);
      await cropToSquare(trimmedPath, croppedPath);

      processedClips.push(croppedPath);

      spinner.succeed(chalk.green(`Processed ${clipName}`));

      // Clean up intermediate file
      await fs.unlink(trimmedPath);
    } catch (error) {
      spinner.fail(chalk.red(`Failed to process ${clipName}`));
      throw error;
    }
  }

  // Step 2: Concatenate
  console.log(chalk.bold('\n🔗 Step 2: Concatenating clips...\n'));
  const concatSpinner = ora('Joining clips together').start();

  const concatenatedPath = path.join(outputDir, 'concatenated.mp4');
  await concatenateClips(processedClips, concatenatedPath);

  concatSpinner.succeed(chalk.green('Clips concatenated'));

  // Step 3: Add branding (fade in/out)
  console.log(chalk.bold('\n🎨 Step 3: Adding brand styling...\n'));
  const brandSpinner = ora('Applying fade effects').start();

  await addBrandOverlay(concatenatedPath, plan.outputPath);

  brandSpinner.succeed(chalk.green('Brand styling applied'));

  // Clean up intermediate files
  console.log(chalk.bold('\n🧹 Cleaning up...'));
  for (const clip of processedClips) {
    await fs.unlink(clip);
  }
  await fs.unlink(concatenatedPath);

  // Get output file info
  const stats = await fs.stat(plan.outputPath);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);

  console.log(chalk.bold.green('\n✅ Video composed successfully!\n'));
  console.log(chalk.white('📹 Output:', chalk.cyan(plan.outputPath)));
  console.log(chalk.white('📊 Size:', chalk.cyan(`${sizeMB}MB`)));
  console.log(chalk.white('⏱️  Duration:', chalk.cyan('~11 seconds')));
  console.log(chalk.white('📐 Resolution:', chalk.cyan('1080x1080 (LinkedIn optimized)')));
  console.log();

  console.log(chalk.yellow('💡 Next steps:'));
  console.log(chalk.gray('   - Review: open output/senticor-demo-15s.mp4'));
  console.log(chalk.gray('   - Add title cards (manual for now)'));
  console.log(chalk.gray('   - Add subtitles (Phase 3)'));
  console.log(chalk.gray('   - Publish to LinkedIn\n'));
}

main().catch((error) => {
  console.error(chalk.red('\n❌ Error:'), error.message);
  process.exit(1);
});
