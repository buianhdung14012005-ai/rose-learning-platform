import type { LearningLanguage } from '../types';

export interface SpeechCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (messageVi: string) => void;
}

export interface SpeechCapability {
  supported: boolean;
  hasEnglishVoice: boolean;
  hasChineseVoice: boolean;
}

/**
 * SpeechService manages real browser Web Speech API synthesis for ROSE.
 * - Strictly isolates English (en-US/en-GB) and Simplified Chinese (zh-CN).
 * - Never speaks pinyin or Vietnamese translations when playing EN/ZH audio.
 * - Cancels previous utterance before starting a new one so audio never overlaps.
 * - Transparently reports capability if the device lacks SpeechSynthesis or a voice.
 */
class SpeechServiceImpl {
  private voices: SpeechSynthesisVoice[] = [];
  private sequenceToken = 0;
  private isPlayingSequence = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.refreshVoices();
      };
    }
  }

  private refreshVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.voices = window.speechSynthesis.getVoices();
  }

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance !== 'undefined'
    );
  }

  public getCapability(): SpeechCapability {
    if (!this.isSupported()) {
      return { supported: false, hasEnglishVoice: false, hasChineseVoice: false };
    }
    this.refreshVoices();
    const hasEnglishVoice = this.voices.some((v) => v.lang.toLowerCase().startsWith('en'));
    const hasChineseVoice = this.voices.some(
      (v) =>
        v.lang.toLowerCase().startsWith('zh-cn') ||
        v.lang.toLowerCase().startsWith('zh_cn') ||
        v.lang.toLowerCase() === 'zh',
    );
    return { supported: true, hasEnglishVoice, hasChineseVoice };
  }

  private pickVoice(lang: LearningLanguage): SpeechSynthesisVoice | null {
    this.refreshVoices();
    if (lang === 'en') {
      return (
        this.voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
        this.voices.find((v) => v.lang.toLowerCase() === 'en-gb') ||
        this.voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
        null
      );
    }
    return (
      this.voices.find((v) => v.lang.toLowerCase() === 'zh-cn') ||
      this.voices.find((v) => v.lang.toLowerCase() === 'zh_cn') ||
      this.voices.find((v) => v.lang.toLowerCase().startsWith('zh')) ||
      null
    );
  }

  public stop(): void {
    this.sequenceToken += 1;
    this.isPlayingSequence = false;
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  public speak(
    text: string,
    lang: LearningLanguage,
    options?: { rate?: number } & SpeechCallbacks,
  ): void {
    if (!this.isSupported()) {
      options?.onError?.(
        'Trình duyệt hoặc thiết bị này chưa hỗ trợ phát âm tự động (Web Speech API). Ba mẹ hãy mở ROSE bằng Chrome, Edge hoặc Safari phiên bản mới hơn nhé.',
      );
      return;
    }

    const cleanText = text.trim();
    if (!cleanText) return;

    // Cancel any ongoing audio so sounds never overlap
    this.stop();
    const myToken = this.sequenceToken;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang === 'en' ? 'en-US' : 'zh-CN';
    utterance.rate = options?.rate ?? (lang === 'zh' ? 0.85 : 0.9);
    utterance.pitch = 1.0;

    const voice = this.pickVoice(lang);
    if (voice) {
      utterance.voice = voice;
    }

    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      if (myToken === this.sequenceToken) {
        options?.onEnd?.();
      }
    };

    utterance.onstart = () => {
      if (myToken === this.sequenceToken) {
        options?.onStart?.();
      }
    };

    utterance.onend = finish;

    utterance.onerror = (ev) => {
      if (ended) return;
      ended = true;
      // 'interrupted' and 'canceled' happen when user clicks another button intentionally
      if (ev.error === 'interrupted' || ev.error === 'canceled') {
        options?.onEnd?.();
        return;
      }
      if (myToken === this.sequenceToken) {
        const langLabel = lang === 'en' ? 'tiếng Anh (en-US)' : 'tiếng Trung (zh-CN)';
        options?.onError?.(
          `Thiết bị chưa phát được giọng ${langLabel}. Ba mẹ hãy kiểm tra âm lượng hoặc cài gói giọng đọc trên điện thoại/máy tính.`,
        );
      }
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      options?.onError?.('Không thể khởi tạo âm thanh trên thiết bị này.');
    }
  }

  public speakSequence(
    items: { text: string; lang: LearningLanguage }[],
    options?: {
      rate?: number;
      onTurnStart?: (index: number) => void;
      onComplete?: () => void;
      onError?: (messageVi: string) => void;
    },
  ): void {
    if (!this.isSupported()) {
      options?.onError?.(
        'Trình duyệt chưa hỗ trợ phát âm hội thoại tự động. Ba mẹ hãy thử Chrome, Edge hoặc Safari.',
      );
      return;
    }

    this.stop();
    const myToken = this.sequenceToken;
    this.isPlayingSequence = true;

    const playAt = (idx: number) => {
      if (myToken !== this.sequenceToken || !this.isPlayingSequence) return;
      if (idx >= items.length) {
        this.isPlayingSequence = false;
        options?.onComplete?.();
        return;
      }

      const item = items[idx];
      options?.onTurnStart?.(idx);

      const utterance = new SpeechSynthesisUtterance(item.text.trim());
      utterance.lang = item.lang === 'en' ? 'en-US' : 'zh-CN';
      utterance.rate = options?.rate ?? (item.lang === 'zh' ? 0.85 : 0.9);

      const voice = this.pickVoice(item.lang);
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onend = () => {
        if (myToken !== this.sequenceToken) return;
        setTimeout(() => playAt(idx + 1), 320);
      };

      utterance.onerror = (ev) => {
        if (ev.error === 'interrupted' || ev.error === 'canceled') return;
        if (myToken !== this.sequenceToken) return;
        this.isPlayingSequence = false;
        options?.onError?.('Không thể phát tiếp đoạn hội thoại trên thiết bị này.');
      };

      window.speechSynthesis.speak(utterance);
    };

    playAt(0);
  }
}

export const SpeechService = new SpeechServiceImpl();
