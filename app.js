const pages = {
  dashboard: ["Dashboard", "Ringkasan aktivitas pengajaran.", "Dashboard", "Selamat datang di ADARI UM BUTON."],
  matakuliah: ["Mata Kuliah", "Kelola mata kuliah, kelas, dan tahun akademik.", "Pengelolaan Mata Kuliah", "Pada tahap berikutnya, dosen dapat menambah mata kuliah, menentukan semester, SKS, kelas, dan tahun akademik."],
  mahasiswa: ["Mahasiswa", "Kelola data mahasiswa dan keanggotaan kelas.", "Data Mahasiswa", "Daftar mahasiswa akan terhubung dengan verifikasi email, nama lengkap, NPM, program studi, dan kelas."],
  materi: ["Materi & Video", "Atur bahan ajar dan video pembelajaran.", "Materi & Video Pembelajaran", "Setiap mata kuliah akan memiliki materi per pertemuan, file PDF/PPT, tautan referensi, dan video YouTube."],
  tugas: ["Tugas", "Buat tugas, pantau setoran, dan berikan umpan balik.", "Pengelolaan Tugas", "Modul tugas akan mendukung unggah berkas, tenggat, status pemeriksaan, nilai ambang, catatan dosen, dan rekomendasi perbaikan."],
  ujian: ["UTS & UAS", "Kelola ujian tengah dan akhir semester.", "Pengelolaan UTS & UAS", "Jadwal, instruksi, soal, batas waktu, pengumpulan jawaban, serta penilaian ujian akan dikelola di sini."],
  penilaian: ["Penilaian", "Pantau hasil belajar dan ketuntasan mahasiswa.", "Rekap Penilaian", "Rekap nilai tugas, UTS, UAS, nilai akhir, dan status ketuntasan akan tersedia setelah modul penilaian dibangun."]
};
const dashboard = document.getElementById("dashboardPage");
const subPage = document.getElementById("subPage");
const crumb = document.getElementById("crumb");
function navigate(page) {
  const p = pages[page] || pages.dashboard;
  document.querySelectorAll(".nav-link").forEach(a => a.classList.toggle("active", a.dataset.page === page));
  crumb.textContent = p[0];
  if (page === "dashboard") {
    dashboard.classList.remove("hidden");
    subPage.classList.add("hidden");
  } else {
    dashboard.classList.add("hidden");
    subPage.classList.remove("hidden");
    document.getElementById("subTitle").textContent = p[0];
    document.getElementById("subDesc").textContent = p[1];
    document.getElementById("placeholderTitle").textContent = p[2];
    document.getElementById("placeholderText").textContent = p[3];
  }
  closeMenu();
}
function closeMenu() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("scrim").classList.remove("show");
}
document.querySelectorAll("[data-go]").forEach(el => el.addEventListener("click", () => navigate(el.dataset.go)));
document.querySelectorAll(".nav-link").forEach(el => el.addEventListener("click", e => { e.preventDefault(); navigate(el.dataset.page); }));
document.getElementById("menuBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("scrim").classList.add("show");
});
document.getElementById("closeSidebar").addEventListener("click", closeMenu);
document.getElementById("scrim").addEventListener("click", closeMenu);
