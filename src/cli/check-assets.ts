#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';
import ora from 'ora';
import type { DemoSpec, RecordingClip, AssetCheckResult } from '../types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

interface AssetReport {
  recordings: Map<string, AssetCheckResult>;
  titleCards: Map<string, AssetCheckResult>;
  brandAssets: Map<string, AssetCheckResult>;
  missing: string[];
  warnings: string[];
}

async function checkFile(filePath: string): Promise<AssetCheckResult> {
  try {
    const stats = await fs.stat(filePath);
    if (stats.isFile()) {
      return {
        found: true,
        path: filePath,
        size: stats.size,
      };
    }
    return { found: false };
  } catch {
    return { found: false };
  }
}

async function loadDemoSpec(demoName: string): Promise<DemoSpec | null> {
  try {
    const specPath = path.join(ROOT_DIR, 'config', 'demo-specs.json');
    const content = await fs.readFile(specPath, 'utf-8');
    const specs = JSON.parse(content);
    return specs.demos[demoName] || null;
  } catch (error) {
    console.error(chalk.red('Failed to load demo spec:'), error);
    return null;
  }
}

async function loadRecordingGuide(demoName: string): Promise<RecordingClip[]> {
  try {
    const guidePath = path.join(ROOT_DIR, 'config', 'recording-guide.json');
    const content = await fs.readFile(guidePath, 'utf-8');
    const guide = JSON.parse(content);
    return guide.recordingGuide[demoName]?.clips || [];
  } catch (error) {
    console.error(chalk.yellow('Warning: Could not load recording guide'), error);
    return [];
  }
}

async function checkAssets(demoName: string): Promise<AssetReport> {
  const spinner = ora('Analyzing assets...').start();

  const report: AssetReport = {
    recordings: new Map(),
    titleCards: new Map(),
    brandAssets: new Map(),
    missing: [],
    warnings: [],
  };

  // Load demo spec
  const spec = await loadDemoSpec(demoName);
  if (!spec) {
    spinner.fail(`Demo spec "${demoName}" not found`);
    process.exit(1);
  }

  // Load recording guide for detailed requirements
  const recordingGuide = await loadRecordingGuide(demoName);

  // Check recordings
  for (const segment of spec.segments) {
    if (segment.type === 'screen-recording') {
      const filePath = path.join(ROOT_DIR, 'assets', 'recordings', segment.asset);
      const result = await checkFile(filePath);
      report.recordings.set(segment.asset, result);

      if (!result.found) {
        report.missing.push(segment.asset);
      } else if (result.size && result.size < 50000) {
        report.warnings.push(`${segment.asset} is very small (${Math.round(result.size / 1024)}KB) - may be corrupted`);
      }
    }
  }

  // Check title cards
  for (const segment of spec.segments) {
    if (segment.type === 'title-card') {
      const filePath = path.join(ROOT_DIR, 'assets', 'title-cards', segment.asset);
      const result = await checkFile(filePath);
      report.titleCards.set(segment.asset, result);

      if (!result.found) {
        report.missing.push(segment.asset);
      }
    }
  }

  // Check brand assets
  if (spec.branding?.watermark) {
    const watermarkPath = path.join(ROOT_DIR, 'assets', 'brand', spec.branding.watermark);
    const result = await checkFile(watermarkPath);
    report.brandAssets.set(spec.branding.watermark, result);

    if (!result.found) {
      report.missing.push(spec.branding.watermark);
    }
  }

  // Check audio
  if (spec.audio?.music) {
    const audioPath = path.join(ROOT_DIR, 'assets', 'audio', spec.audio.music);
    const result = await checkFile(audioPath);
    report.brandAssets.set(spec.audio.music, result);

    if (!result.found) {
      report.warnings.push(`Background music not found: ${spec.audio.music} (optional)`);
    }
  }

  spinner.succeed('Asset analysis complete');
  return report;
}

