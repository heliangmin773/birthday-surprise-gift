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
      if (this.ctx && this.ctx.state === 'suspended') {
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

  // Sound toggle
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  btnSoundToggle.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    soundIcon.textContent = sfx.enabled ? '♪ 音效开' : '✕ 静音';
    if (sfx.enabled) sfx.ding();
  });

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
        document.getElementById('hud-sensor-status').textContent = '前置摄像头已开启 · 已锁定寿星';
        document.getElementById('photo-instruction').textContent = '对准镜头甜甜一笑，点击快门拍照完成采样';
      }
      return cameraReady;
    } catch (e) {
      cameraReady = false;
      return false;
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
      photoInstruction.textContent = '恭喜通过第一关寿星颜值核验！';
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

  btnSpinWheel.addEventListener('click', () => {
    if (spinning) return;
    spinning = true;
    btnSpinWheel.disabled = true;
    btnSpinWheel.classList.remove('pulse-cta');
    btnSpinWheel.querySelector('span').textContent = '好运转盘旋转中...';
    sfx.init();

    // Target geometry:
    // Slice 1 (¥18) spans [300°, 340°] mod 360 (center 320°).
    // Boundary pin between ¥18 (Slice 1) and ¥10888 (Slice 0) is at 340° mod 360 (i.e., 2500°).
    // Slice 0 (¥10888) center is at 360° mod 360 (i.e., 2520° = 7 * 360°).
    //
    // Phase 1 (0ms -> 4500ms): Spin 6+ turns from currentWheelDeg (160°) and STOP inside ¥18 at 2487° (327° mod 360, 13° before 10888!).
    // Phase 2 (4500ms -> 6450ms): Dead stop on ¥18! Make her believe she only got ¥18 while ¥38 and ¥10888 sit right next to her!
    // Phase 3 (6450ms -> 10650ms): Miracle slow creep! Slowly, agonizingly inches from 2487° -> 2499.7° (pin tension!) -> snaps over 2500° into ¥10888 -> glides to 2520°!

    const startDeg = currentWheelDeg;
    const fakeStopDeg = 2487; // 6 * 360 + 327 -> solidly inside ¥18, right next to ¥38 and ¥10888!
    const pinBorderDeg = 2500; // 6 * 360 + 340 -> exact border pin between ¥18 and ¥10888
    const finalJackpotDeg = 2520; // 7 * 360 -> dead center of ¥10888!

    const phase1Duration = 4500;
    const phase2Pause = 1950;
    const phase3CreepDuration = 4200;

    const t0 = performance.now();
    let phase2Triggered = false;
    let phase3Started = false;
    let beat2Shown = false;
    let crossedIntoJackpot = false;
    let creepAudioCounter = 0;

    suspenseBanner.className = 'suspense-banner';
    suspenseBanner.innerHTML = '转盘高速旋转中……屏住呼吸，看看手气如何！';

    function easeOutQuint(t) {
      return 1 - Math.pow(1 - t, 5);
    }

    function stepAnimation(now) {
      const elapsed = now - t0;

      if (elapsed <= phase1Duration) {
        // Phase 1: Fast spin & smooth deceleration onto ¥18
        const p = Math.min(1, elapsed / phase1Duration);
        currentWheelDeg = startDeg + (fakeStopDeg - startDeg) * easeOutQuint(p);
        drawWheel(currentWheelDeg);

        const idx = getActiveSliceIndex(currentWheelDeg);
        readoutAmount.textContent = SLICES[idx].label;
        if (idx !== lastTickSliceIdx) {
          lastTickSliceIdx = idx;
          sfx.tick(600 + (1 - p) * 220, 0.08);
          pulsePointerTick();
        }
        requestAnimationFrame(stepAnimation);
        return;
      }

      if (elapsed <= phase1Duration + phase2Pause) {
        // Phase 2: Complete dead stop on ¥18!
        if (!phase2Triggered) {
          phase2Triggered = true;
          currentWheelDeg = fakeStopDeg;
          drawWheel(currentWheelDeg);
          readoutAmount.textContent = '¥18';
          suspenseBanner.className = 'suspense-banner sigh';
          suspenseBanner.innerHTML = '啊哦……指针停在了 <strong>&nbsp;¥18&nbsp;</strong> 小红包（旁边就是 10888 呀！）';
          btnSpinWheel.querySelector('span').textContent = '已停在 ¥18...';
          sfx.sigh();
        }
        requestAnimationFrame(stepAnimation);
        return;
      }

      const creepElapsed = elapsed - (phase1Duration + phase2Pause);
      if (creepElapsed <= phase3CreepDuration) {
        // Phase 3: Dramatic slow creep from ¥18 (2487°) across 2500° into ¥10888 (2520°)
        if (!phase3Started) {
          phase3Started = true;
          wheelStage.classList.add('rumble');
          if (navigator.vibrate) navigator.vibrate([45, 70, 45]);
          suspenseBanner.className = 'suspense-banner miracle';
          suspenseBanner.innerHTML = '咦？！等等……转盘没卡稳，还在慢慢往前动？！';
          btnSpinWheel.querySelector('span').textContent = '寿星好运加持中...';
        }

        const cp = Math.min(1, creepElapsed / phase3CreepDuration);

        // Two-part creep curve:
        // First 68% of creep time: inches slowly from 2487° right up to the pin edge 2499.8°
        // Last 32% of creep time: overcomes the pin and glides smoothly from 2499.8° to 2520° (center of ¥10888)
        if (cp < 0.68) {
          const sub = cp / 0.68;
          // Subtleratchet micro-steps while creeping toward the pin
          const smooth = sub * 0.85 + Math.pow(sub, 2) * 0.15;
          currentWheelDeg = fakeStopDeg + (pinBorderDeg - 0.15 - fakeStopDeg) * smooth;
          wheelPointer.classList.add('strain');

          if (cp > 0.34 && !beat2Shown) {
            beat2Shown = true;
            suspenseBanner.innerHTML = `${window.__cfgName || '寿星'} 98 分美貌光环发力了……再往过滑一点点！！`;
            if (navigator.vibrate) navigator.vibrate(40);
          }

          creepAudioCounter++;
          if (creepAudioCounter % 14 === 0) {
            sfx.tick(420 + sub * 320, 0.07);
          }
        } else {
          const sub = (cp - 0.68) / 0.32;
          const easedSnap = 1 - Math.pow(1 - sub, 3);
          currentWheelDeg = pinBorderDeg - 0.15 + (finalJackpotDeg - (pinBorderDeg - 0.15)) * easedSnap;

          if (!crossedIntoJackpot && currentWheelDeg >= pinBorderDeg + 0.3) {
            crossedIntoJackpot = true;
            wheelPointer.classList.remove('strain');
            wheelStage.classList.remove('rumble');
            pulsePointerTick();
            sfx.ding();
            if (navigator.vibrate) navigator.vibrate([70, 40, 120]);
            readoutAmount.classList.add('jackpot-glow');
            suspenseBanner.innerHTML = `奇迹发生！！指针滑进 <strong>&nbsp;¥${SLICES[0].amount.toLocaleString()}&nbsp;</strong> 最高大奖啦！！`;
            launchCelebration(70);
          }
        }

        drawWheel(currentWheelDeg);
        const idx = getActiveSliceIndex(currentWheelDeg);
        readoutAmount.textContent = SLICES[idx].label;

        requestAnimationFrame(stepAnimation);
        return;
      }

      // Final settle on ¥10,888!
      currentWheelDeg = finalJackpotDeg;
      wheelPointer.classList.remove('strain');
      wheelStage.classList.remove('rumble');
      drawWheel(currentWheelDeg);
      readoutAmount.textContent = '¥10888';
      readoutAmount.classList.add('jackpot-glow');
      btnSpinWheel.querySelector('span').textContent = `♛ 恭喜抽中 ¥${SLICES[0].amount.toLocaleString()} 最高大奖 ♛`;

      sfx.fanfare();
      launchCelebration(130);

      setTimeout(() => {
        openJackpotModal();
      }, 650);
    }

    requestAnimationFrame(stepAnimation);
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
  });

  // --- Remote config (control panel writes config.json) ---
  fetch('config.json?t=' + Date.now(), { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((cfg) => {
      if (!cfg) return;
      if (cfg.name && cfg.name !== '寿星') {
        window.__cfgName = cfg.name;
        document.title = document.title.replaceAll('寿星', cfg.name);
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach((n) => { if (n.nodeValue.includes('寿星')) n.nodeValue = n.nodeValue.replaceAll('寿星', cfg.name); });
      }
      if (Array.isArray(cfg.amounts) && cfg.amounts.length === SLICES.length) {
        cfg.amounts.forEach((amt, i) => {
          const v = Number(amt);
          if (v > 0) { SLICES[i].amount = v; SLICES[i].label = '¥' + v; }
        });
        if (typeof drawWheel === 'function') drawWheel(currentWheelDeg);
      }
    })
    .catch(() => {});
})();
