const AudioSystem = (() => {
  let ctx = null;
  let musicGain = null;
  let sfxGain = null;
  let masterGain = null;
  let musicPlaying = false;
  let musicInterval = null;
  let muted = false;

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.15;
    musicGain.connect(masterGain);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.3;
    sfxGain.connect(masterGain);
  }

  function playNote(freq, duration, type = 'square', gainNode = sfxGain, startTime = 0) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0.5, ctx.currentTime + startTime);
    env.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startTime + duration);
    osc.connect(env);
    env.connect(gainNode);
    osc.start(ctx.currentTime + startTime);
    osc.stop(ctx.currentTime + startTime + duration);
  }

  function playStep() {
    playNote(800, 0.05, 'square');
  }

  function playJump() {
    playNote(300, 0.08, 'square');
    playNote(500, 0.08, 'square', sfxGain, 0.05);
    playNote(700, 0.1, 'square', sfxGain, 0.1);
  }

  function playLand() {
    playNote(200, 0.06, 'triangle');
  }

  function playCollect() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => playNote(n, 0.15, 'square', sfxGain, i * 0.1));
  }

  function playNear() {
    playNote(880, 0.08, 'triangle');
    playNote(1100, 0.08, 'triangle', sfxGain, 0.08);
  }

  function playStart() {
    const notes = [262, 330, 392, 523];
    notes.forEach((n, i) => playNote(n, 0.2, 'square', sfxGain, i * 0.15));
  }

  function playComplete() {
    const melody = [523, 659, 784, 1047, 784, 1047, 1319];
    melody.forEach((n, i) => playNote(n, 0.25, 'square', sfxGain, i * 0.18));
  }

  function startMusic() {
    if (musicPlaying || !ctx) return;
    musicPlaying = true;

    const melody = [
      392, 440, 523, 440, 392, 330, 392, 330,
      262, 330, 392, 523, 440, 392, 330, 262,
      392, 440, 523, 587, 523, 440, 392, 330,
      262, 330, 392, 330, 262, 220, 262, 294
    ];
    let index = 0;

    function playNext() {
      if (!musicPlaying) return;
      playNote(melody[index % melody.length], 0.3, 'square', musicGain);
      index++;
    }

    musicInterval = setInterval(playNext, 400);
    playNext();
  }

  function stopMusic() {
    musicPlaying = false;
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
  }

  function toggleMute() {
    muted = !muted;
    if (masterGain) {
      masterGain.gain.value = muted ? 0 : 1;
    }
    return muted;
  }

  function isMuted() { return muted; }

  return { init, playStep, playJump, playLand, playCollect, playNear, playStart, playComplete, startMusic, stopMusic, toggleMute, isMuted };
})();
