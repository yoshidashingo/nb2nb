/**
 * 構造化データのJSONからGoogle Slidesプレゼンテーションを作成します。
 * @param {Object} data - タイトルとスライドを含む構造化JSONデータ。
 * @return {String} 作成されたプレゼンテーションのURL。
 */
function createSlidesPresentation(data) {
  var title = data.title || "NotebookLM プレゼンテーション";
  var presentation = SlidesApp.create(title);
  
  // デフォルトの初期スライドを削除（通常はタイトルスライドですが、制御したいため）
  var slides = presentation.getSlides();
  if (slides.length > 0) {
    slides[0].remove();
  }

  // タイトルスライドを作成
  var titleSlide = presentation.appendSlide(SlidesApp.PredefinedLayout.TITLE);
  var titleValidation = titleSlide.getShapes();
  // 通常、インデックス0はタイトル、1はサブタイトルですが、プレースホルダーを使用するのが確実です
  titleSlide.getPlaceholder(SlidesApp.PlaceholderType.CENTER_TITLE).asShape().getText().setText(title);
  titleSlide.getPlaceholder(SlidesApp.PlaceholderType.SUBTITLE).asShape().getText().setText("nb2nbにより生成");

  // コンテンツスライドを作成
  if (data.slides && Array.isArray(data.slides)) {
    data.slides.forEach(function(slideData) {
      var slide = presentation.appendSlide(SlidesApp.PredefinedLayout.TITLE_AND_BODY);
      
      // タイトルを設定
      if (slideData.title) {
        var titlePlaceholder = slide.getPlaceholder(SlidesApp.PlaceholderType.TITLE);
        if (titlePlaceholder) {
          titlePlaceholder.asShape().getText().setText(slideData.title);
        }
      }

      // コンテンツを設定（箇条書き）
      if (slideData.content && Array.isArray(slideData.content)) {
        var bodyPlaceholder = slide.getPlaceholder(SlidesApp.PlaceholderType.BODY);
        if (bodyPlaceholder) {
          var textRange = bodyPlaceholder.asShape().getText();
          // 改行で結合
          var contentText = slideData.content.join('\n');
          textRange.setText(contentText);
          
          // 箇条書きリストスタイルを適用
          textRange.getListStyle().applyListPreset(SlidesApp.ListPreset.DISC_CIRCLE_SQUARE);
        }
      } else if (typeof slideData.content === 'string') {
         // コンテンツが文字列の場合のフォールバック
         var bodyPlaceholder = slide.getPlaceholder(SlidesApp.PlaceholderType.BODY);
         if (bodyPlaceholder) {
             bodyPlaceholder.asShape().getText().setText(slideData.content);
         }
      }

      // スピーカーノートを追加
      if (slideData.speaker_notes) {
        var notesPage = slide.getNotesPage();
        var speakerNotesShape = notesPage.getSpeakerNotesShape();
        speakerNotesShape.getText().setText(slideData.speaker_notes);
      }
    });
  }

  return presentation.getUrl();
}
