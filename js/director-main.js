// ============================================
// DIRECTOR DASHBOARD - MAIN
// Authentication, Dashboard, Button Management
// ============================================

// State management
let currentRequests = [];
let currentRequest = null;

// ============================================
// SESI PENGARAH: lekat token pada setiap panggilan backend
// (termasuk panggilan dari director-pdf.js, tanpa mengubah fail itu)
// ============================================
(function () {
  const fetchAsal = window.fetch.bind(window);
  window.fetch = async function (url, opsyen) {
    const keBackend = (typeof CONFIG !== 'undefined' && url === CONFIG.ENDPOINT);
    if (keBackend && opsyen && typeof opsyen.body === 'string') {
      try {
        const data = JSON.parse(opsyen.body);
        if (data.action !== 'verify') {
          data.token = sessionStorage.getItem('directorToken') || '';
          opsyen = Object.assign({}, opsyen, { body: JSON.stringify(data) });
        }
      } catch (e) {}
    }
    const res = await fetchAsal(url, opsyen);
    if (keBackend) {
      res.clone().json().then(function (r) {
        if (r && r.sesiTamat) {
          sessionStorage.clear();
          Toast.error('Sesi tamat. Sila log masuk semula.');
          setTimeout(function () { location.reload(); }, 1500);
        }
      }).catch(function () {});
    }
    return res;
  };
})();

// ============================================
// SCREEN MANAGEMENT
// ============================================
function showScreen(screenId) {
  document.querySelectorAll('[id$="Screen"]').forEach(el => el.classList.add('hidden'));
  document.getElementById(screenId).classList.remove('hidden');
}

function showLoading(text = 'Memproses...') {
  document.getElementById('loadingText').textContent = text;
  document.getElementById('loadingOverlay').classList.remove('hidden');
}

function hideLoading() {
  document.getElementById('loadingOverlay').classList.add('hidden');
}

// ============================================
// AUTHENTICATION
// ============================================
async function login() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  
  if (!email || !password) {
    Toast.error('Sila isi email dan password');
    return;
  }
  
  showLoading('Mengesahkan...');
  
  try {
    const response = await fetch(CONFIG.ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({
        action: 'verify',
        email: email,
        password: password
      })
    });
    
    const result = await response.json();
    
    hideLoading();
    
    if (result.ok) {
      sessionStorage.setItem('directorAuth', 'true');
      sessionStorage.setItem('directorEmail', email);
      sessionStorage.setItem('directorToken', result.token || '');
      
      Toast.success('Login berjaya!');
      
      setTimeout(() => {
        showScreen('dashboardScreen');
        loadDashboard();
      }, 500);
    } else {
      Toast.error(result.message || 'Email atau password salah');
    }
    
  } catch (err) {
    hideLoading();
    Toast.error('Ralat sambungan: ' + err.message);
  }
}