function printReport(report: AssetReport, demoName: string): void {
  console.log('\n' + chalk.bold.cyan('═'.repeat(60)));
  console.log(chalk.bold.cyan(`  Asset Report: ${demoName}`));
  console.log(chalk.bold.cyan('═'.repeat(60)) + '\n');

  // Recordings
  console.log(chalk.bold('📹 Screen Recordings:'));
  if (report.recordings.size === 0) {
    console.log(chalk.gray('  None required\n'));
  } else {
    for (const [name, result] of report.recordings) {
      if (result.found) {
        const size = result.size ? `(${(result.size / 1024 / 1024).toFixed(2)}MB)` : '';
        console.log(chalk.green(`  ✅ ${name} ${chalk.gray(size)}`));
      } else {
        console.log(chalk.red(`  ❌ ${name} - MISSING`));
      }
    }
    console.log();
  }

  // Title cards
  console.log(chalk.bold('🎨 Title Cards:'));
  if (report.titleCards.size === 0) {
    console.log(chalk.gray('  None required\n'));
  } else {
    for (const [name, result] of report.titleCards) {
      if (result.found) {
        const size = result.size ? `(${Math.round(result.size / 1024)}KB)` : '';
        console.log(chalk.green(`  ✅ ${name} ${chalk.gray(size)}`));
      } else {
        console.log(chalk.red(`  ❌ ${name} - MISSING`));
      }
    }
    console.log();
  }

  // Brand assets
  console.log(chalk.bold('🎯 Brand Assets:'));
  if (report.brandAssets.size === 0) {
    console.log(chalk.gray('  None required\n'));
  } else {
    for (const [name, result] of report.brandAssets) {
      if (result.found) {
        const size = result.size ? `(${Math.round(result.size / 1024)}KB)` : '';
        console.log(chalk.green(`  ✅ ${name} ${chalk.gray(size)}`));
      } else {
        console.log(chalk.yellow(`  ⚠️  ${name} - MISSING (optional)`));
      }
    }
    console.log();
  }

  // Warnings
  if (report.warnings.length > 0) {
    console.log(chalk.bold.yellow('⚠️  Warnings:'));
    report.warnings.forEach(warning => {
      console.log(chalk.yellow(`  • ${warning}`));
    });
    console.log();
  }

  // Summary
  const foundCount = report.recordings.size + report.titleCards.size;
  const totalAssets = Array.from(report.recordings.values()).filter(r => r.found).length +
                      Array.from(report.titleCards.values()).filter(r => r.found).length;
  const missingCritical = report.missing.length;

  console.log(chalk.bold('📊 Summary:'));
  console.log(`  Total assets: ${totalAssets}/${foundCount}`);
  console.log(`  Missing critical: ${chalk.red(missingCritical)}`);
  console.log(`  Warnings: ${chalk.yellow(report.warnings.length)}`);
  console.log();

  // Next steps
  if (missingCritical > 0) {
    console.log(chalk.bold.yellow('🎬 Next Steps:'));
    console.log(chalk.yellow('  1. Review recording guide:'));
    console.log(chalk.gray('     npm run generate-plan\n'));
    console.log(chalk.yellow('  2. Record missing clips:'));
    report.missing.forEach(asset => {
      if (asset.endsWith('.mp4') || asset.endsWith('.mov')) {
        console.log(chalk.gray(`     • ${asset}`));
      }
    });
    console.log();
    console.log(chalk.yellow('  3. Generate missing title cards:'));
    console.log(chalk.gray('     npm run generate-titles\n'));
  } else {
    console.log(chalk.bold.green('✅ All critical assets found!'));
    console.log(chalk.green('  Ready to compose video:'));
    console.log(chalk.gray(`    npm run compose ${demoName}\n`));
  }
}

async function main() {
  const demoName = process.argv[2] || '15s-teaser';

  console.log(chalk.bold.cyan('\n🎬 Senticor Video Asset Checker\n'));
  console.log(chalk.gray(`Checking assets for: ${demoName}\n`));

  const report = await checkAssets(demoName);
  printReport(report, demoName);
}

main().catch(console.error);
