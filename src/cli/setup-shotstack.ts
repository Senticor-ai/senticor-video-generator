#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query: string): Promise<string> {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function main() {
  console.log(chalk.bold.cyan('\n🎬 Shotstack Setup Wizard\n'));

  console.log(chalk.white('This script will help you configure Shotstack URLs for rendering.\n'));
  console.log(chalk.gray('You need to upload your 4 clips to a public URL first:'));
  console.log(chalk.gray('- Dropbox (recommended): Change ?dl=0 to ?dl=1'));
  console.log(chalk.gray('- Google Drive: Use uc?export=download&id=FILE_ID format'));
  console.log(chalk.gray('- AWS S3/Cloudflare R2: Use public bucket URLs\n'));

  const urls: string[] = [];

  const clipNames = [
    'clip1-user-prompt.mp4',
    'clip2-honeycomb-create.mp4',
    'clip3-tools-in-action.mp4',
    'clip4-graph-viz.mp4',
  ];

  for (const clipName of clipNames) {
    const url = await question(chalk.cyan(`Enter URL for ${clipName}: `));
    urls.push(url.trim());
  }

  console.log(chalk.yellow('\n📝 Updating shotstack-composer.ts...'));

  const composerPath = path.join(ROOT_DIR, 'src/composers/shotstack-composer.ts');
  let content = await fs.readFile(composerPath, 'utf-8');

  // Replace the clipUrls array
  const newUrlsArray = `  const clipUrls = [
    '${urls[0]}',
    '${urls[1]}',
    '${urls[2]}',
    '${urls[3]}',
  ];`;

  content = content.replace(
    /const clipUrls = \[[^\]]+\];/s,
    newUrlsArray
  );

  // Uncomment the render code
  content = content.replace(
    /\/\*\s*\n\s*\/\/ Step 3: Submit render/,
    '// Step 3: Submit render'
  );
  content = content.replace(
    /console\.log\(\);\s*\*\//,
    'console.log();'
  );

  await fs.writeFile(composerPath, content);

  console.log(chalk.green('✅ Configuration updated!\n'));
  console.log(chalk.bold('🚀 Next steps:\n'));
  console.log(chalk.white('1. Test with sandbox (free, watermarked):'));
  console.log(chalk.cyan('   npm run compose-shotstack\n'));
  console.log(chalk.white('2. Or render production quality (no watermark):'));
  console.log(chalk.cyan('   SHOTSTACK_STAGE=v1 npm run compose-shotstack\n'));
  console.log(chalk.gray('Render will take ~60 seconds. Output: output/senticor-shotstack-15s.mp4\n'));

  rl.close();
}

main().catch((error) => {
  console.error(chalk.red('Error:'), error.message);
  rl.close();
  process.exit(1);
});
