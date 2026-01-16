#!/usr/bin/env node

/**
 * 汎用スクリーンショット撮影スクリプト
 *
 * 使い方:
 *   node take-screenshot.js <URL> [オプション]
 *
 * オプション:
 *   --output, -o   出力先フォルダ (デフォルト: カレントディレクトリ)
 *   --name, -n     ファイル名（拡張子なし）
 *   --width, -w    画面幅 (デフォルト: 1280)
 *   --height, -h   画面高さ (デフォルト: 800)
 *   --fullpage, -f ページ全体を撮影
 *   --wait         読み込み待機時間（ミリ秒、デフォルト: 2000）
 *
 * 例:
 *   node take-screenshot.js https://nodejs.org/
 *   node take-screenshot.js https://nodejs.org/ -n nodejs-site -o ./images
 *   node take-screenshot.js https://example.com -w 1920 -h 1080 -f
 */

const path = require('path');
const fs = require('fs');

// コマンドライン引数のパース
function parseArgs(args) {
  const result = {
    url: null,
    output: process.cwd(),
    name: null,
    width: 1280,
    height: 800,
    fullpage: false,
    wait: 2000,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg.startsWith('http://') || arg.startsWith('https://')) {
      result.url = arg;
    } else if (arg === '--output' || arg === '-o') {
      result.output = args[++i];
    } else if (arg === '--name' || arg === '-n') {
      result.name = args[++i];
    } else if (arg === '--width' || arg === '-w') {
      result.width = parseInt(args[++i], 10);
    } else if (arg === '--height' || arg === '-h') {
      result.height = parseInt(args[++i], 10);
    } else if (arg === '--fullpage' || arg === '-f') {
      result.fullpage = true;
    } else if (arg === '--wait') {
      result.wait = parseInt(args[++i], 10);
    } else if (!arg.startsWith('-') && !result.url) {
      result.url = arg;
    }
  }

  return result;
}

// ファイル名を生成
function generateFilename(url, customName) {
  if (customName) {
    return `${customName}.png`;
  }

  const now = new Date();
  const timestamp = now.toISOString().replace(/[-:T]/g, '').slice(0, 14);
  return `screenshot-${timestamp}.png`;
}

// puppeteerの動的インポート
async function getPuppeteer() {
  try {
    return require('puppeteer');
  } catch (e) {
    console.log('puppeteer が見つかりません。インストールを試みます...');
    const { execSync } = require('child_process');
    try {
      execSync('npm install puppeteer', { stdio: 'inherit' });
      return require('puppeteer');
    } catch (installError) {
      console.error('puppeteer のインストールに失敗しました。');
      console.error('手動でインストールしてください: npm install -g puppeteer');
      process.exit(1);
    }
  }
}

async function takeScreenshot(config) {
  const puppeteer = await getPuppeteer();

  // 出力フォルダの確認・作成
  if (!fs.existsSync(config.output)) {
    fs.mkdirSync(config.output, { recursive: true });
  }

  const filename = generateFilename(config.url, config.name);
  const outputPath = path.join(config.output, filename);

  console.log('========================================');
  console.log('スクリーンショット撮影');
  console.log('========================================');
  console.log(`URL: ${config.url}`);
  console.log(`サイズ: ${config.width}x${config.height}`);
  console.log(`全体撮影: ${config.fullpage ? 'はい' : 'いいえ'}`);
  console.log(`待機時間: ${config.wait}ms`);
  console.log(`出力先: ${outputPath}`);
  console.log('----------------------------------------\n');

  console.log('ブラウザを起動中...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({
      width: config.width,
      height: config.height,
    });

    console.log(`ページを読み込み中: ${config.url}`);
    await page.goto(config.url, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });

    console.log(`待機中 (${config.wait}ms)...`);
    await new Promise(resolve => setTimeout(resolve, config.wait));

    console.log('スクリーンショットを撮影中...');
    await page.screenshot({
      path: outputPath,
      fullPage: config.fullpage,
    });

    console.log('\n========================================');
    console.log('完了!');
    console.log('========================================');
    console.log(`保存先: ${outputPath}`);

    return outputPath;
  } catch (error) {
    console.error('\nエラーが発生しました:', error.message);
    throw error;
  } finally {
    await browser.close();
  }
}

// ヘルプ表示
function showHelp() {
  console.log(`
使い方:
  node take-screenshot.js <URL> [オプション]

オプション:
  --output, -o   出力先フォルダ (デフォルト: カレントディレクトリ)
  --name, -n     ファイル名（拡張子なし）
  --width, -w    画面幅 (デフォルト: 1280)
  --height, -h   画面高さ (デフォルト: 800)
  --fullpage, -f ページ全体を撮影
  --wait         読み込み待機時間（ミリ秒、デフォルト: 2000）

例:
  node take-screenshot.js https://nodejs.org/
  node take-screenshot.js https://nodejs.org/ -n nodejs-site -o ./images
  node take-screenshot.js https://example.com -w 1920 -h 1080 -f
`);
}

// メイン処理
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help')) {
    showHelp();
    process.exit(0);
  }

  const config = parseArgs(args);

  if (!config.url) {
    console.error('エラー: URLを指定してください。');
    showHelp();
    process.exit(1);
  }

  try {
    await takeScreenshot(config);
  } catch (error) {
    process.exit(1);
  }
}

main();
