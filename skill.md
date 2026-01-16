# Screenshot Skill

Webサイトのスクリーンショットを撮影するスキルです。

## 使い方

### 基本的な使い方

ユーザーが以下のような依頼をしたときに使用します：

- 「〇〇のサイトのスクリーンショットを撮って」
- 「このURLの画面をキャプチャして」
- 「ドキュメント用の画像を撮影して」

### 実行方法

```bash
node ~/.claude/skills/screenshot/scripts/take-screenshot.js <URL> [オプション]
```

### オプション

| オプション | 説明 | 例 |
|-----------|------|-----|
| `--output`, `-o` | 出力先フォルダ | `-o ./images` |
| `--name`, `-n` | ファイル名（拡張子なし） | `-n nodejs-site` |
| `--width`, `-w` | 画面幅 | `-w 1280` |
| `--height`, `-h` | 画面高さ | `-h 800` |
| `--fullpage`, `-f` | ページ全体を撮影 | `-f` |
| `--wait` | 読み込み待機時間（ミリ秒） | `--wait 3000` |

### 使用例

```bash
# 基本的な撮影
node ~/.claude/skills/screenshot/scripts/take-screenshot.js https://nodejs.org/

# ファイル名と出力先を指定
node ~/.claude/skills/screenshot/scripts/take-screenshot.js https://nodejs.org/ -n nodejs-official -o ./docs/images

# サイズを指定
node ~/.claude/skills/screenshot/scripts/take-screenshot.js https://example.com -w 1920 -h 1080

# ページ全体を撮影
node ~/.claude/skills/screenshot/scripts/take-screenshot.js https://example.com -f
```

## 前提条件

- Node.js がインストールされていること
- puppeteer がインストールされていること

puppeteer がない場合は自動でインストールを試みます。

## 出力

- デフォルトではカレントディレクトリに `screenshot-YYYYMMDD-HHMMSS.png` として保存
- `--name` オプションで名前を指定可能
- `--output` オプションで出力先を指定可能

## 制限事項

- Webサイトのみ撮影可能（ローカルGUIは撮影不可）
- 認証が必要なページは撮影不可（ログイン後のページなど）
- 一部のサイトはbot対策で撮影できない場合あり

## トラブルシューティング

### puppeteer がないエラー

```bash
npm install -g puppeteer
```

### タイムアウトエラー

`--wait` オプションで待機時間を増やす：

```bash
node ~/.claude/skills/screenshot/scripts/take-screenshot.js https://example.com --wait 5000
```