function logout() {
  // Show confirmation modal
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 ds-backdrop flex items-center justify-center p-4 z-50';
  modal.innerHTML = `
    <div class="ds-modal p-6 max-w-sm w-full">
      <h3 class="ds-h3 mb-3">Log Keluar?</h3>
      <p class="ds-muted mb-6">Adakah anda pasti ingin log keluar?</p>
      <div class="flex gap-3">
        <button onclick="this.closest('.fixed').remove()" class="flex-1 ds-btn ds-btn-secondary">
          Batal
        </button>
        <button onclick="confirmLogout()" class="flex-1 ds-btn ds-btn-danger">
          <svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"></path><path d="M10 8l-4 4 4 4"></path><path d="M6 12h11"></path></svg>
          Ya, Log Keluar
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function confirmLogout() {
  // Close modal
  document.querySelector('.fixed.inset-0').remove();
  
  sessionStorage.clear();
  Toast.info('Anda telah log keluar');
  setTimeout(() => location.reload(), 1000);
}

// ============================================
// DASHBOARD
// ============================================
async function loadDashboard() {
  showLoading('Memuatkan permohonan...');
  
  // Update current date display
  const dateEl = document.getElementById('currentDate');
  if (dateEl) {
    const now = new Date();
    const formatted = now.toLocaleDateString('ms-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    dateEl.textContent = formatted;
  }
  
  try {
    const response = await fetch(CONFIG.ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({
        action: 'getPending'
      })
    });
    
    const result = await response.json();
    
    hideLoading();
    
    if (result.ok) {
      currentRequests = result.requests;
      renderRequestsList();
      
      if (result.requests.length > 0) {
        Toast.success(`${result.requests.length} permohonan pending`);
      }
    } else {
      Toast.error('Gagal memuatkan data: ' + result.message);
    }
    
  } catch (err) {
    hideLoading();
    Toast.error('Ralat: ' + err.message);
  }
}

function renderRequestsList() {
  const container = document.getElementById('requestsList');
  
  if (currentRequests.length === 0) {
    container.innerHTML = `
      <div class="ds-card-soft text-center py-12">
        <svg class="mx-auto mb-4 ds-acc-text" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path><path d="M14 3v5h5"></path><path d="M9 14l2 2 4-4"></path></svg>
        <p class="ds-h3">Tiada permohonan pending</p>
        <p class="ds-muted mt-2" style="font-size:0.9rem;">Semua permohonan telah diproses</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = currentRequests.map(req => `
    <div class="ds-row cursor-pointer"
         onclick="viewRequest('${req.requestId}')">
      <div class="flex justify-between items-start gap-3 mb-3">
        <div>
          <p class="ds-h3" style="font-size:1.2rem !important;">${req.requestId}</p>
          <p class="ds-muted ds-small">${req.tarikhMohon}</p>
        </div>
        <span class="ds-badge ds-badge-pending">PENDING</span>
      </div>
      
      <div class="space-y-1" style="font-size:0.9rem;">
        <p><span class="ds-muted">Pemohon:</span> ${req.namaPemohon}</p>
        <p><span class="ds-muted">Sektor:</span> ${req.sektor}</p>
        <p><span class="ds-muted">Tajuk:</span> ${req.tajukSurat}</p>
        <p class="mb-3"><span class="ds-muted">Perihal:</span> ${req.perihal || '-'}</p>
      </div>
      
      <button class="mt-3 ds-btn ds-btn-primary ds-btn-block ds-btn-sm">
        <svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>
        Lihat &amp; Tandatangan
      </button>
    </div>
  `).join('');
}

// ============================================
// BUTTON STATE MANAGEMENT
// ============================================
function updateButtonsAfterSignature() {
  // Hide SIGN
  const signBtn = document.querySelector('button[onclick="showSignaturePad()"]');
  if (signBtn) signBtn.classList.add('hidden');

  // Hide REJECT
  const rejectBtn = document.getElementById('rejectBtn');
  if (rejectBtn) rejectBtn.classList.add('hidden');

  // Show PREVIEW
  document.getElementById('previewBtn')?.classList.remove('hidden');

  // Show CANCEL SIGNATURE
  document.getElementById('cancelSignBtn')?.classList.remove('hidden');

  // Show / create CONFIRM
  let confirmBtn = document.getElementById('confirmSignBtn');
  if (!confirmBtn) {
    confirmBtn = document.createElement('button');
    confirmBtn.id = 'confirmSignBtn';
    confirmBtn.className =
      'flex-1 ds-btn ds-btn-primary';
    confirmBtn.innerHTML = '<svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg> SAHKAN &amp; SIMPAN';
    confirmBtn.onclick = showPreviewBeforeConfirm;

    document.getElementById('viewerActionButtons')?.appendChild(confirmBtn);
  }
}


function resetButtons() {
  // Show SIGN
  const signBtn = document.querySelector('button[onclick="showSignaturePad()"]');
  if (signBtn) signBtn.classList.remove('hidden');

  // Show REJECT
  const rejectBtn = document.getElementById('rejectBtn');
  if (rejectBtn) rejectBtn.classList.remove('hidden');

  // Hide PREVIEW & CANCEL
  document.getElementById('previewBtn')?.classList.add('hidden');
  document.getElementById('cancelSignBtn')?.classList.add('hidden');

  // Remove CONFIRM
  document.getElementById('confirmSignBtn')?.remove();
}



