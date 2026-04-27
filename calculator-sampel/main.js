/**
 * KalkulatorSampel — main.js
 * Logika perhitungan jumlah sampel penelitian
 * Metode: Slovin (populasi diketahui) & Cochran (populasi tidak diketahui)
 */

/* =========================================
   TAB NAVIGATION
   ========================================= */
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.dataset.tab;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    // Update panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.remove('active');
    });
    document.getElementById('tab-' + targetTab).classList.add('active');
  });
});


/* =========================================
   CHIP LOGIC — TINGKAT KESALAHAN (SLOVIN)
   ========================================= */
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');

    const val = chip.dataset.val;
    const customWrap = document.getElementById('custom-error-wrap');

    if (val === 'custom') {
      customWrap.classList.remove('hidden');
    } else {
      customWrap.classList.add('hidden');
      document.getElementById('slovin-e').value = val;
    }
  });
});

document.getElementById('custom-error').addEventListener('input', function () {
  const v = parseFloat(this.value);
  if (!isNaN(v) && v > 0 && v < 1) {
    document.getElementById('slovin-e').value = v;
  }
});


/* =========================================
   CHIP LOGIC — TINGKAT KEPERCAYAAN (COCHRAN)
   ========================================= */
document.querySelectorAll('.chip-conf').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip-conf').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    document.getElementById('cochran-Z').value = chip.dataset.z;
  });
});


/* =========================================
   CHIP LOGIC — MARGIN OF ERROR (COCHRAN)
   ========================================= */
document.querySelectorAll('.chip-moe').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip-moe').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');

    const val = chip.dataset.val;
    const customWrap = document.getElementById('custom-moe-wrap');

    if (val === 'custom') {
      customWrap.classList.remove('hidden');
    } else {
      customWrap.classList.add('hidden');
      document.getElementById('cochran-e').value = val;
    }
  });
});

document.getElementById('custom-moe').addEventListener('input', function () {
  const v = parseFloat(this.value);
  if (!isNaN(v) && v > 0 && v < 1) {
    document.getElementById('cochran-e').value = v;
  }
});


/* =========================================
   HITUNG SLOVIN — POPULASI DIKETAHUI
   n = N / (1 + N·e²)
   ========================================= */
function hitungSlovin() {
  const N = parseFloat(document.getElementById('slovin-N').value);
  const e = parseFloat(document.getElementById('slovin-e').value);

  // Validasi
  if (isNaN(N) || N <= 0) {
    shakeInput('slovin-N');
    showError('slovin-N', 'Masukkan jumlah populasi yang valid (> 0)');
    return;
  }

  if (isNaN(e) || e <= 0 || e >= 1) {
    showError('slovin-N', 'Tingkat kesalahan harus antara 0 dan 1');
    return;
  }

  // Rumus Slovin: n = N / (1 + N * e^2)
  const nRaw = N / (1 + N * Math.pow(e, 2));
  const n    = Math.ceil(nRaw); // dibulatkan ke atas

  const ePercent  = (e * 100).toFixed(0) + '%';
  const confLevel = (100 - e * 100).toFixed(0) + '%';

  // Tampilkan hasil
  document.getElementById('empty-slovin').classList.add('hidden');
  document.getElementById('content-slovin').classList.remove('hidden');

  // Animasi angka
  animateNumber('num-slovin', n);

  document.getElementById('detail-N-slovin').textContent    = N.toLocaleString('id-ID') + ' orang';
  document.getElementById('detail-e-slovin').textContent    = ePercent + ' (e = ' + e + ')';
  document.getElementById('detail-conf-slovin').textContent = confLevel;
  document.getElementById('detail-n-slovin').textContent    = n + ' sampel';

  // Jejak perhitungan
  document.getElementById('trace-slovin').textContent =
    `n = N / (1 + N × e²)\n` +
    `n = ${N} / (1 + ${N} × ${e}²)\n` +
    `n = ${N} / (1 + ${N} × ${(e * e).toFixed(6)})\n` +
    `n = ${N} / (1 + ${(N * e * e).toFixed(4)})\n` +
    `n = ${N} / ${(1 + N * e * e).toFixed(4)}\n` +
    `n = ${nRaw.toFixed(4)} → dibulatkan ke atas = ${n}`;

  // Interpretasi
  const persen = ((n / N) * 100).toFixed(1);
  document.getElementById('interp-slovin').innerHTML =
    `<strong>📋 Kesimpulan:</strong> Dari populasi sebanyak <strong>${N.toLocaleString('id-ID')} orang</strong> dengan tingkat kesalahan <strong>${ePercent}</strong> (kepercayaan ${confLevel}), jumlah sampel minimal yang harus diambil adalah <strong>${n} orang</strong> (${persen}% dari populasi).`;
}


