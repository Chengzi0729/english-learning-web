// 单词发音：优先在线词典真人发音音频，失败回退浏览器语音合成
// EXPORTS: speakEn

function speakWithSynthesis(text: string): boolean {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    const voices = synth.getVoices();
    const enVoice = voices.find((v) => v.lang === 'en-US') ?? voices.find((v) => v.lang?.startsWith('en'));
    if (enVoice) utterance.voice = enVoice;
    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export async function speakEn(text: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  // 方案一：有道词典真人发音（type=2 美式）
  try {
    const audio = new Audio(
      `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(text)}&type=2`,
    );
    const played = await new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => {
        audio.pause();
        resolve(false);
      }, 5000);
      audio.onplay = () => {
        clearTimeout(timer);
        resolve(true);
      };
      audio.onerror = () => {
        clearTimeout(timer);
        resolve(false);
      };
      audio.play().catch(() => {
        clearTimeout(timer);
        resolve(false);
      });
    });
    if (played) return true;
  } catch {
    /* 继续走兜底 */
  }
  // 方案二：浏览器语音合成
  return speakWithSynthesis(text);
}
