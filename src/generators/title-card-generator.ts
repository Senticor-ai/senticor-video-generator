#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { createCanvas, registerFont } from 'canvas';
import chalk from 'chalk';
import ora from 'ora';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

interface TitleCard {
  filename: string;
  width: number;
  height: number;
  backgroundColor: string;
  text: string[];
  textColor: string;
  accentColor?: string;
}

async function loadBrandConfig() {
  const configPath = path.join(ROOT_DIR, 'config', 'brand-config.json');
  const content = await fs.readFile(configPath, 'utf-8');
  return JSON.parse(content).brand;
}

async function generateTitleCard(card: TitleCard, outputPath: string): Promise<void> {
  const canvas = createCanvas(card.width, card.height);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = card.backgroundColor;
  ctx.fillRect(0, 0, card.width, card.height);

  // Accent border (optional)
  if (card.accentColor) {
    ctx.strokeStyle = card.accentColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(32, 32, card.width - 64, card.height - 64);
  }

  // Text
  ctx.fillStyle = card.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const centerX = card.width / 2;
  const centerY = card.height / 2;
  const lineHeight = 80;
  const startY = centerY - ((card.text.length - 1) * lineHeight) / 2;

  card.text.forEach((line, index) => {
    const fontSize = index === 0 ? 64 : 48;
    const weight = index === 0 ? 'bold' : 'normal';
    ctx.font = `${weight} ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillText(line, centerX, startY + index * lineHeight);
  });

  // Save
  const buffer = canvas.toBuffer('image/png');
  await fs.writeFile(outputPath, buffer);
}

async function main() {
  console.log(chalk.bold.cyan('\n🎨 Senticor Title Card Generator\n'));

  const spinner = ora('Loading brand config...').start();
  const brand = await loadBrandConfig();
  spinner.succeed('Brand config loaded');

  const outputDir = path.join(ROOT_DIR, 'assets', 'title-cards');
  await fs.mkdir(outputDir, { recursive: true });

  const cards: TitleCard[] = [
    {
      filename: 'intro-card.png',
      width: 1080,
      height: 1080,
      backgroundColor: brand.colors.background.dark,
      text: ['Senticor', 'Sovereign Intelligence Platform'],
      textColor: brand.colors.text.light,
      accentColor: brand.colors.accent.amber,
    },
    {
      filename: 'outro-card.png',
      width: 1080,
      height: 1080,
      backgroundColor: brand.colors.background.dark,
      text: ['AI that shows its work', 'senticor.runs.onstackit.cloud'],
      textColor: brand.colors.text.light,
      accentColor: brand.colors.accent.amber,
    },
  ];

  for (const card of cards) {
    const outputPath = path.join(outputDir, card.filename);
    const genSpinner = ora(`Generating ${card.filename}...`).start();

    try {
      await generateTitleCard(card, outputPath);
      genSpinner.succeed(chalk.green(`Generated ${card.filename}`));
    } catch (error) {
      genSpinner.fail(chalk.red(`Failed to generate ${card.filename}`));
      console.error(error);
    }
  }

  console.log(chalk.bold.green('\n✅ Title cards generated!\n'));
  console.log(chalk.gray(`Location: ${outputDir}\n`));
}

main().catch(console.error);
