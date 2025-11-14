import { create } from 'zustand';

interface BananaGameState {
  isMuted: boolean;
  audioContext: AudioContext | null;
  
  toggleMute: () => void;
  playJumpSound: () => void;
  playHitSound: () => void;
  playCoinSound: () => void;
}

export const useBananaGame = create<BananaGameState>((set, get) => ({
  isMuted: false,
  audioContext: null,

  toggleMute: () => {
    set((state) => ({ isMuted: !state.isMuted }));
    console.log(`Sound ${!get().isMuted ? 'muted' : 'unmuted'}`);
  },

  playJumpSound: () => {
    const { isMuted } = get();
    if (isMuted) return;

    try {
      const ctx = get().audioContext || new AudioContext();
      if (!get().audioContext) {
        set({ audioContext: ctx });
      }

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.setValueAtTime(400, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.1);
    } catch (error) {
      console.log('Audio playback prevented:', error);
    }
  },

  playHitSound: () => {
    const { isMuted } = get();
    if (isMuted) return;

    try {
      const ctx = get().audioContext || new AudioContext();
      if (!get().audioContext) {
        set({ audioContext: ctx });
      }

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(100, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.3);

      gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.3);
    } catch (error) {
      console.log('Audio playback prevented:', error);
    }
  },

  playCoinSound: () => {
    const { isMuted } = get();
    if (isMuted) return;

    try {
      const ctx = get().audioContext || new AudioContext();
      if (!get().audioContext) {
        set({ audioContext: ctx });
      }

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.setValueAtTime(800, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.1);
    } catch (error) {
      console.log('Audio playback prevented:', error);
    }
  }
}));
