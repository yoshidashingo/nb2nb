/**
 * nb2nb: PDF から Google Slides へのジェネレーター
 */

// 設定
var TARGET_PDF_NAME = "NotebookLM_Output.pdf"; // 必要に応じてファイル名を変更してください
var SAVE_YAML_ARTIFACT = true;

/**
 * 変換プロセスを実行するメイン関数。
 */
function runNb2Nb() {
  Logger.log("nb2nb プロセスを開始します...");

  // 1. PDFファイルを取得
  Logger.log("ファイルを検索中: " + TARGET_PDF_NAME);
  var file = getFileByName(TARGET_PDF_NAME);
  if (!file) {
    Logger.log("エラー: ファイルが見つかりません。'TARGET_PDF_NAME'を確認するか、ファイルをアップロードしてください。");
    throw new Error("ファイルが見つかりません: " + TARGET_PDF_NAME);
  }
  Logger.log("ファイルが見つかりました: " + file.getId());
  var blob = file.getBlob();

  // 2. Gemini API を呼び出す
  Logger.log("Gemini API を呼び出し中...");
  var structuredData;
  try {
    structuredData = callGemini(blob);
    Logger.log("Gemini の処理が完了しました。");
  } catch (e) {
    Logger.log("Gemini 呼び出しエラー: " + e.toString());
    throw e;
  }

  // 3. YAMLとして保存 (中間ステップ)
  if (SAVE_YAML_ARTIFACT) {
    Logger.log("YAML アーティファクトを生成中...");
    var yamlString = jsonToYaml(structuredData);
    var timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    var yamlFileName = file.getName().replace('.pdf', '') + "_" + timestamp + ".yaml";
    
    // PDFと同じフォルダに保存
    var parents = file.getParents();
    var folder = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
    var yamlFile = folder.createFile(yamlFileName, yamlString, MimeType.PLAIN_TEXT);
    Logger.log("YAML ファイルを保存しました: " + yamlFile.getUrl());
  }

  // 4. スライドを作成
  Logger.log("Google Slides を作成中...");
  var slideUrl = createSlidesPresentation(structuredData);
  Logger.log("成功！プレゼンテーションが作成されました: " + slideUrl);
}

/**
 * 将来的にエディタアドオンなどを構築する場合に備えてUIを表示するヘルパー。
 */
function onOpen() {
  var ui = SpreadsheetApp.getUi(); // バインドされている場合は SlidesApp/DocApp
  // スタンドアロンスクリプトには厳密には不要ですが、良い習慣として
}
