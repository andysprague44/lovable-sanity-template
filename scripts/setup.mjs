#!/usr/bin/env node

/**
 * Lovable + Sanity CMS Setup Wizard
 * 
 * Interactive CLI to configure a new project from the template.
 * 
 * Usage:
 *   npm run setup
 *   node scripts/setup.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// ===========================================
// ANSI Colors
// ===========================================

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
};

function log(message, color = '') {
  console.log(`${color}${message}${colors.reset}`);
}

function logStep(step, message) {
  console.log(`\n${colors.cyan}[${step}]${colors.reset} ${colors.bright}${message}${colors.reset}`);
}

function logSuccess(message) {
  console.log(`${colors.green}✓${colors.reset} ${message}`);
}

function logWarning(message) {
  console.log(`${colors.yellow}⚠${colors.reset} ${message}`);
}

function logError(message) {
  console.log(`${colors.red}✗${colors.reset} ${message}`);
}

// ===========================================
// Prompts
// ===========================================

function createInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

async function prompt(rl, question, defaultValue = '') {
  const defaultText = defaultValue ? ` (${colors.dim}${defaultValue}${colors.reset})` : '';
  
  return new Promise((resolve) => {
    rl.question(`${question}${defaultText}: `, (answer) => {
      resolve(answer.trim() || defaultValue);
    });
  });
}

async function confirm(rl, question, defaultValue = true) {
  const defaultText = defaultValue ? 'Y/n' : 'y/N';
  
  return new Promise((resolve) => {
    rl.question(`${question} (${defaultText}): `, (answer) => {
      const normalized = answer.trim().toLowerCase();
      if (normalized === '') {
        resolve(defaultValue);
      } else {
        resolve(normalized === 'y' || normalized === 'yes');
      }
    });
  });
}

// ===========================================
// File Operations
// ===========================================

function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch (error) {
    return null;
  }
}

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content, 'utf-8');
}

function replaceInFile(filePath, replacements) {
  let content = readFile(filePath);
  if (!content) return false;
  
  for (const [search, replace] of Object.entries(replacements)) {
    content = content.replace(new RegExp(search, 'g'), replace);
  }
  
  writeFile(filePath, content);
  return true;
}

// ===========================================
// Setup Steps
// ===========================================

async function gatherInfo(rl) {
  log('\n📋 Project Configuration\n', colors.bright);
  
  const projectName = await prompt(rl, 'Project name', 'my-website');
  const sanityProjectId = await prompt(rl, 'Sanity Project ID');
  const storageKeyPrefix = await prompt(rl, 'Storage key prefix', projectName.toLowerCase().replace(/[^a-z0-9]/g, '-'));
  
  return {
    projectName,
    sanityProjectId,
    storageKeyPrefix,
  };
}

function updatePackageJson(config) {
  logStep('1/5', 'Updating package.json');
  
  const packagePath = path.join(rootDir, 'package.json');
  const packageJson = JSON.parse(readFile(packagePath));
  
  packageJson.name = config.projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  
  writeFile(packagePath, JSON.stringify(packageJson, null, 2) + '\n');
  logSuccess('Updated package.json');
}

function updateSanityConfig(config) {
  logStep('2/5', 'Updating Sanity configuration');
  
  if (!config.sanityProjectId) {
    logWarning('Skipping - no Sanity Project ID provided');
    return;
  }
  
  const files = [
    'cms/sanity.config.ts',
    'cms/sanity.cli.ts',
  ];
  
  for (const file of files) {
    const filePath = path.join(rootDir, file);
    if (replaceInFile(filePath, {
      'your-project-id': config.sanityProjectId,
    })) {
      logSuccess(`Updated ${file}`);
    }
  }
}

function updateDatasetContext(config) {
  logStep('3/5', 'Updating DatasetContext');
  
  const filePath = path.join(rootDir, 'src/contexts/DatasetContext.tsx');
  if (replaceInFile(filePath, {
    'lovable-sanity': config.storageKeyPrefix,
  })) {
    logSuccess('Updated DatasetContext.tsx');
  }
}

function createEnvFile(config) {
  logStep('4/5', 'Creating .env file');
  
  const envPath = path.join(rootDir, '.env');
  const examplePath = path.join(rootDir, 'env.example');
  
  if (fs.existsSync(envPath)) {
    logWarning('.env file already exists - skipping');
    return;
  }
  
  let envContent = readFile(examplePath);
  if (!envContent) {
    logWarning('env.example not found - skipping');
    return;
  }
  
  if (config.sanityProjectId) {
    envContent = envContent.replace(
      /VITE_SANITY_PROJECT_ID=.*/g,
      `VITE_SANITY_PROJECT_ID=${config.sanityProjectId}`
    );
    envContent = envContent.replace(
      /SANITY_PROJECT_ID=.*/g,
      `SANITY_PROJECT_ID=${config.sanityProjectId}`
    );
  }
  
  writeFile(envPath, envContent);
  logSuccess('Created .env file');
}

function printNextSteps(config) {
  logStep('5/5', 'Setup complete!');
  
  log('\n📝 Next steps:\n', colors.bright);
  
  const steps = [
    'Install dependencies:',
    `  ${colors.cyan}npm install${colors.reset}`,
    `  ${colors.cyan}npm install --prefix cms${colors.reset}`,
    '',
    'Start development:',
    `  ${colors.cyan}npm run dev${colors.reset} - Start frontend`,
    `  ${colors.cyan}npm run cms:dev${colors.reset} - Start Sanity Studio`,
    '',
  ];
  
  if (!config.sanityProjectId) {
    steps.push(
      'Set up Sanity:',
      `  1. Create a project at ${colors.cyan}https://sanity.io/manage${colors.reset}`,
      '  2. Add your Project ID to .env and cms/sanity.config.ts',
      '  3. Create datasets: production, preview',
      ''
    );
  }
  
  steps.push(
    'Configure Vercel:',
    '  1. Connect your repository to Vercel',
    '  2. Add environment variables from .env',
    '  3. Deploy!',
    ''
  );
  
  steps.forEach((step) => log(step));
  
  log('📖 See docs/QUICK_START.md for detailed instructions.\n', colors.dim);
}

// ===========================================
// Main
// ===========================================

async function main() {
  log('\n🚀 Lovable + Sanity CMS Setup Wizard\n', colors.bright + colors.cyan);
  log('This wizard will configure your project.\n');
  
  const rl = createInterface();
  
  try {
    const config = await gatherInfo(rl);
    
    log('\n');
    
    updatePackageJson(config);
    updateSanityConfig(config);
    updateDatasetContext(config);
    createEnvFile(config);
    printNextSteps(config);
    
  } catch (error) {
    logError(`Setup failed: ${error.message}`);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();

