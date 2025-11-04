#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import type { RecordingClip } from '../types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

async function loadRecordingGuide(demoName: string) {
  try {
    const guidePath = path.join(ROOT_DIR, 'config', 'recording-guide.json');
    const content = await fs.readFile(guidePath, 'utf-8');
    const guide = JSON.parse(content);
    return guide.recordingGuide[demoName];
  } catch (error) {
    console.error(chalk.red('Failed to load recording guide:'), error);
    return null;
  }
}

function printRecordingPlan(guide: any, demoName: string): void {
  console.log('\n' + chalk.bold.cyan('═'.repeat(70)));
  console.log(chalk.bold.cyan(`  Recording Plan: ${demoName}`));
  console.log(chalk.bold.cyan('═'.repeat(70)) + '\n');

  // Setup checklist
  if (guide.setupChecklist) {
    console.log(chalk.bold('🔧 Setup Checklist:\n'));
    guide.setupChecklist.forEach((item: string) => {
      console.log(chalk.gray(`  ${item}`));
    });
    console.log();
  }

  // Clips to record
  console.log(chalk.bold('📹 Clips to Record:\n'));

  guide.clips.forEach((clip: RecordingClip, index: number) => {
    console.log(chalk.bold.yellow(`${index + 1}. ${clip.filename}`));
    console.log(chalk.gray(`   Duration: ${clip.duration}`));
    console.log(chalk.white(`   ${clip.description}\n`));

    console.log(chalk.bold('   Key Moments:'));
    clip.keyMoments.forEach((moment: string) => {
      console.log(chalk.gray(`     • ${moment}`));
    });

    console.log(chalk.bold('\n   Technical Specs:'));
    console.log(chalk.gray(`     Resolution: ${clip.technicalSpecs.resolution}`));
    console.log(chalk.gray(`     FPS: ${clip.technicalSpecs.fps}`));
    console.log(chalk.gray(`     Format: ${clip.technicalSpecs.format}`));
    if (clip.technicalSpecs.theme) {
      console.log(chalk.gray(`     Theme: ${clip.technicalSpecs.theme}`));
    }
    if (clip.technicalSpecs.zoom) {
      console.log(chalk.gray(`     Zoom: ${clip.technicalSpecs.zoom}`));
    }
    if (clip.technicalSpecs.source) {
      console.log(chalk.gray(`     Source: ${clip.technicalSpecs.source}`));
    }

    if (clip.tips && clip.tips.length > 0) {
      console.log(chalk.bold('\n   💡 Tips:'));
      clip.tips.forEach((tip: string) => {
        console.log(chalk.cyan(`     • ${tip}`));
      });
    }

    console.log(chalk.bold('\n   📂 Save to:'));
    console.log(chalk.green(`     assets/recordings/${clip.filename}\n`));
    console.log(chalk.gray('   ' + '─'.repeat(65) + '\n'));
  });

  // Post-recording steps
  if (guide.postRecordingSteps) {
    console.log(chalk.bold('✅ After Recording:\n'));
    guide.postRecordingSteps.forEach((step: string) => {
      console.log(chalk.gray(`  ${step}`));
    });
    console.log();
  }

  // Summary
  console.log(chalk.bold.green('📊 Summary:'));
  console.log(`  Total clips to record: ${guide.clips.length}`);
  console.log(`  Estimated time: ${guide.clips.length * 3}-${guide.clips.length * 5} minutes`);
  console.log();

  console.log(chalk.bold.cyan('🎬 Ready to Start Recording!\n'));
}

async function generateMarkdownGuide(guide: any, demoName: string): Promise<string> {
  let markdown = `# Recording Guide: ${demoName}\n\n`;

  markdown += `## Setup Checklist\n\n`;
  if (guide.setupChecklist) {
    guide.setupChecklist.forEach((item: string) => {
      markdown += `${item}\n`;
    });
  }

  markdown += `\n## Clips to Record\n\n`;

  guide.clips.forEach((clip: RecordingClip, index: number) => {
    markdown += `### ${index + 1}. ${clip.filename}\n\n`;
    markdown += `**Duration:** ${clip.duration}  \n`;
    markdown += `**Description:** ${clip.description}\n\n`;

    markdown += `**Key Moments:**\n`;
    clip.keyMoments.forEach((moment: string) => {
      markdown += `- ${moment}\n`;
    });

    markdown += `\n**Technical Specs:**\n`;
    markdown += `- Resolution: ${clip.technicalSpecs.resolution}\n`;
    markdown += `- FPS: ${clip.technicalSpecs.fps}\n`;
    markdown += `- Format: ${clip.technicalSpecs.format}\n`;
    if (clip.technicalSpecs.theme) {
      markdown += `- Theme: ${clip.technicalSpecs.theme}\n`;
    }
    if (clip.technicalSpecs.zoom) {
      markdown += `- Zoom: ${clip.technicalSpecs.zoom}\n`;
    }

    if (clip.tips && clip.tips.length > 0) {
      markdown += `\n**Tips:**\n`;
      clip.tips.forEach((tip: string) => {
        markdown += `- ${tip}\n`;
      });
    }

    markdown += `\n**Save to:** \`assets/recordings/${clip.filename}\`\n\n`;
    markdown += `---\n\n`;
  });

  return markdown;
}

async function main() {
  const demoName = process.argv[2] || '15s-teaser';
  const outputFormat = process.argv[3] || 'console'; // 'console' or 'markdown'

  console.log(chalk.bold.cyan('\n📋 Senticor Recording Plan Generator\n'));

  const guide = await loadRecordingGuide(demoName);

  if (!guide) {
    console.error(chalk.red(`❌ No recording guide found for "${demoName}"\n`));
    process.exit(1);
  }

  if (outputFormat === 'markdown') {
    const markdown = await generateMarkdownGuide(guide, demoName);
    const outputPath = path.join(ROOT_DIR, `RECORDING_GUIDE_${demoName}.md`);
    await fs.writeFile(outputPath, markdown, 'utf-8');
    console.log(chalk.green(`✅ Markdown guide saved to: ${outputPath}\n`));
  } else {
    printRecordingPlan(guide, demoName);
  }
}

main().catch(console.error);
