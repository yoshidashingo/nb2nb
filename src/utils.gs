/**
 * JSONオブジェクトをシンプルなYAML文字列に変換します。
 * 注意: これは単純な構造（配列、オブジェクト、プリミティブ）向けの基本的な実装です。
 * 循環参照や複雑なYAML機能には対応していません。
 */
function jsonToYaml(obj, indentLevel) {
  indentLevel = indentLevel || 0;
  var indent = '  '.repeat(indentLevel);
  var yaml = '';

  if (Array.isArray(obj)) {
    obj.forEach(function(item) {
      if (typeof item === 'object' && item !== null) {
        yaml += indent + '- ' + jsonToYaml(item, indentLevel + 1).trimStart();
      } else {
        yaml += indent + '- ' + JSON.stringify(item) + '\n';
      }
    });
  } else if (typeof obj === 'object' && obj !== null) {
    Object.keys(obj).forEach(function(key) {
      var value = obj[key];
      if (typeof value === 'object' && value !== null) {
        if (Array.isArray(value)) {
           yaml += indent + key + ':\n' + jsonToYaml(value, indentLevel + 1);
        } else {
           yaml += indent + key + ':\n' + jsonToYaml(value, indentLevel + 1);
        }
      } else {
        // 複数行の文字列を処理
        if (typeof value === 'string' && value.includes('\n')) {
             yaml += indent + key + ': |\n';
             value.split('\n').forEach(line => {
                 yaml += indent + '  ' + line + '\n';
             });
        } else {
             yaml += indent + key + ': ' + JSON.stringify(value) + '\n';
        }
      }
    });
  } else {
    yaml += indent + obj + '\n';
  }
  return yaml;
}

/**
 * 指定された名前のファイルをGoogle Driveから検索します。
 * 最初に見つかったファイルを返します。
 */
function getFileByName(filename) {
  var files = DriveApp.getFilesByName(filename);
  if (files.hasNext()) {
    return files.next();
  }
  return null;
}
