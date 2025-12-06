// Helper function to center text manually
function centerText(doc, text, y) {
  const textWidth = doc.widthOfString(text);
  const xPosition = (doc.page.width - textWidth) / 2;
  doc.text(text, xPosition, y);
}
