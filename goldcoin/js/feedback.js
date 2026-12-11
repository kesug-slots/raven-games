import { data, audioContext, setAudioContext } from './state.js';

export function toast(message) {
  const element = document.getElementById('toast');
  if (!element) return;
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove('show'), 2200);
}

export function haptic() {
  if (data.settings.vibe && navigator.vibrate) {
    try { navigator.vibrate(9); } catch { /* Haptics are optional. */ }
  }
}

export function sound() {
  if (!data.settings.sound) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    let context = audioContext;
    if (!context || context.state === 'closed') {
      context = new AudioContextClass();
      setAudioContext(context);
    }
    if (context.state === 'suspended') context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 620;
    gain.gain.value = 0.025;
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08);
    oscillator.stop(context.currentTime + 0.09);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  } catch { /* Audio is optional and may be blocked until user input. */ }
}
