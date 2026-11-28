export interface SpeechRecognitionResultPayload {
  transcript: string;
  isFinal: boolean;
  confidence: number;
}

export interface SpeechCallbacks {
  onResult: (payload: SpeechRecognitionResultPayload) => void;
  onAudioLevel?: (level: number, highBackgroundNoise: boolean) => void;
  onError?: (errorCode: string, friendlyMessage: string) => void;
  onEnd?: () => void;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string; confidence: number };
    };
  };
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export class VoiceSessionController {
  private recognition: SpeechRecognitionLike | null = null;
  private mediaStream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private rafId: number | null = null;
  private highNoiseFrames = 0;
  private backgroundNoiseHigh = false;
  private stoppedManually = false;

  async start(locale: string, callbacks: SpeechCallbacks): Promise<boolean> {
    this.stop();
    this.stoppedManually = false;
    this.highNoiseFrames = 0;
    this.backgroundNoiseHigh = false;

    // 1. Start noise-suppressed audio level monitoring if microphone API is available
    if (
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function'
    ) {
      try {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        this.startAudioMeter(this.mediaStream, callbacks.onAudioLevel);
      } catch {
        // Ignore mic meter failure here; SpeechRecognition will report permission error if denied
      }
    }

    // 2. Start Web Speech API recognition
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      this.cleanupAudio();
      callbacks.onError?.(
        'unsupported',
        'Live voice recognition is not supported in this browser. Please type below or use Chrome/Edge/Android.'
      );
      return false;
    }

    const rec = new Ctor();
    rec.lang = locale;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 2;

    rec.onresult = (event) => {
      let interim = '';
      let finalTranscript = '';
      let confidence = 0.85;

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        const alt = res[0];
        if (res.isFinal) {
          finalTranscript += alt.transcript;
          if (typeof alt.confidence === 'number' && alt.confidence > 0) {
            confidence = alt.confidence;
          }
        } else {
          interim += alt.transcript;
        }
      }

      if (finalTranscript.trim()) {
        callbacks.onResult({
          transcript: finalTranscript.trim(),
          isFinal: true,
          confidence,
        });
      } else if (interim.trim()) {
        callbacks.onResult({
          transcript: interim.trim(),
          isFinal: false,
          confidence: 0.7,
        });
      }
    };

    rec.onerror = (event) => {
      if (this.stoppedManually && event.error === 'aborted') return;
      const messages: Record<string, string> = {
        'not-allowed':
          'Microphone permission was denied. Please allow mic access or type your message below.',
        'no-speech':
          'I did not hear any voice. Tap the mic and speak clearly, or type below.',
        'audio-capture':
          'No working microphone was detected on this device. You can type below instead.',
        network:
          'Speech recognition needs an internet connection in this browser. You can still type below — your progress is saved locally.',
      };
      callbacks.onError?.(
        event.error,
        messages[event.error] ??
          'Could not understand voice clearly. Please speak slowly or type below.'
      );
    };

    rec.onend = () => {
      this.cleanupAudio();
      callbacks.onEnd?.();
    };

    try {
      this.recognition = rec;
      rec.start();
      return true;
    } catch {
      this.cleanupAudio();
      callbacks.onError?.(
        'start-failed',
        'Could not start the microphone right now. Please try again or type below.'
      );
      return false;
    }
  }

  get isNoiseDetected(): boolean {
    return this.backgroundNoiseHigh;
  }

  stop(): void {
    this.stoppedManually = true;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore stop errors if already ended
      }
      this.recognition = null;
    }
    this.cleanupAudio();
  }

  private startAudioMeter(
    stream: MediaStream,
    onAudioLevel?: (level: number, highBackgroundNoise: boolean) => void
  ): void {
    const AudioContextCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor || !onAudioLevel) return;

    try {
      this.audioCtx = new AudioContextCtor();
      const source = this.audioCtx.createMediaStreamSource(stream);
      const analyser = this.audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!this.audioCtx) return;
        analyser.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i += 1) {
          const centered = (data[i] - 128) / 128;
          sumSq += centered * centered;
        }
        const rms = Math.sqrt(sumSq / data.length);
        const normalizedLevel = Math.min(1, rms * 4.5);

        if (rms > 0.14) {
          this.highNoiseFrames += 1;
        } else {
          this.highNoiseFrames = Math.max(0, this.highNoiseFrames - 1);
        }
        if (this.highNoiseFrames > 28) {
          this.backgroundNoiseHigh = true;
        }

        onAudioLevel(normalizedLevel, this.backgroundNoiseHigh);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    } catch {
      // Ignore Web Audio failures
    }
  }

  private cleanupAudio(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  locale: string
): SpeechSynthesisVoice | undefined {
  const exact = voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase());
  if (exact) return exact;

  const langPrefix = locale.split('-')[0].toLowerCase();
  const prefixMatch = voices.find((v) =>
    v.lang.toLowerCase().startsWith(`${langPrefix}-`)
  );
  if (prefixMatch) return prefixMatch;

  // Fallback to Indian Hindi or Indian English voice before generic default
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ??
    voices.find((v) => v.lang.toLowerCase() === 'hi-in')
  );
}

export function speakText(
  text: string,
  locale: string,
  callbacks?: { onStart?: () => void; onEnd?: () => void }
): void {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    callbacks?.onEnd?.();
    return;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  // Split into sentence chunks so long scheme guides do not get cut off by browser TTS timeouts
  const chunks = text
    .split(/(?<=[.!?।])\s+/)
    .map((c) => c.trim())
    .filter(Boolean);

  if (chunks.length === 0) {
    callbacks?.onEnd?.();
    return;
  }

  const voices = synth.getVoices();
  const selectedVoice = pickBestVoice(voices, locale);

  callbacks?.onStart?.();

  chunks.forEach((chunk, index) => {
    const utter = new SpeechSynthesisUtterance(chunk);
    utter.lang = selectedVoice?.lang ?? locale;
    if (selectedVoice) utter.voice = selectedVoice;
    utter.rate = 0.96; // Slightly patient speaking pace for clarity
    utter.pitch = 1;

    if (index === chunks.length - 1) {
      utter.onend = () => callbacks?.onEnd?.();
      utter.onerror = () => callbacks?.onEnd?.();
    }
    synth.speak(utter);
  });
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}