/* =========================================
   HITUNG COCHRAN — POPULASI TIDAK DIKETAHUI
   n₀ = (Z² × p × q) / e²
   ========================================= */
function hitungCochran() {
  const Z = parseFloat(document.getElementById('cochran-Z').value);
  const p = parseFloat(document.getElementById('cochran-p').value);
  const e = parseFloat(document.getElementById('cochran-e').value);

  // Validasi
  if (isNaN(p) || p <= 0 || p >= 1) {
    shakeInput('cochran-p');
    showError('cochran-p', 'Proporsi harus antara 0 dan 1 (contoh: 0.5)');
    return;
  }

  if (isNaN(e) || e <= 0 || e >= 1) {
    showError('cochran-p', 'Margin of error harus antara 0 dan 1');
    return;
  }

  const q = 1 - p;

  // Rumus Cochran: n₀ = (Z² × p × q) / e²
  const nRaw = (Math.pow(Z, 2) * p * q) / Math.pow(e, 2);
  const n    = Math.ceil(nRaw);

  // Tentukan label tingkat kepercayaan
  let confLabel = '90%';
  if (Z === 1.96)  confLabel = '95%';
  if (Z === 2.576) confLabel = '99%';
  if (Z === 1.645) confLabel = '90%';

  const ePercent = (e * 100).toFixed(0) + '%';

  // Tampilkan hasil
  document.getElementById('empty-cochran').classList.add('hidden');
  document.getElementById('content-cochran').classList.remove('hidden');

  animateNumber('num-cochran', n);

  document.getElementById('detail-conf-cochran').textContent = confLabel;
  document.getElementById('detail-Z-cochran').textContent    = Z;
  document.getElementById('detail-p-cochran').textContent    = p + ' (q = ' + q.toFixed(2) + ')';
  document.getElementById('detail-e-cochran').textContent    = ePercent + ' (e = ' + e + ')';
  document.getElementById('detail-n-cochran').textContent    = n + ' sampel';

  // Jejak perhitungan
  document.getElementById('trace-cochran').textContent =
    `n₀ = (Z² × p × q) / e²\n` +
    `n₀ = (${Z}² × ${p} × ${q.toFixed(2)}) / ${e}²\n` +
    `n₀ = (${(Z * Z).toFixed(4)} × ${p} × ${q.toFixed(2)}) / ${(e * e).toFixed(6)}\n` +
    `n₀ = ${(Z * Z * p * q).toFixed(4)} / ${(e * e).toFixed(6)}\n` +
    `n₀ = ${nRaw.toFixed(4)} → dibulatkan ke atas = ${n}`;

  // Interpretasi
  document.getElementById('interp-cochran').innerHTML =
    `<strong>📋 Kesimpulan:</strong> Dengan tingkat kepercayaan <strong>${confLabel}</strong> (Z = ${Z}), proporsi populasi <strong>p = ${p}</strong>, dan margin of error <strong>${ePercent}</strong>, jumlah sampel minimal yang diperlukan adalah <strong>${n} orang</strong>. Jumlah ini berlaku untuk populasi yang tidak diketahui atau sangat besar.`;
}


/* =========================================
   UTILITAS
   ========================================= */

/** Animasi angka counter */
function animateNumber(elId, target) {
  const el = document.getElementById(elId);
  const duration = 600;
  const start = performance.now();
  const startVal = 0;

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Easing: ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(startVal + (target - startVal) * eased);
    el.textContent = current.toLocaleString('id-ID');
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

/** Efek shake pada input yang salah */
function shakeInput(id) {
  const el = document.getElementById(id);
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'shake 0.4s ease';
  setTimeout(() => { el.style.animation = ''; }, 400);
}

/** Tampilkan pesan error sementara */
function showError(nearId, msg) {
  const existing = document.querySelector('.temp-error');
  if (existing) existing.remove();

  const el = document.getElementById(nearId);
  const err = document.createElement('div');
  err.className = 'temp-error';
  err.style.cssText = 'color:#c0392b; font-size:12.5px; margin-top:4px;';
  err.textContent = '⚠ ' + msg;
  el.parentElement.parentElement.appendChild(err);

  setTimeout(() => err.remove(), 3000);
}

/* Inject shake keyframe dinamis */
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%     { transform: translateX(-6px); }
    40%     { transform: translateX(6px); }
    60%     { transform: translateX(-4px); }
    80%     { transform: translateX(4px); }
  }
`;
document.head.appendChild(style);

/* Enter key support */
document.getElementById('slovin-N').addEventListener('keydown', e => {
  if (e.key === 'Enter') hitungSlovin();
});