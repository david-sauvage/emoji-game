/**
 * Shares a riddle: the system's share sheet on a touch device, the clipboard elsewhere.
 * `copyPrompt` introduces the text when the browser allows neither, so the player can copy it by hand.
 */
export async function shareRiddle(text: string, url: string, copyPrompt: string): Promise<'shared' | 'copied' | 'none'> {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text, url });
      return 'shared';
    } catch (error) {
      // The player closed the share sheet: nothing more to do. Any other failure falls back to copying.
      if (error instanceof DOMException && error.name === 'AbortError') return 'none';
    }
  }
  const message = `${text} ${url}`;
  try {
    await navigator.clipboard.writeText(message);
    return 'copied';
  } catch {
    window.prompt(copyPrompt, message);
    return 'none';
  }
}
