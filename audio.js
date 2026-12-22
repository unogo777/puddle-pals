// Puddle Pals • Web Audio effects and English narration.
(() => {
  'use strict';

  let context, output, speaking;
  let sound = true, voice = true, foot = false;

  function unlock() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!context || context.state === 'closed') {
        context = new Audio();
        output = context.createGain();
        output.gain.value = sound ? 0.65 : 0;
        output.connect(context.destination);
      }
      if (context.state !== 'running') context.resume()?.catch(() => {});
    } catch (_) { /* Play silently when audio is restricted. */ }
  }

  function setSound(enabled) {
    sound = !!enabled;
    if (output) output.gain.setTargetAtTime(sound ? 0.65 : 0, context.currentTime, 0.008);
  }

  function effect(name) {
    if (!sound || !context || context.state === 'closed') return;
    try {
      const now = context.currentTime + 0.005;
      function play(source, delay, length, volume) {
        const t = now + delay;
        const env = context.createGain();
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(volume, t + 0.007);
        env.gain.exponentialRampToValueAtTime(0.0001, t + length);
        source.connect(env);
        env.connect(output);
        source.start(t);
        source.stop(t + length + 0.01);
      }
      function note(hz, delay, length, volume, end = hz, wave = 'sine') {
        const osc = context.createOscillator();
        osc.type = wave;
        osc.frequency.setValueAtTime(hz, now + delay);
        osc.frequency.exponentialRampToValueAtTime(end, now + delay + length * 0.65);
        play(osc, delay, length, volume);
      }
      function bells(pitches, beat) {
        pitches.forEach((hz, i) => {
          if (!hz) return;
          const t = beat * i;
          note(hz, t, 0.52, 0.19);
          note(hz * 2.01, t, 0.22, 0.047);
        });
      }
      switch (name) {
        case 'tap': note(510, 0, 0.11, 0.16, 340); break;
        case 'pop': note(360, 0, 0.18, 0.21, 880); break;
        case 'step':
          foot = !foot;
          note(foot ? 280 : 330, 0, 0.17, 0.21, foot ? 460 : 550);
          break;
        case 'roll':
          [0, 0.05, 0.11, 0.18, 0.27, 0.39, 0.55].forEach((t, i) => {
            note(410 + Math.random() * 290, t, 0.085, 0.23, 145, 'triangle');
            note(165, t, 0.105, i === 6 ? 0.23 : 0.12, 85);
          });
          break;
        case 'splash': {
          // Soft rush of water, followed by three rising bubbles.
          const spray = context.createBufferSource();
          const rate = context.sampleRate;
          spray.buffer = context.createBuffer(1, Math.ceil(rate * 0.42), rate);
          const samples = spray.buffer.getChannelData(0);
          let last = 0;
          for (let i = 0; i < samples.length; i++) {
            last = last * 0.78 + (Math.random() - 0.5) * 0.42;
            samples[i] = last;
          }
          play(spray, 0, 0.42, 0.48);
          [210, 345, 510].forEach((hz, i) => note(hz, 0.045 + i * 0.085, 0.2, 0.2, hz * 2.2));
          break;
        }
        case 'star': bells([784, 1047, 1319], 0.075); break;
        case 'retry':
          note(392, 0, 0.23, 0.13, 360);
          note(440, 0.14, 0.32, 0.14, 495);
          break;
        case 'correct': bells([523, 659, 784, 1047], 0.095); break;
        case 'start': bells([392, 523, 659, 0, 784], 0.1); break;
        case 'finish':
          bells([523, 659, 784, 1047, 0, 880, 784, 0, 659, 784, 1047], 0.125);
          [262, 330, 392].forEach(hz => note(hz, 1.25, 0.83, 0.09, hz, 'triangle'));
          break;
      }
    } catch (_) { /* Audio errors must never interrupt a turn. */ }
  }

  let narrationId = 0, source;
  function voiceAvailable() {
    if (window.PuddleClips && (window.AudioContext || window.webkitAudioContext)) return true;
    try {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return false;
      // Some browsers populate their voice list only after the first request.
      const voices = window.speechSynthesis.getVoices();
      return !voices.length || voices.some(v => /^en([-_]|$)/i.test(v.lang));
    } catch (_) { return false; }
  }

  function stopSpeech() {
    narrationId++;
    if (source) {
      try { source.stop(); } catch (_) {}
      source = null;
    }
    try { window.speechSynthesis?.cancel(); } catch (_) {}
    speaking = null;
  }

  function setVoice(enabled) {
    voice = !!enabled;
    if (!voice) stopSpeech();
  }

  // Some devices have no offline English voice. Play the recorded prompt
  // in that case and keep the choices visible in their shuffled order.
  async function playClips(lines, id) {
    try {
      for (const line of lines) {
        const clip = window.PuddleClips?.[line];
        if (!clip || id !== narrationId || !context) continue;
        // The single-file edition embeds all audio. Pages loads only the
        // individual clips needed on devices without an English voice.
        const bytes = clip.startsWith('clips/')
          ? await (await fetch(clip)).arrayBuffer()
          : Uint8Array.from(atob(clip), ch => ch.charCodeAt(0)).buffer;
        if (id !== narrationId) return;
        const buffer = await context.decodeAudioData(bytes);
        if (id !== narrationId) return;
        source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(output);
        const done = new Promise(resolve => { source.onended = resolve; });
        source.start();
        await done;
        if (id !== narrationId) return;
        source = null;
      }
    } catch (_) { /* Gameplay is independent of audio. */ }
  }

  function speak(text, lines = [text]) {
    if (!text || !voice || !sound || !voiceAvailable()) return;
    stopSpeech();
    const id = narrationId;
    try {
      const synth = window.speechSynthesis;
      const english = synth?.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang) && v.localService) || [];
      if (!english.length) { playClips(lines, id); return; }
      const line = new window.SpeechSynthesisUtterance(String(text));
      const preferred = english.find(v => v.default) || english[0];
      if (preferred) line.voice = preferred;
      line.lang = preferred?.lang || 'en-US';
      line.rate = 0.88;
      line.pitch = 1.04;
      // Retain the utterance until it finishes, including on mobile browsers.
      speaking = line;
      line.onend = () => { if (speaking === line) speaking = null; };
      line.onerror = () => { if (id === narrationId) playClips(lines, id); };
      synth.speak(line);
    } catch (_) { speaking = null; playClips(lines, id); }
  }

  window.PuddleAudio = {unlock, effect, speak, stopSpeech, setSound, setVoice, voiceAvailable};
})();
