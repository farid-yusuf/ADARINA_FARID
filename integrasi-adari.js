
/* =====================================================
   ADARI UM BUTON - MODUL MATA KULIAH
   Integrasi Supabase
   ===================================================== */
(() => {
  "use strict";

  const URL_DB = "https://ooxyhxzvutqcvxxyfeip.supabase.co";
  const KEY_DB = "sb_publishable_kkqZUamjMt4yCpA4coBI8w_kNIxvtpI";
  let db = null;
  let courses = [];

  const $ = (id) => document.getElementById(id);

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function styles() {
    if ($("adari-course-style")) return;
    const style = document.createElement("style");
    style.id = "adari-course-style";
    style.textContent = `
      .course-module{display:grid;gap:18px}
      .course-toolbar{display:flex;justify-content:space-between;
        align-items:center;gap:12px;flex-wrap:wrap}
      .course-search{padding:12px 15px;border:1px solid #e8dfe2;
        border-radius:9px;min-width:220px;font:inherit}
      .course-add{background:#641d32;color:white;border:0;
        border-radius:9px;padding:12px 18px;font-weight:700;cursor:pointer}
      .course-list{display:grid;gap:12px}
      .course-item{background:white;border:1px solid #eee5e8;
        border-radius:13px;padding:18px;display:flex;
        justify-content:space-between;gap:15px;align-items:center}
      .course-item h3{margin:6px 0;color:#351522;font-size:16px}
      .course-meta{font-size:11px;color:#81777b;line-height:1.8}
      .course-actions{display:flex;gap:7px;flex-wrap:wrap}
      .course-actions button{border:1px solid #eadde1;background:#fff;
        color:#641d32;padding:8px 11px;border-radius:7px;cursor:pointer}
      .course-actions .delete{color:#a52e36}
      .course-form{background:white;border:1px solid #eee5e8;
        padding:22px;border-radius:13px}
      .course-form h3{margin-top:0;color:#641d32}
      .course-fields{display:grid;grid-template-columns:1fr 1fr;gap:13px}
      .course-fields label{font-size:11px;font-weight:700;color:#62565b}
      .course-fields input,.course-fields select,.course-fields textarea{
        display:block;width:100%;box-sizing:border-box;margin-top:6px;
        padding:11px;border:1px solid #e5dce0;border-radius:8px;
        font:13px inherit;background:white}
      .course-fields textarea{min-height:75px;resize:vertical}
      .course-form-actions{display:flex;gap:9px;margin-top:17px}
      .course-form-actions button{padding:11px 17px;border:0;
        border-radius:8px;cursor:pointer;font-weight:700}
      .course-save{background:#641d32;color:white}
      .course-cancel{background:#f4edef;color:#641d32}
      .course-message{padding:12px;border-radius:8px;
        background:#f8f2f3;color:#641d32;font-size:12px}
      .course-empty{text-align:center;padding:35px;color:#81777b;
        background:#fff;border:1px dashed #dfd2d7;border-radius:12px}
      @media(max-width:600px){
        .course-fields{grid-template-columns:1fr}
        .course-item{align-items:flex-start;flex-direction:column}
      }
    `;
    document.head.appendChild(style);
  }

  function coursePage() {
    const panel = document.querySelector("#subPage .placeholder-panel");
    if (!panel) return;

    panel.className = "course-module";
    panel.innerHTML = `
      <div class="course-toolbar">
        <input id="courseSearch" class="course-search"
          placeholder="Cari kode atau nama mata kuliah...">
        <button class="course-add" id="addCourse">
          + Tambah Mata Kuliah
        </button>
      </div>
      <div id="courseMessage"></div>
      <div id="courseFormArea"></div>
      <div id="courseList" class="course-list">
        <div class="course-empty">Memuat data mata kuliah...</div>
      </div>
    `;

    $("addCourse").onclick = () => showForm();
    $("courseSearch").oninput = renderList;
    loadCourses();
  }

  function message(text, error = false) {
    const box = $("courseMessage");
    if (!box) return;
    box.innerHTML = text
      ? `<div class="course-message" style="${error ? "color:#a52e36" : ""}">${esc(text)}</div>`
      : "";
  }

  async function loadCourses() {
    const list = $("courseList");
    if (!list || !db) return;

    list.innerHTML = `<div class="course-empty">Mengambil data...</div>`;

    const { data, error } = await db
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      list.innerHTML = "";
      message("Gagal membaca data: " + error.message, true);
      return;
    }

    courses = data || [];
    renderList();
  }

  function renderList() {
    const list = $("courseList");
    if (!list) return;

    const query = ($("courseSearch")?.value || "").toLowerCase();
    const filtered = courses.filter(c =>
      [c.code, c.name, c.program_study]
        .some(v => String(v || "").toLowerCase().includes(query))
    );

    if (!filtered.length) {
      list.innerHTML = `<div class="course-empty">
        ${courses.length ? "Mata kuliah tidak ditemukan." :
        "Belum ada mata kuliah. Klik Tambah Mata Kuliah untuk memulai."}
      </div>`;
      return;
    }

    list.innerHTML = filtered.map(c => `
      <article class="course-item">
        <div>
          <div class="course-meta">
            ${esc(c.code || "Tanpa kode")} · ${esc(c.program_study || "-")}
          </div>
          <h3>${esc(c.name)}</h3>
          <div class="course-meta">
            Semester ${esc(c.semester ?? "-")} · ${esc(c.sks)} SKS ·
            ${esc(c.academic_year || "-")} · ${esc(c.term || "-")}
          </div>
          <div class="course-meta">
            Status: ${c.is_active ? "Aktif" : "Tidak aktif"}
          </div>
        </div>
        <div class="course-actions">
          <button data-edit="${esc(c.id)}">Edit</button>
          <button class="delete" data-delete="${esc(c.id)}">Hapus</button>
        </div>
      </article>
    `).join("");

    list.querySelectorAll("[data-edit]").forEach(button => {
      button.onclick = () =>
        showForm(courses.find(c => c.id === button.dataset.edit));
    });

    list.querySelectorAll("[data-delete]").forEach(button => {
      button.onclick = () => deleteCourse(button.dataset.delete);
    });
  }

  function showForm(course = null) {
    const area = $("courseFormArea");
    if (!area) return;

    const c = course || {};
    area.innerHTML = `
      <form class="course-form" id="courseForm">
        <h3>${course ? "Ubah Mata Kuliah" : "Tambah Mata Kuliah"}</h3>
        <div class="course-fields">
          <label>Kode Mata Kuliah
            <input name="code" value="${esc(c.code)}"
              placeholder="Contoh: IP673211">
          </label>
          <label>Nama Mata Kuliah
            <input name="name" value="${esc(c.name)}" required>
          </label>
          <label>Program Studi
            <input name="program_study"
              value="${esc(c.program_study || "Ilmu Pemerintahan")}" required>
          </label>
          <label>Semester
            <input name="semester" type="number" min="1" max="14"
              value="${esc(c.semester ?? 4)}">
          </label>
          <label>Jumlah SKS
            <input name="sks" type="number" min="1" max="8"
              value="${esc(c.sks ?? 2)}" required>
          </label>
          <label>Tahun Akademik
            <input name="academic_year"
              value="${esc(c.academic_year || "2026/2027")}"
              placeholder="2026/2027">
          </label>
          <label>Semester Akademik
            <select name="term">
              <option value="Ganjil" ${c.term !== "Genap" ? "selected" : ""}>Ganjil</option>
              <option value="Genap" ${c.term === "Genap" ? "selected" : ""}>Genap</option>
            </select>
          </label>
          <label>Status
            <select name="is_active">
              <option value="true" ${c.is_active !== false ? "selected" : ""}>Aktif</option>
              <option value="false" ${c.is_active === false ? "selected" : ""}>Tidak aktif</option>
            </select>
          </label>
          <label style="grid-column:1/-1">Deskripsi
            <textarea name="description">${esc(c.description)}</textarea>
          </label>
        </div>
        <div class="course-form-actions">
          <button class="course-save" type="submit">Simpan</button>
          <button class="course-cancel" type="button" id="cancelCourse">Batal</button>
        </div>
      </form>
    `;

    $("cancelCourse").onclick = () => area.innerHTML = "";

    $("courseForm").onsubmit = async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const button = form.querySelector(".course-save");
      button.disabled = true;
      button.textContent = "Menyimpan...";

      const fd = new FormData(form);
      const values = {
        code: fd.get("code").trim() || null,
        name: fd.get("name").trim(),
        program_study: fd.get("program_study").trim(),
        semester: fd.get("semester") ? Number(fd.get("semester")) : null,
        sks: Number(fd.get("sks")),
        academic_year: fd.get("academic_year").trim() || null,
        term: fd.get("term"),
        description: fd.get("description").trim() || null,
        is_active: fd.get("is_active") === "true"
      };

      const result = course
        ? await db.from("courses").update(values).eq("id", course.id)
        : await db.from("courses").insert(values);

      if (result.error) {
        message("Data belum tersimpan: " + result.error.message, true);
        button.disabled = false;
        button.textContent = "Simpan";
        return;
      }

      area.innerHTML = "";
      message("Mata kuliah berhasil disimpan.");
      await loadCourses();
    };
  }

  async function deleteCourse(id) {
    const course = courses.find(c => c.id === id);
    if (!course) return;

    if (!confirm(`Hapus mata kuliah "${course.name}"?`)) return;

    const { error } = await db.from("courses").delete().eq("id", id);

    if (error) {
      message("Tidak dapat menghapus: " + error.message, true);
      return;
    }

    message("Mata kuliah berhasil dihapus.");
    await loadCourses();
  }

  async function initialize() {
    try {
      if (!window.supabase?.createClient) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }

      db = window.supabase.createClient(URL_DB, KEY_DB);
      window.adariSupabase = db;

      styles();

      window.addEventListener("hashchange", () => {
        if (location.hash === "#matakuliah") coursePage();
      });

      if (location.hash === "#matakuliah") coursePage();

    } catch (error) {
      console.error("[ADARI]", error);
    }
  }

  initialize();
})();
