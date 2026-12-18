
/* =========================================================
   ADARI UM BUTON
   INTEGRASI FRONTEND DENGAN SUPABASE
   Menggunakan 11 tabel yang sudah tersedia.
   ========================================================= */

(function () {
  "use strict";

  const SUPABASE_URL = "https://ooxyhxzvutqcvxxyfeip.supabase.co";
  const SUPABASE_KEY = "sb_publishable_kkqZUamjMt4yCpA4coBI8w_kNIxvtpI";

  const TABLES = [
    "profiles",
    "courses",
    "enrollments",
    "materials",
    "assignments",
    "submissions",
    "exams",
    "exam_submissions",
    "final_grades",
    "download_requests",
    "announcements"
  ];

  let db = null;

  // Memuat pustaka Supabase jika belum tersedia
  function loadSupabase() {
    return new Promise((resolve, reject) => {
      if (window.supabase?.createClient) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src =
        "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

      script.onload = resolve;
      script.onerror = () =>
        reject(new Error("Pustaka Supabase gagal dimuat."));

      document.head.appendChild(script);
    });
  }

  function showStatus(message, success = true) {
    console.log("[ADARI]", message);

    const status = document.getElementById("adariConnectionStatus");

    if (status) {
      status.textContent = message;
      status.dataset.status = success ? "success" : "error";
    }
  }

  async function initialize() {
    try {
      await loadSupabase();

      // Menggunakan client yang sudah ada jika tersedia.
      // Jika belum, membuat koneksi baru.
      db =
        window.adariSupabase ||
        window.supabaseClient ||
        window.supabase.createClient(
          SUPABASE_URL,
          SUPABASE_KEY
        );

      window.adariSupabase = db;

      showStatus("ADARI terhubung dengan Supabase.");

      // Periksa sesi login
      const { data: sessionData, error: sessionError } =
        await db.auth.getSession();

      if (sessionError) throw sessionError;

      if (sessionData.session) {
        console.log(
          "[ADARI] Pengguna aktif:",
          sessionData.session.user.email
        );

        await getProfile();
      } else {
        console.log("[ADARI] Belum ada pengguna yang login.");
      }

      // Pantau perubahan status login
      db.auth.onAuthStateChange((event, session) => {
        console.log("[ADARI] Status autentikasi:", event);

        if (session) {
          console.log(
            "[ADARI] Pengguna:",
            session.user.email
          );
        }
      });

      // Periksa akses ke seluruh tabel
      await checkDatabase();

    } catch (error) {
      console.error("[ADARI] Kesalahan koneksi:", error);
      showStatus("Koneksi Supabase gagal: " + error.message, false);
    }
  }

  // Mengambil profil pengguna yang sedang login
  async function getProfile() {
    const { data: authData, error: authError } =
      await db.auth.getUser();

    if (authError) throw authError;

    if (!authData.user) return null;

    const { data, error } = await db
      .from("profiles")
      .select("*")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (error) {
      console.error("[ADARI] Gagal membaca profil:", error);
      return null;
    }

    window.adariProfile = data;

    console.log("[ADARI] Profil pengguna:", data);

    return data;
  }

  // Memeriksa akses ke 11 tabel
  async function checkDatabase() {
    const results = [];

    for (const table of TABLES) {
      try {
        const { error } = await db
          .from(table)
          .select("*")
          .limit(1);

        results.push({
          tabel: table,
          status: error ? "Perlu diperiksa" : "Terbaca",
          keterangan: error ? error.message : "Akses berhasil"
        });

      } catch (error) {
        results.push({
          tabel: table,
          status: "Gagal",
          keterangan: error.message
        });
      }
    }

    console.table(results);

    window.adariDatabaseCheck = results;

    const failed = results.filter(
      item => item.status !== "Terbaca"
    );

    if (failed.length === 0) {
      showStatus("Koneksi berhasil. Seluruh 11 tabel dapat diakses.");
    } else {
      showStatus(
        "Koneksi aktif, tetapi ada " +
        failed.length +
        " tabel yang perlu diperiksa.",
        false
      );
    }

    return results;
  }

  // Fungsi umum membaca data dari tabel
  async function getData(table) {
    if (!TABLES.includes(table)) {
      throw new Error("Nama tabel tidak terdaftar: " + table);
    }

    const { data, error } = await db
      .from(table)
      .select("*");

    if (error) throw error;

    return data;
  }

  // Fungsi umum menambahkan data
  async function insertData(table, values) {
    if (!TABLES.includes(table)) {
      throw new Error("Nama tabel tidak terdaftar: " + table);
    }

    const { data, error } = await db
      .from(table)
      .insert(values)
      .select();

    if (error) throw error;

    return data;
  }

  // Fungsi umum memperbarui data
  async function updateData(table, id, values) {
    if (!TABLES.includes(table)) {
      throw new Error("Nama tabel tidak terdaftar: " + table);
    }

    const { data, error } = await db
      .from(table)
      .update(values)
      .eq("id", id)
      .select();

    if (error) throw error;

    return data;
  }

  // Fungsi umum menghapus data
  async function deleteData(table, id) {
    if (!TABLES.includes(table)) {
      throw new Error("Nama tabel tidak terdaftar: " + table);
    }

    const { error } = await db
      .from(table)
      .delete()
      .eq("id", id);

    if (error) throw error;

    return true;
  }

  // Menyediakan fungsi integrasi untuk halaman ADARI
  window.ADARI = {
    db: () => db,
    getProfile,
    checkDatabase,
    getData,
    insertData,
    updateData,
    deleteData,
    tables: TABLES
  };

  // Mulai integrasi
  initialize();

})();
