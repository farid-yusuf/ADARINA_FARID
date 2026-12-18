
/* ADARI UM BUTON — Supabase Authentication + Profiles */
(() => {
  'use strict';

  const SUPABASE_URL = 'https://ooxyhxzvutqcvxxyfeip.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_kkqZUamjMt4yCpA4coBI8w_kNIxvtpI';
  const SUPABASE_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

  const pages = {
    dashboard: { title: 'Dashboard', desc: 'Ringkasan ruang akademik ADARI.' },
    matakuliah: { title: 'Mata Kuliah', desc: 'Kelola daftar mata kuliah dan ruang kelas digital.' },
    mahasiswa: { title: 'Mahasiswa', desc: 'Kelola data mahasiswa dan peserta setiap kelas.' },
    materi: { title: 'Materi & Video', desc: 'Atur bahan ajar, dokumen, tautan, dan video pembelajaran.' },
    tugas: { title: 'Tugas', desc: 'Kelola instruksi, tenggat, pengumpulan, dan umpan balik tugas.' },
    ujian: { title: 'UTS & UAS', desc: 'Atur jadwal, instruksi, pelaksanaan, dan evaluasi ujian.' },
    penilaian: { title: 'Penilaian', desc: 'Pantau hasil tugas, UTS, UAS, dan nilai akhir mahasiswa.' }
  };

  const roleContent = {
    dosen: {
      title: 'Selamat Datang di ADARI UM BUTON.',
      desc: 'Kelola perkuliahan, materi, aktivitas mahasiswa, dan evaluasi dalam satu ruang digital.',
      eyebrow: 'SISTEM INFORMASI AKADEMIK PENGAJARAN',
      heroTitle: 'Belajar, bertumbuh,<br><em>dan berdampak.</em>',
      heroDesc: 'Satu ruang digital untuk menghubungkan dosen, mahasiswa, materi pembelajaran, dan aktivitas akademik.',
      button: 'Jelajahi Ruang Kuliah',
      summary: 'Ringkasan Pengajaran',
      summaryDesc: 'Gambaran aktivitas akademik semester berjalan.',
      courseTitle: 'Mata Kuliah Saya',
      courseDesc: 'Ruang pengajaran yang dikelola.',
      hint: 'Mata kuliah lain dapat ditambahkan melalui menu Mata Kuliah.',
      quickTitle: 'Akses Cepat',
      quickDesc: 'Menu pengelolaan utama.'
    },
    mahasiswa: {
      title: 'Selamat Datang, Mahasiswa!',
      desc: 'Selamat belajar di ADARI. Temukan materi, ikuti aktivitas perkuliahan, kumpulkan tugas, dan pantau perkembangan akademik Anda.',
      eyebrow: 'RUANG BELAJAR DIGITAL MAHASISWA',
      heroTitle: 'Ruang belajar untuk<br><em>masa depan gemilang.</em>',
      heroDesc: 'Akses perkuliahan dalam satu tempat. Belajar aktif, selesaikan tugas tepat waktu, dan raih capaian terbaik.',
      button: 'Masuk Ruang Kuliah',
      summary: 'Ringkasan Aktivitas Belajar',
      summaryDesc: 'Informasi pembelajaran pada semester berjalan.',
      courseTitle: 'Mata Kuliah Diikuti',
      courseDesc: 'Ruang kelas digital yang tersedia untuk Anda.',
      hint: 'Mata kuliah dan aktivitas kelas akan tampil setelah data mahasiswa terhubung.',
      quickTitle: 'Aktivitas Pembelajaran',
      quickDesc: 'Akses kebutuhan belajar Anda.'
    }
  };

  const $ = id => document.getElementById(id);
  let supabaseClient;
  let currentProfile = null;

  function loadSupabase() {
    return new Promise((resolve, reject) => {
      if (window.supabase?.createClient) return resolve();

      const script = document.createElement('script');
      script.src = SUPABASE_CDN;
      script.onload = resolve;
      script.onerror = () => reject(
        new Error('Pustaka Supabase gagal dimuat. Periksa koneksi internet.')
      );
      document.head.appendChild(script);
    });
  }

  function addBaseStyles() {
    if ($('adari-auth-style')) return;

    const style = document.createElement('style');
    style.id = 'adari-auth-style';
    style.textContent = `
      .adari-auth-screen {
        position:fixed; inset:0; z-index:1000;
        display:grid; place-items:center; padding:20px;
        background:linear-gradient(135deg,#451326,#641d32 65%,#8b5260);
        font-family:'DM Sans',sans-serif;
      }
      .adari-auth-card {
        width:min(100%,420px); background:#fff;
        border-radius:20px; padding:30px;
        box-shadow:0 24px 70px #18071155;
      }
      .adari-auth-logo {
        width:86px; height:86px; object-fit:contain;
        display:block; margin:0 auto 14px;
      }
      .adari-auth-card h2 {
        text-align:center; color:#641d32;
        font:800 23px Manrope,sans-serif; margin:0 0 7px;
      }
      .adari-auth-card .sub {
        text-align:center; color:#817b80;
        font-size:12px; line-height:1.6; margin:0 0 22px;
      }
      .adari-auth-card label {
        display:block; font-size:11px; font-weight:700;
        color:#51474b; margin:13px 0 6px;
      }
      .adari-auth-card input {
        width:100%; height:44px; border:1px solid #e8dfe2;
        border-radius:9px; padding:0 12px;
        font:13px 'DM Sans',sans-serif; outline:none;
        box-sizing:border-box;
      }
      .adari-auth-card input:focus {
        border-color:#812d49; box-shadow:0 0 0 3px #812d4915;
      }
      .adari-auth-submit {
        width:100%; height:45px; border:0; border-radius:9px;
        background:#641d32; color:#fff; font-weight:800;
        margin-top:20px; cursor:pointer;
      }
      .adari-auth-submit:disabled { opacity:.6; cursor:wait; }
      .adari-auth-error {
        display:none; background:#fff0f0; color:#9b3030;
        padding:10px; border-radius:8px;
        font-size:11px; line-height:1.5; margin-top:13px;
      }
      .adari-auth-foot {
        text-align:center; color:#a39a9d;
        font-size:10px; margin-top:18px;
      }
      .adari-user-tools {
        display:flex; align-items:center; gap:9px; margin-left:10px;
      }
      .adari-logout {
        border:1px solid #eadde1; background:#fff; color:#641d32;
        border-radius:8px; padding:8px 10px;
        font-size:10px; font-weight:700; cursor:pointer;
      }
      #adariAppLoading {
        position:fixed; inset:0; z-index:999;
        background:#fbf9f8; display:grid; place-items:center;
        color:#641d32; font:700 14px 'DM Sans',sans-serif;
      }
      @media(max-width:600px) {
        .adari-auth-card { padding:24px 20px; }
        .adari-user-tools { margin-left:0; }
        .adari-logout { padding:7px; }
      }
    `;
    document.head.appendChild(style);
  }

  function showLoading(message = 'Menyiapkan ADARI…') {
    let el = $('adariAppLoading');

    if (!el) {
      el = document.createElement('div');
      el.id = 'adariAppLoading';
      document.body.appendChild(el);
    }

    el.textContent = message;
    el.style.display = 'grid';
  }

  function hideLoading() {
    if ($('adariAppLoading')) {
      $('adariAppLoading').style.display = 'none';
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  function friendlyAuthError(message) {
    if (/Invalid login credentials/i.test(message)) {
      return 'Email atau kata sandi tidak sesuai. Silakan periksa kembali.';
    }

    if (/Email not confirmed/i.test(message)) {
      return 'Email belum dikonfirmasi. Hubungi admin ADARI.';
    }

    return 'Login belum berhasil: ' + message;
  }

  function showAuth(error = '') {
    $('adariAuthScreen')?.remove();

    const screen = document.createElement('div');
    screen.className = 'adari-auth-screen';
    screen.id = 'adariAuthScreen';

    screen.innerHTML = `
      <form class="adari-auth-card" id="adariLoginForm">
        <img class="adari-auth-logo"
          src="assets/logo-adari.webp"
          alt="Logo ADARI"
          onerror="this.style.display='none'">

        <h2>ADARI UM BUTON</h2>
        <p class="sub">
          Ruang Akademik Digital<br>
          Silakan masuk menggunakan akun yang telah terdaftar.
        </p>

        <label for="adariEmail">Email</label>
        <input id="adariEmail" type="email"
          autocomplete="username"
          placeholder="nama@email.com" required>

        <label for="adariPassword">Kata sandi</label>
        <input id="adariPassword" type="password"
          autocomplete="current-password"
          placeholder="Masukkan kata sandi" required>

        <div class="adari-auth-error" id="adariAuthError"
          style="display:${error ? 'block' : 'none'}">
          ${escapeHtml(error)}
        </div>

        <button class="adari-auth-submit"
          id="adariLoginButton" type="submit">
          Masuk ke ADARI
        </button>

        <div class="adari-auth-foot">
          Universitas Muhammadiyah Buton
        </div>
      </form>
    `;

    document.body.appendChild(screen);

    $('adariLoginForm').addEventListener('submit', async event => {
      event.preventDefault();

      const button = $('adariLoginButton');
      const errorBox = $('adariAuthError');

      button.disabled = true;
      button.textContent = 'Memeriksa akun…';
      errorBox.style.display = 'none';

      const { error } = await supabaseClient.auth.signInWithPassword({
        email: $('adariEmail').value.trim(),
        password: $('adariPassword').value
      });

      if (error) {
        errorBox.textContent = friendlyAuthError(error.message);
        errorBox.style.display = 'block';
        button.disabled = false;
        button.textContent = 'Masuk ke ADARI';
      }
    });
  }

  function ensureUserTools() {
    const topActions = document.querySelector('.top-actions');
    if (!topActions || $('adariUserTools')) return;

    document.querySelectorAll('.role-switch').forEach(el => {
      el.style.display = 'none';
    });

    const tools = document.createElement('div');
    tools.className = 'adari-user-tools';
    tools.id = 'adariUserTools';
    tools.innerHTML = `
      <button type="button" class="adari-logout" id="adariLogout">
        Keluar
      </button>
    `;

    topActions.appendChild(tools);

    $('adariLogout').addEventListener('click', async () => {
      $('adariLogout').disabled = true;

      const { error } = await supabaseClient.auth.signOut();

      if (error) {
        alert('Belum dapat keluar: ' + error.message);
        $('adariLogout').disabled = false;
      }
    });
  }

  function applyProfile(profile, user) {
    currentProfile = profile;

    const role = String(profile.role || '').toLowerCase();

    const viewRole = ['admin', 'dosen', 'lecturer'].includes(role)
      ? 'dosen'
      : role === 'mahasiswa'
        ? 'mahasiswa'
        : null;

    if (!viewRole) {
      throw new Error(
        'Peran akun belum dikenali. Hubungi admin ADARI untuk memeriksa kolom role pada profil.'
      );
    }

    const displayName =
      profile.full_name || user.email || 'Pengguna ADARI';

    document.querySelectorAll('.profile-text strong').forEach(el => {
      el.textContent = displayName;
    });

    document.querySelectorAll('.profile-text span').forEach(el => {
      el.textContent = viewRole === 'dosen'
        ? 'Dosen / Admin ADARI'
        : 'Mahasiswa ADARI';
    });

    document.querySelectorAll('.owner-mini b').forEach(el => {
      if (viewRole === 'mahasiswa') {
        el.textContent = 'ADARI UM BUTON';
      }
    });

    document.querySelectorAll('.role-switch').forEach(el => {
      el.style.display = 'none';
    });

    setRole(viewRole);

    const adminOnlyPages = ['mahasiswa', 'penilaian'];

    document.querySelectorAll('.nav-link').forEach(link => {
      if (
        viewRole === 'mahasiswa' &&
        adminOnlyPages.includes(link.dataset.page)
      ) {
        link.style.display = 'none';
      } else {
        link.style.display = '';
      }
    });

    if (viewRole === 'mahasiswa') {
      document.querySelectorAll(
        '.quick-link[data-go="penilaian"]'
      ).forEach(el => {
        el.style.display = 'none';
      });
    }

    ensureUserTools();
    $('adariAuthScreen')?.remove();
    hideLoading();
  }

  async function loadProfile(user) {
    const { data, error } = await supabaseClient
      .from('profiles')
      .select('id,email,full_name,npm,role')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      throw new Error(
        'Tidak dapat membaca profil ADARI: ' + error.message
      );
    }

    if (!data) {
      throw new Error(
        'Akun berhasil masuk, tetapi profil belum terdaftar. Hubungi admin ADARI.'
      );
    }

    applyProfile(data, user);
  }

  function go(page) {
    const data = pages[page] || pages.dashboard;

    if (!$('dashboardPage') || !$('subPage')) return;

    $('crumb').textContent = data.title;

    document.querySelectorAll('.nav-link').forEach(a => {
      a.classList.toggle('active', a.dataset.page === page);
    });

    if (page === 'dashboard') {
      $('dashboardPage').classList.remove('hidden');
      $('subPage').classList.add('hidden');
    } else {
      $('dashboardPage').classList.add('hidden');
      $('subPage').classList.remove('hidden');

      $('subTitle').textContent = data.title;
      $('subDesc').textContent = data.desc;
      $('placeholderTitle').textContent =
        `Modul ${data.title} sedang disiapkan`;

      $('placeholderText').textContent =
        'Koneksi akun sudah aktif. Fitur pengelolaan data modul ini akan diaktifkan setelah struktur kolom dan kebijakan aksesnya diverifikasi.';
    }

    $('sidebar')?.classList.remove('open');
    $('scrim')?.classList.remove('show');

    window.location.hash = page;
  }

  function setRole(role) {
    const d = roleContent[role];
    if (!d) return;

    $('welcomeTitle').textContent = d.title;
    $('welcomeDesc').textContent = d.desc;
    $('welcomeEyebrow').textContent = d.eyebrow;
    $('heroTitle').innerHTML = d.heroTitle;
    $('heroDesc').textContent = d.heroDesc;
    $('heroButton').innerHTML = d.button + ' <span>→</span>';
    $('summaryTitle').textContent = d.summary;
    $('summaryDesc').textContent = d.summaryDesc;
    $('coursePanelTitle').textContent = d.courseTitle;
    $('coursePanelDesc').textContent = d.courseDesc;
    $('courseHint').textContent = d.hint;
    $('quickTitle').textContent = d.quickTitle;
    $('quickDesc').textContent = d.quickDesc;

    const cards = document.querySelectorAll('.stat-card');

    const values = role === 'mahasiswa'
      ? [
          ['▤','KELAS','1','Mata Kuliah Aktif','Ruang kelas percontohan'],
          ['♙','IDENTITAS','—','Data Mahasiswa','Menunggu verifikasi akun'],
          ['▣','MATERI','0','Materi Tersedia','Materi akan tampil di sini'],
          ['☷','TUGAS','0','Tugas Menunggu','Pantau tenggat pengumpulan']
        ]
      : [
          ['▤','AKTIF','1','Mata Kuliah','Mata kuliah percontohan'],
          ['♙','DATA','—','Mahasiswa Terdaftar','Menunggu data kelas'],
          ['▣','KONTEN','0','Materi & Video','Belum ada materi diunggah'],
          ['☷','AKTIVITAS','0','Tugas Dikumpulkan','Belum ada pengumpulan']
        ];

    cards.forEach((card, i) => {
      const v = values[i];
      if (!v) return;

      card.querySelector('.stat-icon').textContent = v[0];
      card.querySelector('.stat-trend').textContent = v[1];
      card.querySelector('strong').textContent = v[2];

      card.querySelector(
        'span:not(.stat-icon):not(.stat-trend)'
      ).textContent = v[3];

      card.querySelector('small').textContent = v[4];
    });
  }

  function bindNavigation() {
    document.querySelectorAll('[data-page]').forEach(el => {
      el.addEventListener('click', event => {
        event.preventDefault();
        go(el.dataset.page);
      });
    });

    document.querySelectorAll('[data-go]').forEach(el => {
      el.addEventListener('click', () => go(el.dataset.go));
    });

    $('menuBtn')?.addEventListener('click', () => {
      $('sidebar')?.classList.add('open');
      $('scrim')?.classList.add('show');
    });

    $('closeSidebar')?.addEventListener('click', () => {
      $('sidebar')?.classList.remove('open');
      $('scrim')?.classList.remove('show');
    });

    $('scrim')?.addEventListener('click', () => {
      $('sidebar')?.classList.remove('open');
      $('scrim')?.classList.remove('show');
    });

    $('heroButton')?.addEventListener('click', () => {
      go('matakuliah');
    });
  }

  async function start() {
    addBaseStyles();
    showLoading();
    bindNavigation();

    try {
      await loadSupabase();

      supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
      );

      const {
        data: { session },
        error
      } = await supabaseClient.auth.getSession();

      if (error) throw error;

      if (session?.user) {
        try {
          await loadProfile(session.user);
        } catch (profileError) {
          hideLoading();
          showAuth(profileError.message);
        }
      } else {
        hideLoading();
        showAuth();
      }

      supabaseClient.auth.onAuthStateChange(
        async (_event, sessionNow) => {
          if (sessionNow?.user) {
            showLoading('Memuat profil pengguna…');

            try {
              await loadProfile(sessionNow.user);
            } catch (profileError) {
              hideLoading();
              showAuth(profileError.message);
            }
          } else {
            currentProfile = null;
            $('adariUserTools')?.remove();
            hideLoading();
            showAuth();
          }
        }
      );

      const initial = location.hash.replace('#', '');
      go(pages[initial] ? initial : 'dashboard');

    } catch (error) {
      hideLoading();

      showAuth(
        'Koneksi ADARI belum berhasil: ' +
        (error.message ||
          'Periksa koneksi internet dan konfigurasi Supabase.')
      );
    }
  }

  document.addEventListener('DOMContentLoaded', start);
})();
