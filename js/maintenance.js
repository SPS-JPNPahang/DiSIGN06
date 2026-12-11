/**
 * DiSIGN - Mod Penyelenggaraan
 * Tukar 2 tetapan di bawah sahaja. OFF = tiada apa-apa berlaku, tiada panggilan backend.
 * Kod A (akses diri) & Kod B (batal untuk semua) disemak di backend (Script Properties).
 */
(function () {
  // ================= TETAPAN =================
  const SELENGGARA  = true;                          // true = tutup, false = buka
  const BUKA_SEMULA = '2027-01-01T08:40:00+08:00';   // tarikh & masa buka automatik
  // ===========================================

  const API  = 'https://script.google.com/macros/s/AKfycbwxP23n7JKjQga6IgXngQRpt99lFyTtbFCfqlAXDF5mFAqhg3yKklutOTqwvHmJCbC0/exec';
  const SESI = BUKA_SEMULA;
  const bukaMs = new Date(BUKA_SEMULA).getTime();

  if (!SELENGGARA || Date.now() >= bukaMs) return;

  function baca(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function tulis(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (baca('disign_lesen') === SESI || baca('disign_batal') === SESI) return;

  // ---------- Sembunyikan laman asal ----------
  const kunci = document.createElement('style');
  kunci.textContent =
    'body > *:not(#maintenanceOverlay){display:none !important;}' +
    'html,body{overflow:hidden !important;}';
  document.documentElement.appendChild(kunci);

  const fon = document.createElement('link');
  fon.rel = 'stylesheet';
  fon.href = 'https://fonts.googleapis.com/css2?family=Bungee&family=Space+Grotesk:wght@400;500;700&family=Space+Mono:wght@700&family=Caveat:wght@600&display=swap';
  (document.head || document.documentElement).appendChild(fon);

  // ---------- Tarikh untuk paparan ----------
  function tarikhPapar() {
    const b = ['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'];
    const d = new Date(bukaMs + 8 * 3600000);
    const h = d.getUTCHours(), m = String(d.getUTCMinutes()).padStart(2, '0');
    const waktu = h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return d.getUTCDate() + ' ' + b[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + ', ' + h12 + '.' + m + ' ' + waktu;
  }

  // ---------- Blok LEGO 3D ----------
  function muka(w, h, tf, warna, gelap, atas) {
    const stud = atas
      ? 'background-image:radial-gradient(circle,rgba(255,255,255,.45) 0 9px,rgba(0,0,0,.18) 10px 12px,transparent 13px);background-size:40px 40px;'
      : '';
    return '<div style="position:absolute;left:' + (-w / 2) + 'px;top:' + (-h / 2) + 'px;width:' + w + 'px;height:' + h + 'px;' +
      'background-color:' + warna + ';' + stud +
      'box-shadow:inset 0 0 0 999px rgba(0,0,0,' + gelap + '),inset 0 0 0 1px rgba(0,0,0,.25);' +
      'transform:' + tf + ';backface-visibility:hidden"></div>';
  }
  function blok(x, y, z, w, d, warna, gerak) {
    const h = 48;
    return '<div style="position:absolute;left:0;top:0;transform-style:preserve-3d;transform:translate3d(' + x + 'px,' + y + 'px,' + z + 'px)">' +
      '<div style="transform-style:preserve-3d;' + (gerak || '') + '">' +
      muka(w, h, 'translateZ(' + d / 2 + 'px)', warna, .05) +
      muka(w, h, 'rotateY(180deg) translateZ(' + d / 2 + 'px)', warna, .22) +
      muka(d, h, 'rotateY(90deg) translateZ(' + w / 2 + 'px)', warna, .18) +
      muka(d, h, 'rotateY(-90deg) translateZ(' + w / 2 + 'px)', warna, .12) +
      muka(w, d, 'rotateX(90deg) translateZ(' + h / 2 + 'px)', warna, 0, true) +
      muka(w, d, 'rotateX(-90deg) translateZ(' + h / 2 + 'px)', warna, .4) +
      '</div></div>';
  }
  const K = '#FFC93C', M = '#E63946', B = '#2F6FDE', H = '#2BB673', O = '#FF8A3D';
  const binaan =
    blok(0, 0, -40, 160, 80, K) + blok(0, 0, 40, 160, 80, B) +
    blok(-40, -48, 0, 80, 160, M) + blok(40, -48, 0, 80, 160, H) +
    blok(0, -96, -40, 160, 80, O) + blok(0, -96, 40, 160, 80, K) +
    blok(0, -144, 0, 80, 80, B, 'animation:moJatuh 4s cubic-bezier(.5,0,.6,1.6) infinite') +
    blok(170, -260, 40, 80, 80, M, 'animation:moPusing 6s linear infinite') +
    blok(-180, -210, -60, 80, 40, K, 'animation:moPusing2 8s linear infinite') +
    blok(-150, -40, 150, 40, 40, H, 'animation:moPusing 5s linear infinite');

  // ---------- Gaya ----------
  const S = '#maintenanceOverlay';
  const css =
    S + '{position:fixed;inset:0;z-index:2147483647;overflow-y:auto;overflow-x:hidden;background:#F4F1EA;' +
      'background-image:radial-gradient(#D9D3C4 1.6px,transparent 1.6px);background-size:26px 26px;' +
      'font-family:"Space Grotesk",Arial,sans-serif;color:#1B1B1F;}' +
    S + ' *{box-sizing:border-box;}' +
    S + ' .mo-strip{position:fixed;left:0;right:0;bottom:0;height:14px;background:repeating-linear-gradient(90deg,#FFC93C 0 80px,#E63946 80px 160px,#2F6FDE 160px 240px,#2BB673 240px 320px);}' +
    S + ' .mo-head{display:flex;align-items:center;gap:10px;padding:32px 6vw 0;font-weight:700;font-size:15px;letter-spacing:.12em;}' +
    S + ' .mo-sq{width:14px;height:14px;border-radius:3px;display:inline-block;margin-right:4px;}' +
    S + ' .mo-grid{display:grid;grid-template-columns:480px 1fr;gap:60px;align-items:center;max-width:1200px;margin:0 auto;padding:40px 6vw 60px;}' +
    S + ' .mo-scene{position:relative;height:440px;}' +
    S + ' .mo-stage{position:absolute;left:50%;top:0;width:480px;height:440px;margin-left:-240px;perspective:1300px;}' +
    S + ' .mo-shadow{position:absolute;left:90px;top:360px;width:300px;height:60px;border-radius:50%;background:radial-gradient(ellipse,rgba(27,27,31,.28),transparent 70%);}' +
    S + ' .mo-world{position:absolute;left:240px;top:320px;transform-style:preserve-3d;animation:moDunia 18s linear infinite;}' +
    S + ' .mo-note{position:absolute;left:300px;top:20px;font-family:Caveat,cursive;font-size:28px;color:#E63946;transform:rotate(-6deg);}' +
    S + ' .mo-badge{display:inline-flex;align-items:center;gap:10px;padding:8px 14px;border-radius:8px;background:#FFC93C;border:3px solid #1B1B1F;font-size:13px;letter-spacing:.1em;font-weight:700;box-shadow:4px 4px 0 #1B1B1F;}' +
    S + ' .mo-dot{width:11px;height:11px;border-radius:50%;background:#E63946;animation:moKelip 1s infinite;}' +
    S + ' .mo-title{margin:24px 0 12px;font-family:Bungee,Arial,sans-serif;font-size:46px;line-height:1.1;}' +
    S + ' .mo-p{margin:0;font-size:17px;line-height:1.6;color:#3A3A42;max-width:540px;}' +
    S + ' .mo-cd{display:flex;gap:16px;margin-top:30px;}' +
    S + ' .mo-box{width:112px;padding:16px 0 12px;border-radius:10px;background:#fff;border:3px solid #1B1B1F;text-align:center;box-shadow:6px 6px 0 #1B1B1F;}' +
    S + ' .mo-box b{display:block;font-family:"Space Mono",monospace;font-weight:700;font-size:50px;line-height:1;}' +
    S + ' .mo-box span{display:block;margin-top:8px;font-size:11px;letter-spacing:.16em;color:#55555E;font-weight:700;}' +
    S + ' .mo-lesen{margin-top:36px;max-width:520px;}' +
    S + ' .mo-lbl{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700;margin-bottom:10px;}' +
    S + ' .mo-row{display:flex;gap:10px;margin:0;}' +
    S + ' input.mo-in{flex:1;min-width:0;height:52px;padding:0 16px !important;border-radius:10px;background:#fff;border:3px solid #1B1B1F;color:#1B1B1F;font:15px "Space Grotesk",Arial,sans-serif !important;outline:none;}' +
    S + ' button.mo-btn{display:flex;align-items:center;gap:8px;height:52px;padding:0 22px !important;border-radius:10px;background:#2F6FDE;color:#fff;font:700 15px "Space Grotesk",Arial,sans-serif !important;border:3px solid #1B1B1F;box-shadow:5px 5px 0 #1B1B1F;cursor:pointer;transition:transform .15s;}' +
    S + ' button.mo-btn:hover{transform:translateY(-3px);}' +
    S + ' button.mo-btn:active{transform:translateY(3px);box-shadow:none;}' +
    S + ' button.mo-btn:disabled{opacity:.6;cursor:wait;}' +
    S + ' .mo-msg{min-height:20px;margin-top:10px;font-size:14px;font-weight:700;color:#E63946;}' +
    S + ' .mo-foot{margin:14px 0 0;font-size:13px;color:#6A6A72;}' +
    '@keyframes moKelip{0%,49%{opacity:1;box-shadow:0 0 0 0 rgba(230,57,70,.7),0 0 10px #E63946}50%,100%{opacity:.15;box-shadow:0 0 0 6px rgba(230,57,70,0)}}' +
    '@keyframes moDunia{from{transform:rotateX(-24deg) rotateY(0deg)}to{transform:rotateX(-24deg) rotateY(360deg)}}' +
    '@keyframes moJatuh{0%{transform:translateY(-260px);opacity:0}10%{opacity:1}45%,100%{transform:translateY(0);opacity:1}}' +
    '@keyframes moPusing{from{transform:rotateX(0) rotateY(0) rotateZ(10deg)}to{transform:rotateX(360deg) rotateY(360deg) rotateZ(10deg)}}' +
    '@keyframes moPusing2{from{transform:rotateY(0) rotateZ(0)}to{transform:rotateY(-360deg) rotateZ(360deg)}}' +
    '@media (max-width:960px){' +
      S + ' .mo-grid{grid-template-columns:minmax(0,1fr);gap:10px;padding-top:10px;}' +
      S + ' .mo-scene{height:250px;}' +
      S + ' .mo-stage{transform:scale(.58);transform-origin:center top;}' +
      S + ' .mo-title{font-size:32px;}' +
      S + ' .mo-cd{gap:10px;}' +
      S + ' .mo-box{width:auto;flex:1;padding:12px 0 10px;box-shadow:4px 4px 0 #1B1B1F;}' +
      S + ' .mo-box b{font-size:32px;}' +
      S + ' .mo-head{font-size:12px;padding-top:20px;}' +
    '}' +
    '@media (prefers-reduced-motion:reduce){' + S + ' *{animation:none !important;}}';

  const ikonKunci = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>';
  const ikonAnak = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';

  let pemasa = null;
  let dibuka = false;

  function paparNotis() {
    if (dibuka || document.getElementById('maintenanceOverlay')) return;
    const gaya = document.createElement('style');
    gaya.id = 'maintenanceGaya';
    gaya.textContent = css;
    document.head.appendChild(gaya);

    const o = document.createElement('div');
    o.id = 'maintenanceOverlay';
    o.innerHTML =
      '<div class="mo-head"><span><span class="mo-sq" style="background:#E63946"></span><span class="mo-sq" style="background:#FFC93C"></span><span class="mo-sq" style="background:#2F6FDE"></span></span>JPN PAHANG \u00B7 SISTEM DALAM TALIAN</div>' +
      '<div class="mo-grid">' +
        '<div class="mo-scene"><div class="mo-stage"><div class="mo-shadow"></div><div class="mo-world">' + binaan + '</div><div class="mo-note">sedang dibina\u2026</div></div></div>' +
        '<div>' +
          '<div class="mo-badge"><span class="mo-dot"></span>Bertenang Semua!</div>' +
          '<div class="mo-title">Kami sedang<br>menyusun semula.</div>' +
          '<p class="mo-p">Sistem ditutup sementara bagi kerja penyelenggaraan dan akan dibuka semula secara automatik pada <b>' + tarikhPapar() + '</b>.</p>' +
          '<div class="mo-cd">' +
            '<div class="mo-box"><b id="moHari">--</b><span>HARI</span></div>' +
            '<div class="mo-box"><b id="moJam">--</b><span>JAM</span></div>' +
            '<div class="mo-box"><b id="moMinit">--</b><span>MINIT</span></div>' +
            '<div class="mo-box" style="background:#FFC93C"><b id="moSaat">--</b><span>SAAT</span></div>' +
          '</div>' +
          '<div class="mo-lesen">' +
            '<div class="mo-lbl">' + ikonKunci + 'Ada Lesen?</div>' +
            '<form class="mo-row" id="moForm" autocomplete="off">' +
              '<input class="mo-in" id="moKod" type="password" placeholder="Masukkan kod akses">' +
              '<button class="mo-btn" id="moBtn" type="submit">Masuk' + ikonAnak + '</button>' +
            '</form>' +
            '<div class="mo-msg" id="moMsg"></div>' +
          '</div>' +
          '<p class="mo-foot">Pertanyaan: En. Razahidi (prosedur) \u00B7 En. Abd. Shamil (teknikal)</p>' +
        '</div>' +
      '</div>' +
      '<div class="mo-strip"></div>';
    document.body.appendChild(o);

    document.getElementById('moForm').addEventListener('submit', hantarKod);
    kiraDetik();
    pemasa = setInterval(kiraDetik, 1000);
  }

  function kiraDetik() {
    const baki = bukaMs - Date.now();
    if (baki <= 0) { location.reload(); return; }
    const s = Math.floor(baki / 1000);
    const dua = function (n) { return String(n).padStart(2, '0'); };
    const set = function (id, v) { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('moHari', dua(Math.floor(s / 86400)));
    set('moJam', dua(Math.floor(s % 86400 / 3600)));
    set('moMinit', dua(Math.floor(s % 3600 / 60)));
    set('moSaat', dua(s % 60));
  }

  function bukaLaman() {
    dibuka = true;
    if (pemasa) clearInterval(pemasa);
    const o = document.getElementById('maintenanceOverlay');
    if (o) o.remove();
    const g = document.getElementById('maintenanceGaya');
    if (g) g.remove();
    kunci.remove();
  }

  function panggil(data) {
    return fetch(API, { method: 'POST', body: JSON.stringify(data) })
      .then(function (r) { return r.json(); });
  }

  function hantarKod(e) {
    e.preventDefault();
    const input = document.getElementById('moKod');
    const btn = document.getElementById('moBtn');
    const msg = document.getElementById('moMsg');
    const kod = input.value.trim();
    if (!kod) { input.focus(); return; }
    btn.disabled = true;
    msg.style.color = '#55555E';
    msg.textContent = 'Menyemak lesen\u2026';
    panggil({ action: 'kodSelenggara', kod: kod, sesi: SESI })
      .then(function (r) {
        if (r && r.ok && r.jenis === 'A') { tulis('disign_lesen', SESI); bukaLaman(); return; }
        if (r && r.ok && r.jenis === 'B') { tulis('disign_batal', SESI); bukaLaman(); return; }
        msg.style.color = '#E63946';
        msg.textContent = 'Lesen tidak sah.';
        btn.disabled = false;
        input.select();
      })
      .catch(function () {
        msg.style.color = '#E63946';
        msg.textContent = 'Tidak dapat menghubungi pelayan. Sila cuba lagi.';
        btn.disabled = false;
      });
  }

  if (document.body) paparNotis();
  else document.addEventListener('DOMContentLoaded', paparNotis);

  // Semak sekali: adakah Kod B sudah digunakan?
  panggil({ action: 'semakSelenggara', sesi: SESI })
    .then(function (r) { if (r && r.batal) { tulis('disign_batal', SESI); bukaLaman(); } })
    .catch(function () {});
})();