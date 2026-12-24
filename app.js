(() => {
  'use strict';

  // --- Synthesized Web Audio Effects (zero external audio dependencies) ---
  class SoundEngine {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    init() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
    }

    tone(freq, duration = 0.08, type = 'sine', gainVal = 0.12, delay = 0) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    shutter() {
      this.tone(920, 0.04, 'triangle', 0.18, 0);
      this.tone(420, 0.06, 'square', 0.1, 0.045);
    }

    ding() {
      this.tone(587.33, 0.12, 'sine', 0.14, 0);
      this.tone(880, 0.24, 'sine', 0.16, 0.09);
    }

    tease() {
      this.tone(320, 0.1, 'triangle', 0.1, 0);
      this.tone(260, 0.14, 'triangle', 0.1, 0.09);
    }

    tick(pitch = 640, vol = 0.09) {
      this.tone(pitch, 0.032, 'triangle', vol, 0);
    }

    sigh() {
      this.tone(392, 0.18, 'sine', 0.1, 0);
      this.tone(349.23, 0.32, 'sine', 0.1, 0.16);
    }

    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        this.tone(n, 0.36, 'triangle', 0.16, idx * 0.09);
      });
    }
  }

  const sfx = new SoundEngine();

  // --- Reliable Happy Birthday Music-Box BGM (16-bit PCM WAV <audio loop> for iOS/WeChat/Android) ---
  // Uses HTML5 <audio> media channel (+ navigator.audioSession = 'playback') so it plays reliably
  // even when iPhone silent switch is on, auto-plays in WeChat via WeixinJSBridgeReady, retries across
  // click/touchend/pointerup if browser blocks initial autoplay, and recovers after camera permission dialogs.
  function buildHappyBirthdayWavUrl() {
    const sampleRate = 22050;
    const beat = 0.43; // warm gentle music-box tempo
    const P = {
      F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
    };

    // Melody + warm music-box accompaniment chords
    const score = [
      // Phrase 1: 祝你生日快乐
      { m: 'G4', d: 0.72 },
      { m: 'G4', d: 0.28 },
      { m: 'A4', d: 1.0, c: ['C4', 'E4'] },
      { m: 'G4', d: 1.0 },
      { m: 'C5', d: 1.0, c: ['E4'] },
      { m: 'B4', d: 2.0, c: ['G3', 'D4'] },
      // Phrase 2: 祝你生日快乐
      { m: 'G4', d: 0.72 },
      { m: 'G4', d: 0.28 },
      { m: 'A4', d: 1.0, c: ['G3', 'F4'] },
      { m: 'G4', d: 1.0 },
      { m: 'D5', d: 1.0, c: ['F4'] },
      { m: 'C5', d: 2.0, c: ['C4', 'E4'] },
      // Phrase 3: 祝你生日快乐
      { m: 'G4', d: 0.72 },
      { m: 'G4', d: 0.28 },
      { m: 'G5', d: 1.0, c: ['C4', 'E4'] },
      { m: 'E5', d: 1.0 },
      { m: 'C5', d: 1.0, c: ['F3', 'C4'] },
      { m: 'B4', d: 1.0 },
      { m: 'A4', d: 2.0, c: ['F3', 'C4', 'F4'] },
      // Phrase 4: 祝你生日快乐
      { m: 'F5', d: 0.72 },
      { m: 'F5', d: 0.28 },
      { m: 'E5', d: 1.0, c: ['C4', 'G4'] },
      { m: 'C5', d: 1.0 },
      { m: 'D5', d: 1.0, c: ['G3', 'B3', 'F4'] },
      { m: 'C5', d: 2.6, c: ['C4', 'E4', 'G4'] }
    ];

    const totalBeats = score.reduce((acc, item) => acc + item.d, 0) + 1.4;
    const totalSamples = Math.ceil(totalBeats * beat * sampleRate);
    const pcm = new Float32Array(totalSamples);
    const TWO_PI = Math.PI * 2;

    function addBellNote(freq, startSec, ringSec, amp) {
      const iStart = Math.floor(startSec * sampleRate);
      const iEnd = Math.min(totalSamples, iStart + Math.floor(ringSec * sampleRate));
      const attackSamples = Math.max(1, Math.floor(0.008 * sampleRate));
      for (let i = iStart; i < iEnd; i++) {
        const localIdx = i - iStart;
        const t = localIdx / sampleRate;
        const attack = localIdx < attackSamples ? localIdx / attackSamples : 1;
        // Celesta / music-box harmonic envelope
        const env1 = Math.exp(-t * 2.6);
        const env2 = Math.exp(-t * 5.8);
        const env3 = Math.exp(-t * 9.5);
        const wave =
          0.70 * Math.sin(TWO_PI * freq * t) * env1 +
          0.21 * Math.sin(TWO_PI * freq * 2 * t) * env2 +
          0.09 * Math.sin(TWO_PI * freq * 3 * t) * env3;
        pcm[i] += amp * attack * wave;
      }
    }

    let cursorSec = 0.06;
    for (const step of score) {
      const durSec = step.d * beat;
      addBellNote(P[step.m], cursorSec, Math.max(durSec * 1.45, 0.55), 0.34);
      if (step.c) {
        step.c.forEach((cn, idx) => {
          addBellNote(P[cn], cursorSec + idx * 0.018, Math.max(durSec * 1.6, 0.8), 0.12);
        });
      }
      cursorSec += durSec;
    }

    // Encode 16-bit mono RIFF WAVE
    const dataBytes = totalSamples * 2;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true);  // PCM format
    view.setUint16(22, 1, true);  // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataBytes, true);

    let offset = 44;
    for (let i = 0; i < totalSamples; i++) {
      const s = Math.max(-0.98, Math.min(0.98, pcm[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }

    return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  }

  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
      navigator.audioSession.type = 'playback';
    }
  } catch (_e) {}

  const bgmAudio = new Audio();
  bgmAudio.preload = 'auto';
  bgmAudio.loop = true;
  bgmAudio.volume = 0.72;
  bgmAudio.setAttribute('playsinline', '');
  bgmAudio.setAttribute('webkit-playsinline', '');
  bgmAudio.src = buildHappyBirthdayWavUrl();

  const bgmBtn = document.getElementById('btn-bgm');
  const bgmHint = document.getElementById('bgm-unlock-hint');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const soundIcon = document.getElementById('sound-icon');

  let userMutedBgm = false;
  let bgmPlaying = false;
  let unlockListenersActive = false;

  function syncAudioUi() {
    const active = !userMutedBgm && !bgmAudio.paused;
    bgmPlaying = active;
    if (bgmBtn) {
      bgmBtn.textContent = userMutedBgm ? '🔇' : '🎵';
      bgmBtn.classList.toggle('is-playing', active);
    }
    if (soundIcon) {
      soundIcon.textContent = userMutedBgm ? '✕ 静音' : '♪ 生日歌开';
    }
    if (bgmHint) {
      bgmHint.hidden = userMutedBgm || active;
    }
  }

  bgmAudio.addEventListener('play', syncAudioUi);
  bgmAudio.addEventListener('playing', () => {
    syncAudioUi();
    removeUnlockListeners();
  });
  bgmAudio.addEventListener('pause', syncAudioUi);

  async function tryPlayBgm() {
    if (userMutedBgm) {
      syncAudioUi();
      return false;
    }
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch (_e) {}
    sfx.init();
    try {
      await bgmAudio.play();
      syncAudioUi();
      if (!bgmAudio.paused) {
        removeUnlockListeners();
        return true;
      }
    } catch (_err) {
      // Browser blocked un-interacted autoplay: show gentle tap hint & keep gesture unlock active
      if (bgmHint && !userMutedBgm) bgmHint.hidden = false;
      installUnlockListeners();
    }
    syncAudioUi();
    return false;
  }

  function onUserGestureUnlock() {
    if (userMutedBgm) {
      removeUnlockListeners();
      return;
    }
    if (!bgmAudio.paused) {
      removeUnlockListeners();
      return;
    }
    tryPlayBgm();
  }

  const UNLOCK_EVENTS = ['click', 'touchend', 'pointerup', 'keydown'];
  function installUnlockListeners() {
    if (unlockListenersActive) return;
    unlockListenersActive = true;
    UNLOCK_EVENTS.forEach((evt) => {
      document.addEventListener(evt, onUserGestureUnlock, { capture: true, passive: true });
    });
  }

  function removeUnlockListeners() {
    if (!unlockListenersActive) return;
    unlockListenersActive = false;
    UNLOCK_EVENTS.forEach((evt) => {
      document.removeEventListener(evt, onUserGestureUnlock, { capture: true });
    });
  }

  function toggleAllSound(e) {
    if (e) e.stopPropagation();
    userMutedBgm = !userMutedBgm;
    sfx.enabled = !userMutedBgm;
    if (userMutedBgm) {
      bgmAudio.pause();
      removeUnlockListeners();
      syncAudioUi();
    } else {
      tryPlayBgm();
    }
  }

  if (bgmBtn) bgmBtn.addEventListener('click', toggleAllSound);
  if (bgmHint) bgmHint.addEventListener('click', (e) => {
    e.stopPropagation();
    userMutedBgm = false;
    sfx.enabled = true;
    tryPlayBgm();
  });
  if (btnSoundToggle) btnSoundToggle.addEventListener('click', toggleAllSound);

  // Auto-start immediately on open where supported + WeChat WeixinJSBridgeReady hook
  installUnlockListeners();
  tryPlayBgm();
  document.addEventListener('WeixinJSBridgeReady', () => { tryPlayBgm(); }, false);
  if (typeof window.WeixinJSBridge === 'object' && window.WeixinJSBridge.invoke) {
    try { window.WeixinJSBridge.invoke('getNetworkType', {}, () => { tryPlayBgm(); }); } catch (_e) {}
  }
  window.addEventListener('pageshow', () => { if (!userMutedBgm && bgmAudio.paused) tryPlayBgm(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !userMutedBgm && bgmAudio.paused) {
      tryPlayBgm();
    }
  });

  // --- Confetti & Rose Petals Canvas Particle System ---
  const confettiCanvas = document.getElementById('confetti-canvas');
  const cCtx = confettiCanvas.getContext('2d');
  let particles = [];
  let confettiAnimating = false;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function launchCelebration(count = 110) {
    const palette = ['#D93B52', '#F2C15E', '#E88396', '#C6923A', '#FAD4D8', '#FFF1C9'];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: window.innerWidth * (0.15 + Math.random() * 0.7),
        y: window.innerHeight * 0.35 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 11,
        vy: -6 - Math.random() * 9,
        size: 6 + Math.random() * 6,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        gravity: 0.22 + Math.random() * 0.08,
        alpha: 1,
        isPetal: i % 3 === 0
      });
    }
    if (!confettiAnimating) {
      confettiAnimating = true;
      requestAnimationFrame(stepConfetti);
    }
  }

  function stepConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter((p) => p.alpha > 0.04 && p.y < confettiCanvas.height + 30);

    for (const p of particles) {
      p.x += p.vx;
      p.vy += p.gravity;
      p.y += p.vy;
      p.vx *= 0.988;
      p.rot += p.vRot;
      if (p.y > confettiCanvas.height * 0.75) {
        p.alpha -= 0.022;
      }

      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.alpha);
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.fillStyle = p.color;
      if (p.isPetal) {
        cCtx.beginPath();
        cCtx.ellipse(0, 0, p.size * 0.75, p.size * 0.45, 0, 0, Math.PI * 2);
        cCtx.fill();
      } else {
        cCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      }
      cCtx.restore();
    }

    if (particles.length > 0) {
      requestAnimationFrame(stepConfetti);
    } else {
      confettiAnimating = false;
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // --- Navigation & Stepper State ---
  const stages = {
    welcome: document.getElementById('stage-welcome'),
    photo: document.getElementById('stage-photo'),
    iq: document.getElementById('stage-iq'),
    lottery: document.getElementById('stage-lottery')
  };

  const stepNavs = [
    document.getElementById('step-nav-1'),
    document.getElementById('step-nav-2'),
    document.getElementById('step-nav-3')
  ];
  const stepLines = [
    document.getElementById('step-line-1'),
    document.getElementById('step-line-2')
  ];

  function showStage(key, activeStepIndex) {
    Object.entries(stages).forEach(([k, el]) => {
      if (k === key) {
        el.hidden = false;
        el.classList.add('active');
      } else {
        el.hidden = true;
        el.classList.remove('active');
      }
    });

    stepNavs.forEach((nav, idx) => {
      if (activeStepIndex < 0) {
        nav.dataset.state = 'upcoming';
      } else if (idx < activeStepIndex) {
        nav.dataset.state = 'done';
        nav.querySelector('.step-num').textContent = '✓';
      } else if (idx === activeStepIndex) {
        nav.dataset.state = 'active';
        nav.querySelector('.step-num').textContent = `0${idx + 1}`;
      } else {
        nav.dataset.state = 'upcoming';
        nav.querySelector('.step-num').textContent = `0${idx + 1}`;
      }
    });

    stepLines.forEach((line, idx) => {
      line.classList.toggle('done', idx < activeStepIndex);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- STAGE 0 -> STAGE 1 (real phone camera, file-capture fallback) ---
  const cameraVideo = document.getElementById('camera-video');
  const cameraCanvas = document.getElementById('camera-canvas');
  const cameraFileInput = document.getElementById('camera-file-input');
  const cameraPortrait = document.getElementById('camera-portrait');
  let cameraStream = null;
  let cameraReady = false;

  function stopCameraStream() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    cameraReady = false;
    if (cameraVideo) { cameraVideo.classList.remove('is-live'); cameraVideo.srcObject = null; cameraVideo.hidden = true; }
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' }, audio: false
      });
      cameraVideo.srcObject = cameraStream;
      cameraVideo.hidden = false;
      await cameraVideo.play();
      // Wait until real frames are flowing before showing/detecting.
      await new Promise((resolve) => {
        if (cameraVideo.videoWidth > 0 && cameraVideo.readyState >= 2) return resolve();
        cameraVideo.onloadeddata = () => resolve();
        setTimeout(resolve, 3000);
      });
      cameraReady = cameraVideo.videoWidth > 0;
      if (cameraReady) {
        cameraVideo.classList.add('is-live');
        const portrait = document.getElementById('camera-portrait');
        if (portrait) portrait.style.visibility = 'hidden';
      }
      if (cameraReady) {
        document.getElementById('hud-sensor-status').textContent = `前置摄像头已开启 · 已锁定${window.__cfgName || '寿星'}`;
        document.getElementById('photo-instruction').textContent = '对准镜头甜甜一笑，点击快门拍照完成采样';
      }
      return cameraReady;
    } catch (e) {
      cameraReady = false;
      return false;
    } finally {
      // Mobile OS camera permission dialog often pauses audio; automatically resume Happy Birthday BGM
      if (!userMutedBgm && bgmAudio.paused) {
        setTimeout(() => { if (!userMutedBgm && bgmAudio.paused) tryPlayBgm(); }, 120);
      }
    }
  }

  let faceAligned = false;
  let aligning = false;
  function runFaceAlignment() {
    if (aligning || faceAligned) return;
    aligning = true;
    const reticle = document.getElementById('face-reticle');
    const status = document.getElementById('scan-status-text');
    const hud = document.getElementById('hud-sensor-status');
    const instruction = document.getElementById('photo-instruction');
    const btn = document.getElementById('btn-take-photo');
    const caption = btn.querySelector('.shutter-caption');
    const prog = document.getElementById('align-progress');
    const bar = document.getElementById('align-progress-bar');
    btn.disabled = true;
    if (caption) caption.textContent = '正在检测人脸对齐…';
    reticle.classList.add('aligning');
    prog.hidden = false;
    const steps = [
      [0, '正在寻找人脸…请把脸放进取景框圆圈里', '人脸检测中…'],
      [1200, '已检测到人脸，正在对齐五官…', '已检测到人脸'],
      [2400, '脸部位置不错，保持不动，正在校准光线…', '对齐校准中…'],
      [3600, '即将对齐，甜甜一笑保持住…', '马上对齐啦'],
      [5000, '✓ 人脸已对齐！可以点快门拍照了', '✓ 人脸已对齐']
    ];
    const t0 = Date.now();
    steps.forEach(([ms, text, hudText]) => setTimeout(() => {
      status.textContent = text; hud.textContent = hudText;
      instruction.textContent = text;
      if (ms >= 5000) {
        faceAligned = true; aligning = false;
        reticle.classList.remove('aligning'); reticle.classList.add('aligned');
        btn.disabled = false;
        if (caption) caption.textContent = '人脸已对齐，点击快门拍照';
        if (navigator.vibrate) navigator.vibrate(40);
        sfx.ding();
      }
    }, ms));
    const timer = setInterval(() => {
      const pct = Math.min(100, (Date.now() - t0) / 50);
      bar.style.width = pct + '%';
      if (pct >= 100) clearInterval(timer);
    }, 100);
  }

  document.getElementById('btn-start-surprise').addEventListener('click', () => {
    sfx.init();
    sfx.ding();
    showStage('photo', 0);
    // Step 1: wait for the user to tap "开启摄像头" and grant permission.
    // No detection runs before the camera is on and a face is in frame.
    const btn = document.getElementById('btn-take-photo');
    btn.disabled = true;
    btn.querySelector('.shutter-caption').textContent = '先开启摄像头';
    document.getElementById('photo-instruction').textContent = '点击下方「开启摄像头」，允许使用前置摄像头';
    document.getElementById('scan-status-text').textContent = '等待开启摄像头…';
    document.getElementById('hud-sensor-status').textContent = '摄像头未开启';
  });

  // Step 2: user taps -> browser permission prompt -> live preview.
  // Step 3: user taps again -> 5s face-alignment detection.
  document.getElementById('btn-enable-camera').addEventListener('click', async (ev) => {
    const enableBtn = ev.currentTarget;
    if (!cameraReady) {
      enableBtn.disabled = true;
      enableBtn.textContent = '正在请求摄像头授权…';
      document.getElementById('photo-instruction').textContent = '请在弹窗里点「允许」使用摄像头';
      const ok = await startCamera();
      enableBtn.disabled = false;
      if (ok) {
        // Face is now live in the viewfinder: only now start detection.
        enableBtn.hidden = true;
        document.getElementById('photo-instruction').textContent = '摄像头已开启，把脸放进圆圈里，正在开始人脸检测…';
        document.getElementById('scan-status-text').textContent = '已看到人脸画面 · 开始检测';
        document.getElementById('hud-sensor-status').textContent = '前置摄像头已开启';
        setTimeout(runFaceAlignment, 800);
      } else {
        enableBtn.textContent = '用手机相机拍照';
        document.getElementById('photo-instruction').textContent = '摄像头没开成，点下方用手机相机拍照';
        document.getElementById('scan-status-text').textContent = '摄像头授权未通过';
        enableBtn.onclick = () => document.getElementById('camera-file-input').click();
      }
      return;
    }
  });

  // --- STAGE 1: Real Camera Beauty Assessment -> 98 Score ---
  const cameraFrame = document.getElementById('camera-frame');
  const shutterFlash = document.getElementById('shutter-flash');
  const scanBeam = document.getElementById('scan-beam');
  const scanStatusText = document.getElementById('scan-status-text');
  const hudSensorStatus = document.getElementById('hud-sensor-status');
  const photoActionArea = document.getElementById('photo-action-area');
  const beautyReport = document.getElementById('beauty-report');
  const beautyScoreNum = document.getElementById('beauty-score-num');
  const photoInstruction = document.getElementById('photo-instruction');

  let photoTaken = false;

  function finishCapture() {
    if (photoTaken) return;
    photoTaken = true;
    sfx.shutter();
    if (navigator.vibrate) navigator.vibrate(35);
    cameraFrame.classList.add('captured');
    shutterFlash.classList.add('fire');
    photoActionArea.hidden = true;
    scanBeam.hidden = false;
    photoInstruction.textContent = '照片已定格，正在进行高精度颜值测算...';
    const scanSteps = [
      '正在扫描五官精致度与笑容甜度...',
      '卧蚕弯度 99.8% · 眼神心动值持续飙升...',
      '警告：检测到仙女级美貌，即将突破量程！'
    ];
    scanStatusText.textContent = scanSteps[0];
    setTimeout(() => { sfx.tick(780, 0.08); scanStatusText.textContent = scanSteps[1]; }, 680);
    setTimeout(() => { sfx.tick(940, 0.09); scanStatusText.textContent = scanSteps[2]; }, 1360);
    setTimeout(() => {
      scanBeam.hidden = true;
      hudSensorStatus.textContent = '颜值鉴定完成 · 98 分认证';
      scanStatusText.textContent = '采样定格成功 · 击败全网 99.99% 人类';
      photoInstruction.textContent = `恭喜通过第一关${window.__cfgName || '寿星'}颜值核验！`;
      beautyReport.hidden = false;
      sfx.ding();
      animateScoreTo98();
    }, 2050);
  }

  cameraFileInput.addEventListener('change', () => {
    const file = cameraFileInput.files && cameraFileInput.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    cameraPortrait.src = url; cameraPortrait.style.visibility = 'visible';
    stopCameraStream();
    faceAligned = false;
    runFaceAlignment();
    setTimeout(finishCapture, 5200);
  });

  document.getElementById('btn-take-photo').addEventListener('click', async () => {
    if (photoTaken) return;
    if (!cameraReady || !faceAligned) return;
    const w = cameraVideo.videoWidth, h = cameraVideo.videoHeight;
    if (w && h) {
      cameraCanvas.width = w; cameraCanvas.height = h;
      const ctx = cameraCanvas.getContext('2d');
      ctx.translate(w, 0); ctx.scale(-1, 1);
      ctx.drawImage(cameraVideo, 0, 0, w, h);
      cameraPortrait.src = cameraCanvas.toDataURL('image/jpeg', 0.92); cameraPortrait.style.visibility = 'visible';
    }
    stopCameraStream();
    finishCapture();
  });

  function animateScoreTo98() {
    const target = 98;
    const duration = 850;
    const start = performance.now();

    function tick(now) {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = Math.round(eased * target);
      beautyScoreNum.textContent = String(current);
      if (elapsed < 1) {
        requestAnimationFrame(tick);
      } else {
        beautyScoreNum.textContent = '98';
      }
    }
    requestAnimationFrame(tick);
  }

  document.getElementById('btn-to-step2').addEventListener('click', () => {
    stopCameraStream();
    sfx.ding();
    renderQuizQuestion(0);
    showStage('iq', 1);
  });

  // --- STAGE 2: IQ Verification (1+1=?, 2+2=?) ---
  const quizQuestions = [
    {
      tag: '第 1 / 2 题',
      expr: '1 + 1 = ?',
      subhint: '第一道超高难度题：请听题！',
      options: [
        { label: 'A. 1', correct: false, tease: '差一点点！再伸出两根手指头数一数～' },
        { label: 'B. 2', correct: true },
        { label: 'C. 11', correct: false, tease: '噗哈哈脑洞满分！但今天考的是正经算术题哦～' },
        { label: 'D. 问男朋友', correct: false, tease: '男朋友悄悄提示你：答案是 B 选项的 2 哟！' }
      ]
    },
    {
      tag: '第 2 / 2 题',
      expr: '2 + 2 = ?',
      subhint: '最后一题！答对立刻解锁生日大奖转盘',
      options: [
        { label: 'A. 3', correct: false, tease: '哎呀少算了 1 个，两个 2 加起来是几呀小迷糊～' },
        { label: 'B. 4', correct: true },
        { label: 'C. 22', correct: false, tease: '好家伙，又拼一块儿啦！选 B 就过关啦～' },
        { label: 'D. 偏爱你一辈子', correct: false, tease: '嘴这么甜必须加分！再点一下正确答案 4 就可以抽奖啦 ♡' }
      ]
    }
  ];

  const quizStepTag = document.getElementById('quiz-step-tag');
  const mathExpression = document.getElementById('math-expression');
  const mathSubhint = document.getElementById('math-subhint');
  const optionsGrid = document.getElementById('options-grid');
  const quizFeedback = document.getElementById('quiz-feedback');
  const iqQuizBox = document.getElementById('iq-quiz-box');
  const iqReport = document.getElementById('iq-report');
  let quizLocked = false;

  function renderQuizQuestion(qIdx) {
    const q = quizQuestions[qIdx];
    quizLocked = false;
    quizStepTag.textContent = q.tag;
    mathExpression.textContent = q.expr;
    mathSubhint.textContent = q.subhint;
    quizFeedback.textContent = '';
    optionsGrid.innerHTML = '';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `quiz-opt-${idx}`;
      btn.className = 'quiz-option-btn';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => handleQuizAnswer(qIdx, opt, btn));
      optionsGrid.appendChild(btn);
    });
  }

  function handleQuizAnswer(qIdx, opt, btn) {
    if (quizLocked) return;

    if (opt.correct) {
      quizLocked = true;
      btn.classList.add('correct');
      sfx.ding();
      quizFeedback.style.color = 'hsl(38, 68%, 40%)';
      quizFeedback.textContent = qIdx === 0 ? '✓ 回答正确！果然聪明绝顶，请看第二题...' : '✓ 两题全对！智商鉴定满分通过！';

      setTimeout(() => {
        if (qIdx === 0) {
          renderQuizQuestion(1);
        } else {
          iqQuizBox.hidden = true;
          iqReport.hidden = false;
          sfx.fanfare();
        }
      }, 650);
    } else {
      sfx.tease();
      btn.classList.remove('tease');
      void btn.offsetWidth;
      btn.classList.add('tease');
      quizFeedback.style.color = 'var(--rose-primary)';
      quizFeedback.textContent = opt.tease;
    }
  }

  document.getElementById('btn-to-step3').addEventListener('click', () => {
    sfx.ding();
    showStage('lottery', 2);
    drawWheel(currentWheelDeg);
  });

  // --- STAGE 3: 9-Slice Luxury Wheel with Fake-out Stop & Slow Creep to 10888 ---
  // All 9 requested amounts: 18, 28, 38, 58, 188, 588, 1888, 6888, 10888.
  // Ordered around the wheel so 10888 (index 0) is directly flanked by small amounts (18 and 28),
  // and 18 (index 1) is flanked by 38 and 10888!
  let SLICES = [
    { amount: 10888, label: '¥10888', sub: '特等锦鲤', isJackpot: true },
    { amount: 18, label: '¥18', sub: '小幸运' },
    { amount: 38, label: '¥38', sub: '奶茶基金' },
    { amount: 1888, label: '¥1888', sub: '心愿礼金' },
    { amount: 58, label: '¥58', sub: '小确幸' },
    { amount: 6888, label: '¥6888', sub: '宠爱大奖' },
    { amount: 188, label: '¥188', sub: '甜品红包' },
    { amount: 588, label: '¥588', sub: '浪漫礼金' },
    { amount: 28, label: '¥28', sub: '开心红包' }
  ];

  const SLICE_COUNT = SLICES.length; // 9
  const SLICE_DEG = 360 / SLICE_COUNT; // 40 deg

  const wheelCanvas = document.getElementById('lottery-wheel');
  const wCtx = wheelCanvas.getContext('2d');
  const wheelPointer = document.getElementById('wheel-pointer');
  const wheelStage = document.getElementById('wheel-stage');
  const readoutAmount = document.getElementById('readout-amount');
  const suspenseBanner = document.getElementById('suspense-banner');
  const btnSpinWheel = document.getElementById('btn-spin-wheel');

  // Start initially rotated to 180 deg (pointing at ¥58 / ¥6888 side so 10888 is visible at bottom before spinning)
  let currentWheelDeg = 160;
  let spinning = false;
  let lastTickSliceIdx = -1;

  function getActiveSliceIndex(rotationDeg) {
    const norm = (((-rotationDeg) % 360) + 360) % 360;
    return Math.floor(((norm + SLICE_DEG / 2) % 360) / SLICE_DEG);
  }

  function drawWheel(rotationDeg) {
    const dpr = window.devicePixelRatio || 2;
    const cssSize = wheelCanvas.clientWidth || 292;
    const pxSize = Math.round(cssSize * dpr);
    if (wheelCanvas.width !== pxSize || wheelCanvas.height !== pxSize) {
      wheelCanvas.width = pxSize;
      wheelCanvas.height = pxSize;
    }

    const cx = pxSize / 2;
    const cy = pxSize / 2;
    const radius = pxSize / 2 - 2 * dpr;

    wCtx.clearRect(0, 0, pxSize, pxSize);
    const activeIdx = getActiveSliceIndex(rotationDeg);

    for (let i = 0; i < SLICE_COUNT; i++) {
      const slice = SLICES[i];
      const centerDeg = -90 + i * SLICE_DEG + rotationDeg;
      const startRad = ((centerDeg - SLICE_DEG / 2) * Math.PI) / 180;
      const endRad = ((centerDeg + SLICE_DEG / 2) * Math.PI) / 180;

      wCtx.beginPath();
      wCtx.moveTo(cx, cy);
      wCtx.arc(cx, cy, radius, startRad, endRad);
      wCtx.closePath();

      if (slice.isJackpot) {
        const grad = wCtx.createRadialGradient(cx, cy, radius * 0.18, cx, cy, radius);
        grad.addColorStop(0, '#FFF6D6');
        grad.addColorStop(0.55, '#F5CE78');
        grad.addColorStop(1, '#DDA43F');
        wCtx.fillStyle = grad;
      } else if (i % 2 === 1) {
        wCtx.fillStyle = i === activeIdx && spinning ? '#FCE4E7' : '#FFFDF9';
      } else {
        wCtx.fillStyle = i === activeIdx && spinning ? '#FAD9DF' : '#FBECE6';
      }
      wCtx.fill();

      wCtx.lineWidth = 1.2 * dpr;
      wCtx.strokeStyle = 'rgba(198, 146, 58, 0.35)';
      wCtx.stroke();

      // Draw text along radial wedge
      wCtx.save();
      wCtx.translate(cx, cy);
      wCtx.rotate(((centerDeg + 90) * Math.PI) / 180);

      if (slice.isJackpot) {
        wCtx.fillStyle = '#8F192E';
        wCtx.font = `900 ${Math.round(15 * dpr)}px "Plus Jakarta Sans", "Noto Serif SC", sans-serif`;
      } else if (slice.amount >= 1888) {
        wCtx.fillStyle = '#C22943';
        wCtx.font = `800 ${Math.round(13.5 * dpr)}px "Plus Jakarta Sans", "Noto Sans SC", sans-serif`;
      } else {
        wCtx.fillStyle = '#3A2025';
        wCtx.font = `700 ${Math.round(13 * dpr)}px "Plus Jakarta Sans", "Noto Sans SC", sans-serif`;
      }

      wCtx.textAlign = 'center';
      wCtx.textBaseline = 'middle';
      wCtx.fillText(slice.label, 0, -radius * 0.72);

      wCtx.font = `600 ${Math.round(9.5 * dpr)}px "Noto Sans SC", sans-serif`;
      wCtx.fillStyle = slice.isJackpot ? '#7D1729' : 'rgba(78, 46, 52, 0.72)';
      wCtx.fillText(slice.sub, 0, -radius * 0.54);
      wCtx.restore();
    }

    // Draw 9 metallic pin pegs at every slice boundary around the rim
    for (let i = 0; i < SLICE_COUNT; i++) {
      const boundaryDeg = -90 + i * SLICE_DEG - SLICE_DEG / 2 + rotationDeg;
      const rad = (boundaryDeg * Math.PI) / 180;
      const px = cx + Math.cos(rad) * (radius - 7 * dpr);
      const py = cy + Math.sin(rad) * (radius - 7 * dpr);

      wCtx.beginPath();
      wCtx.arc(px, py, 3.2 * dpr, 0, Math.PI * 2);
      wCtx.fillStyle = '#FFF8E7';
      wCtx.fill();
      wCtx.lineWidth = 1.2 * dpr;
      wCtx.strokeStyle = '#B88028';
      wCtx.stroke();
    }
  }

  function pulsePointerTick() {
    wheelPointer.classList.add('tick');
    setTimeout(() => wheelPointer.classList.remove('tick'), 75);
  }

  // Initial draw
  drawWheel(currentWheelDeg);

  let spinCount = 0;
  btnSpinWheel.addEventListener('click', () => {
    if (spinning) return;
    spinning = true;
    btnSpinWheel.disabled = true;
    btnSpinWheel.classList.remove('pulse-cta');
    btnSpinWheel.querySelector('span').textContent = '好运转盘旋转中...';
    sfx.init();

    // First spin: forced to panel-selected slice. Later spins: weighted random.
    let targetIdx;
    if (spinCount === 0 && Number.isInteger(window.__forcedFirstIndex)) {
      targetIdx = Math.min(SLICES.length - 1, Math.max(0, window.__forcedFirstIndex));
    } else if (spinCount === 0) {
      targetIdx = 0;
    } else {
      const w = (window.__weights && window.__weights.length === SLICES.length)
        ? window.__weights.map((x) => Math.max(0, Number(x) || 0)) : SLICES.map(() => 1);
      const total = w.reduce((a, b) => a + b, 0) || SLICES.length;
      let r = Math.random() * total;
      targetIdx = 0;
      for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) { targetIdx = i; break; } }
    }
    spinCount++;

    const startDeg = currentWheelDeg;
    const centerMod = (((-targetIdx * SLICE_DEG) % 360) + 360) % 360;
    const startMod = ((startDeg % 360) + 360) % 360;
    let delta = centerMod - startMod;
    if (delta < 0) delta += 360;
    const finalDeg = startDeg + 360 * 7 + delta;
    const duration = 5200;
    const t0 = performance.now();
    suspenseBanner.className = 'suspense-banner';
    suspenseBanner.innerHTML = '转盘高速旋转中……屏住呼吸，看看手气如何！';
    readoutAmount.classList.remove('jackpot-glow');

    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 5);
      currentWheelDeg = startDeg + (finalDeg - startDeg) * eased;
      drawWheel(currentWheelDeg);
      const idx = getActiveSliceIndex(currentWheelDeg);
      readoutAmount.textContent = SLICES[idx].label;
      if (idx !== lastTickSliceIdx) {
        lastTickSliceIdx = idx;
        sfx.tick(600 + (1 - p) * 220, 0.08);
        pulsePointerTick();
      }
      if (p < 1) { requestAnimationFrame(step); return; }
      currentWheelDeg = finalDeg;
      drawWheel(currentWheelDeg);
      const won = SLICES[targetIdx];
      readoutAmount.textContent = won.label;
      readoutAmount.classList.add('jackpot-glow');
      suspenseBanner.className = 'suspense-banner miracle';
      suspenseBanner.innerHTML = `恭喜抽中 <strong>&nbsp;¥${won.amount.toLocaleString()}&nbsp;</strong> ${won.sub}！！`;
      btnSpinWheel.querySelector('span').textContent = `♛ 恭喜抽中 ¥${won.amount.toLocaleString()} · 再抽一次 ♛`;
      btnSpinWheel.disabled = false;
      spinning = false;
      sfx.fanfare();
      launchCelebration(130);
      const gd = document.getElementById('grand-digits');
      if (gd) gd.textContent = won.amount.toLocaleString();
      const vl = document.getElementById('voucher-letter');
      if (vl) vl.innerHTML = `转盘停在了 <strong>${won.amount.toLocaleString()}</strong> ${won.sub}，连幸运转盘都偏爱我们家${window.__cfgName || '寿星'}！<br />快截图保存发给我，马上为你兑现生日大奖～`;
      setTimeout(() => openJackpotModal(), 650);
    }
    requestAnimationFrame(step);
  });

  // --- Jackpot Voucher Modal ---
  const jackpotModal = document.getElementById('jackpot-modal');
  const voucherCode = document.getElementById('voucher-code');
  const claimToast = document.getElementById('claim-toast');

  function openJackpotModal() {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    voucherCode.textContent = `LOVE·${mm}${dd}`;
    jackpotModal.hidden = false;
  }

  document.getElementById('btn-claim-prize').addEventListener('click', () => {
    sfx.fanfare();
    launchCelebration(150);
    claimToast.hidden = false;
    setTimeout(() => { jackpotModal.hidden = true; }, 900);
  });

  // --- Config: URL param ?c= (per-person link) overrides config.json ---
  function applyConfig(cfg) {
    if (!cfg) return;
    if (cfg.name && cfg.name !== '寿星') {
      window.__cfgName = cfg.name;
      document.title = document.title.replaceAll('寿星', cfg.name);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((n) => { if (n.nodeValue.includes('寿星')) n.nodeValue = n.nodeValue.replaceAll('小寿星', cfg.name).replaceAll('寿星', cfg.name); });
        document.querySelectorAll('[alt]').forEach((el) => { if (el.alt.includes('寿星')) el.alt = el.alt.replaceAll('小寿星', cfg.name).replaceAll('寿星', cfg.name); });
    }
    if (Number.isInteger(cfg.forcedFirstIndex)) window.__forcedFirstIndex = cfg.forcedFirstIndex;
    if (Array.isArray(cfg.weights)) window.__weights = cfg.weights;
    if (Array.isArray(cfg.amounts) && cfg.amounts.length === SLICES.length) {
      cfg.amounts.forEach((amt, i) => {
        const v = Number(amt);
        if (v > 0) { SLICES[i].amount = v; SLICES[i].label = '¥' + v; }
      });
      drawWheel(currentWheelDeg);
      const top = SLICES[0].amount;
      const walker2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes2 = [];
      while (walker2.nextNode()) nodes2.push(walker2.currentNode);
      nodes2.forEach((n) => {
        if (n.nodeValue.includes('10,888')) n.nodeValue = n.nodeValue.replaceAll('10,888', top.toLocaleString());
        if (n.nodeValue.includes('10888')) n.nodeValue = n.nodeValue.replaceAll('10888', String(top));
      });
    }
  }
  const cParam = new URLSearchParams(location.search).get('c');
  if (cParam) {
    try {
      const json = decodeURIComponent(escape(atob(cParam.replace(/-/g, '+').replace(/_/g, '/'))));
      applyConfig(JSON.parse(json));
    } catch (e) { /* fall through to default */ }
  } else {
    fetch('config.json?t=' + Date.now(), { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then(applyConfig)
      .catch(() => {});
  }
})();
