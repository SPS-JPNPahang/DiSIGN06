/**
 * DSiGN06 - Mod Penyelenggaraan (frontend sahaja)
 * Laman ditutup sehingga BUKA_SEMULA, kemudian dibuka secara automatik.
 */
(function () {
  // Tarikh & masa dibuka semula (waktu Malaysia, +08:00)
  const BUKA_SEMULA = new Date('2027-01-01T08:40:00+08:00');

  if (Date.now() >= BUKA_SEMULA.getTime()) return; // Sudah tamat penyelenggaraan

  // Sembunyikan semua kandungan asal laman
  const style = document.createElement('style');
  style.textContent =
    'body > *:not(#maintenanceOverlay){display:none !important;}' +
    'html,body{overflow:hidden !important;}';
  document.documentElement.appendChild(style);

  function paparNotis() {
    if (document.getElementById('maintenanceOverlay')) return;
    const o = document.createElement('div');
    o.id = 'maintenanceOverlay';
    o.style.cssText =
      'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;' +
      'justify-content:center;padding:20px;background:#0f172a;font-family:Arial,sans-serif;';
    o.innerHTML =
      '<div style="background:#fff;max-width:480px;width:100%;border-radius:14px;' +
      'padding:32px 24px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.3);">' +
        '<div style="font-size:48px;margin-bottom:12px;">🛠️</div>' +
        '<h1 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 12px;">' +
          'Sistem Dalam Proses Penyelenggaraan</h1>' +
        '<p style="font-size:15px;color:#475569;line-height:1.5;margin:0 0 20px;">' +
          'Sistem ditutup sementara bagi tujuan penyelenggaraan. ' +
          'Harap maaf atas sebarang kesulitan.</p>' +
        '<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;' +
        'padding:14px;color:#1e3a8a;font-size:15px;">' +
          'Sistem akan dibuka semula pada<br>' +
          '<strong style="font-size:17px;">1 Januari 2027, 8:40 pagi</strong></div>' +
        '<p style="font-size:12px;color:#94a3b8;margin:20px 0 0;">' +
          'Jabatan Pendidikan Negeri Pahang</p>' +
      '</div>';
    document.body.appendChild(o);
  }

  if (document.body) paparNotis();
  else document.addEventListener('DOMContentLoaded', paparNotis);

  // Jika laman dibiarkan terbuka, muat semula secara automatik bila tiba masa buka
  setInterval(function () {
    if (Date.now() >= BUKA_SEMULA.getTime()) location.reload();
  }, 60000);
})();
