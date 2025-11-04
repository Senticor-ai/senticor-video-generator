#!/usr/bin/env node

/**
 * Utility to upload clips to temporary public URLs for Shotstack
 * Uses file.io (anonymous, temporary file hosting)
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import ora from 'ora';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

async function uploadToFileIO(filePath: string): Promise<string> {
  const formData = new FormData();
  const fileBuffer = await fs.readFile(filePath);
  const blob = new Blob([fileBuffer]);
  formData.append('file', blob, path.basename(filePath));

  const response = await fetch('https://file.io', {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(`Upload failed: ${data.message}`);
  }

  return data.link;
}

async function main() {
  console.log(chalk.bold.cyan('\n📤 Temporary File Upload Utility\n'));
  console.log(chalk.yellow('Uploading clips to file.io (temporary, expires after 1 download)\n'));

  const clips = [
    'assets/recordings/clip1-user-prompt.mp4',
    'assets/recordings/clip2-honeycomb-create.mp4',
    'assets/recordings/clip3-tools-in-action.mp4',
    'assets/recordings/clip4-graph-viz.mp4',
  ];

  const urls: string[] = [];

  for (const clip of clips) {
    const filePath = path.join(ROOT_DIR, clip);
    const spinner = ora(`Uploading ${path.basename(clip)}...`).start();

    try {
      const url = await uploadToFileIO(filePath);
      urls.push(url);
      spinner.succeed(chalk.green(`Uploaded: ${url}`));
    } catch (error: any) {
      spinner.fail(chalk.red(`Failed: ${error.message}`));
      throw error;
    }
  }

  console.log(chalk.bold.green('\n✅ All clips uploaded!\n'));
  console.log(chalk.yellow('⚠️  Note: These URLs expire after first download or 14 days\n'));

  console.log(chalk.bold('📋 Copy these URLs into shotstack-composer.ts:\n'));
  urls.forEach((url, i) => {
    console.log(chalk.cyan(`'${url}',  // clip${i + 1}`));
  });

  console.log();
}

main().catch(console.error);
