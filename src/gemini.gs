/**
 * Gemini API を呼び出して PDF を処理し、構造化データを返します。
 */
function callGemini(pdfBlob) {
  var props = PropertiesService.getScriptProperties();
  var apiKey = props.getProperty('GEMINI_API_KEY');
  var projectId = props.getProperty('PROJECT_ID');
  
  var pdfBase64 = Utilities.base64Encode(pdfBlob.getBytes());
  var mimeType = pdfBlob.getMimeType();

  // JSONのターゲット構造
  var schema = {
    "type": "OBJECT",
    "properties": {
      "title": {"type": "STRING"},
      "slides": {
        "type": "ARRAY",
        "items": {
          "type": "OBJECT",
          "properties": {
            "title": {"type": "STRING"},
            "content": {
              "type": "ARRAY",
              "items": {"type": "STRING"}
            },
            "speaker_notes": {"type": "STRING"}
          },
          "required": ["title", "content"]
        }
      }
    },
    "required": ["title", "slides"]
  };

  var payload = {
    "contents": [{
      "parts": [
        {"text": "あなたはプレゼンテーション変換のエキスパートです。添付されたPDFプレゼンテーションを分析し、構造をJSON形式で抽出してください。メインタイトルを特定し、各スライドについてスライドのタイトル、主要な箇条書き/コンテンツを抽出し、視覚的なコンテンツに基づいて適切なスピーカーノートを生成してください。出力は指定されたJSONスキーマに従ってください。"},
        {
          "inlineData": {
            "mimeType": mimeType,
            "data": pdfBase64
          }
        }
      ]
    }],
    "generationConfig": {
      "responseMimeType": "application/json",
      "responseSchema": schema
    }
  };

  var url, options;

  if (apiKey) {
    // Google AI Studio エンドポイント
    url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + apiKey;
    options = {
      'method': 'post',
      'contentType': 'application/json',
      'payload': JSON.stringify(payload)
    };
  } else if (projectId) {
    // Vertex AI エンドポイント
    var location = 'us-central1'; // デフォルトは us-central1
    url = 'https://' + location + '-aiplatform.googleapis.com/v1/projects/' + projectId + '/locations/' + location + '/publishers/google/models/gemini-1.5-flash:generateContent';
    var token = ScriptApp.getOAuthToken();
    options = {
      'method': 'post',
      'contentType': 'application/json',
      'headers': {
        'Authorization': 'Bearer ' + token
      },
      'payload': JSON.stringify(payload)
    };
  } else {
    throw new Error('スクリプトプロパティに GEMINI_API_KEY または PROJECT_ID が見つかりません。');
  }

  var response = UrlFetchApp.fetch(url, options);
  var json = JSON.parse(response.getContentText());

  // 安全性評価によるブロックや異なるレスポンス構造を処理
  if (json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts) {
     var textResponse = json.candidates[0].content.parts[0].text;
     return JSON.parse(textResponse);
  } else {
     Logger.log(JSON.stringify(json));
     throw new Error('Gemini API からの応答が無効です');
  }
}