// Line 247-271 - ganti dengan ini:
function cancelSignature() {
  DSLOG('cancelSignature CLICK');
  console.log('✅ cancelSignature() DIPANGGIL');
  
  // Prevent duplicate CANCEL modals only
  if (document.getElementById('cancelSignModal')) return;
  
  // Show confirmation modal
  const modal = document.createElement('div');
  modal.id = 'cancelSignModal'; // ← TAMBAH ID SPECIFIC
  modal.className = 'fixed inset-0 ds-backdrop flex items-center justify-center p-4 z-50';
  modal.innerHTML = `
    <div class="ds-modal p-6 max-w-sm w-full">
      <h3 class="ds-h3 mb-3">Batal Tandatangan?</h3>
      <p class="ds-muted mb-6">Buang tandatangan dan mula semula?</p>
      <div class="flex gap-3">
        <button onclick="document.getElementById('cancelSignModal').remove()" class="flex-1 ds-btn ds-btn-secondary">
          Tidak
        </button>
        <button onclick="confirmCancelSignature()" class="flex-1 ds-btn ds-btn-danger">
          <svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6"></path><path d="M6 7l1 13h10l1-13"></path><path d="M9 7V4h6v3"></path></svg>
          Ya, Buang
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function confirmCancelSignature() {
  DSLOG('confirmCancelSignature EXEC');
  // tutup modal
  document.getElementById('cancelSignModal')?.remove();

  console.log('🔄 RESET SIGNATURE SEPENUHNYA');

  // 1️⃣ BUANG preview
  removeSignaturePreview();

  // 2️⃣ RESET data
  signatureDataUrl = null;

  // 3️⃣ BUANG butang dinamik (PENTING)
  document.getElementById('confirmSignBtn')?.remove();

  // 4️⃣ SEMBUNYI preview
  document.getElementById('previewBtn')?.classList.add('hidden');

  // 5️⃣ SEMBUNYI batal
  document.getElementById('cancelSignBtn')?.classList.add('hidden');

  // 6️⃣ PAPAR SEMULA butang asal
  document.querySelector('button[onclick="showSignaturePad()"]')
    ?.classList.remove('hidden');

  document.getElementById('rejectBtn')
    ?.classList.remove('hidden');

  Toast.info('Tandatangan telah dibatalkan sepenuhnya');
}





// ============================================
// REJECT REQUEST
// ============================================
function rejectRequest() {
  // Show custom modal instead of browser prompt
  document.getElementById('rejectReason').value = '';
  document.getElementById('rejectModal').classList.remove('hidden');
}

function cancelReject() {
  document.getElementById('rejectModal').classList.add('hidden');
}

async function confirmReject() {
  const reason = document.getElementById('rejectReason').value.trim();
  
  if (!reason) {
    Toast.warning('Sebab tolakan diperlukan');
    return;
  }
  
  // Hide modal
  document.getElementById('rejectModal').classList.add('hidden');
  
  showLoading('Memproses...');
  
  try {
    const response = await fetch(CONFIG.ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({
        action: 'reject',
        requestId: currentRequest.requestId,
        reason: reason
      })
    });
    
    const result = await response.json();
    
    hideLoading();
    
    if (result.ok) {
      Toast.success('Permohonan telah ditolak. Email telah dihantar.');
      
      setTimeout(() => {
        backToDashboard();
        loadDashboard();
      }, 1500);
    } else {
      Toast.error('Gagal: ' + result.message);
    }
    
  } catch (err) {
    hideLoading();
    Toast.error('Ralat: ' + err.message);
  }
}

// ============================================
// NAVIGATION
// ============================================
function backToDashboard() {
  showScreen('dashboardScreen');
  currentRequest = null;
  
  // Reset PDF viewer state
  if (typeof resetPdfViewer === 'function') {
    resetPdfViewer();
  }
}

// ============================================
// INITIALIZATION
// ============================================
window.addEventListener('DOMContentLoaded', () => {
  // Setup PREVIEW button
  const viewerScreen = document.getElementById('viewerScreen');
  const actionButtons = viewerScreen?.querySelector('.flex.gap-3');

  if (actionButtons && !document.getElementById('previewBtn')) {
    const previewBtn = document.createElement('button');
    previewBtn.id = 'previewBtn';
    previewBtn.className =
      'hidden flex-1 ds-btn ds-btn-secondary';
    previewBtn.innerHTML = '<svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg> PREVIEW';
    previewBtn.onclick = showPreviewBeforeConfirm;

    actionButtons.insertBefore(previewBtn, actionButtons.children[0]);
  }

  // Setup BATAL TANDATANGAN button
  if (actionButtons && !document.getElementById('cancelSignBtn')) {
    const cancelBtn = document.createElement('button');
    cancelBtn.id = 'cancelSignBtn';
    cancelBtn.className =
      'hidden flex-1 ds-btn ds-btn-secondary';
    cancelBtn.innerHTML = '<svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"></path><path d="M4 9h11a5 5 0 0 1 0 10h-3"></path></svg> BATAL TANDATANGAN';
    cancelBtn.onclick = cancelSignature;

    actionButtons.appendChild(cancelBtn);
  }

  // Auth check
  if (sessionStorage.getItem('directorAuth') === 'true') {
    showScreen('dashboardScreen');
    loadDashboard();
  } else {
    showScreen('loginScreen');
  }
});
