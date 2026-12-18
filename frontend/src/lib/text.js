// Turns AI Markdown into readable plain text for saving as a note.
export function plainText(text) {
  return text
    .replace(/^```.*$/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|\s)\*([^*\s][^*]*)\*/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/^\s*[-*]\s+\[ \]\s+/gm, '[ ] ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
