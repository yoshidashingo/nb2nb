# nb2nb

**NotebookLM to Slides Generator**

`nb2nb` は、NotebookLM で生成されたプレゼンテーション用 PDF から自動的に Google Slides を作成するツールです。Google Apps Script (GAS) と Gemini API を使用して PDF の内容を解析し、構造化された YAML 形式に変換してからスライドを生成します。

## 概要

1.  **入力**: NotebookLM（または他のソース）からエクスポートされた PDF ファイル（プレゼンテーション形式）。
2.  **処理**:
    *   GAS スクリプトが Google Drive から PDF を読み込みます。
    *   Gemini API（マルチモーダル）に PDF を送信し、構造と内容を抽出して YAML データを作成します。
    *   YAML を解析し、`SlidesApp` サービスを使用してプレゼンテーションを構築します。
3.  **出力**: Google Drive 内に新しい Google Slides プレゼンテーションが作成されます。

## アーキテクチャ

```mermaid
graph LR
    PDF[NotebookLM PDF] -->|DriveApp| GAS[Google Apps Script]
    GAS -->|Payload| Gemini[Gemini API]
    Gemini -->|YAML| GAS
    GAS -->|SlidesApp| Slides[Google Slides]
    style PDF fill:#f9f,stroke:#333
    style Slides fill:#bfb,stroke:#333
```

## 特長

- **自動コンテンツ抽出**: 静的な PDF スライドを編集可能な Google Slides の要素に変換します。
- **構造化データ**: 柔軟性のため、中間フォーマットとして YAML を使用します。
- **スピーカーノート**: AI が生成した内容に基づいてスピーカーノートを抽出・入力します。

## セットアップ

### 1. Google Cloud プロジェクト (Gemini API 用)
*   Google Cloud プロジェクトを作成または選択します。
*   **Vertex AI API** を有効にします。
*   (オプション) Google AI Studio の API キーを使用することも可能です。

### 2. Google Apps Script
1.  新しい Google Apps Script プロジェクトを [script.google.com](https://script.google.com) で作成します。
2.  このリポジトリの `src/` ディレクトリにあるファイルを作成し、内容をコピーします：
    *   `main.gs` (メイン実行ロジック)
    *   `gemini.gs` (API 連携)
    *   `slides.gs` (スライド生成)
    *   `utils.gs` (ユーティリティ)
3.  **プロジェクト設定**:
    *   **プロジェクトの設定** > **スクリプト プロパティ** に移動します。
    *   `GEMINI_API_KEY`: API キーを入力（AI Studio を使用する場合）。
    *   `PROJECT_ID`: Google Cloud プロジェクト ID を入力（Vertex AI を使用する場合）。
    *   ※ 設定の詳細は `.env.template` ファイルでも確認できます。
    
### 3. 動作確認済み
- YAMLへの変換ロジック（`jsonToYaml`）はテスト済みで、箇条書きや複数行のスピーカーノートが正しく処理されることを確認しています。
    
### 4. 使い方
1.  NotebookLM からエクスポートした PDF を Google Drive にアップロードします。
2.  `main.gs` 内の `TARGET_PDF_NAME` 変数を、アップロードした PDF のファイル名に変更します（デフォルト: `NotebookLM_Output.pdf`）。
3.  `main` または `runNb2Nb` 関数を実行します。
4.  「実行トランスクリプト（ログ）」を確認します。
5.  ログに出力された生成済み YAML と Google Slides の URL を確認してください。

## CI/CD (GitHub Actions)

GitHub Actions を使用して、ブランチごとに自動デプロイを行う設定を完了しました。

### 環境構成
- **`main` ブランチ**: 本番用 GAS プロジェクトにデプロイ
- **`develop` ブランチ**: 開発用 GAS プロジェクトにデプロイ

### 必要なセットアップ（GitHub Secrets）
GitHub リポジトリの `Settings > Secrets and variables > Actions` に以下の 3 つの Secret を登録してください。

1.  **`CLASPRC_JSON`**:
    - ローカルで `clasp login` を実行した後、`~/.clasprc.json` の中身を丸ごとコピーして貼り付けてください。
2.  **`PROD_SCRIPT_ID`**:
    - 本番用 GAS プロジェクトのスクリプト ID（GAS のプロジェクト設定から確認可能）。
3.  **`STAGING_SCRIPT_ID`**:
    - 開発用 GAS プロジェクトのスクリプト ID。

### デプロイの流れ
- `develop` ブランチへ push すると開発環境に、`main` ブランチへ push すると本番環境に自動的に `clasp push` が実行されます。

## YAML 構造

中間生成される YAML の構造は以下の通りです：

```yaml
title: "プレゼンテーションのタイトル"
slides:
  - title: "スライド1のタイトル"
    layout: "Title and Body"
    content:
      - text: "箇条書き 1"
      - text: "箇条書き 2"
    speaker_notes: "このスライドのメモ..."
```

## ライセンス

MIT
