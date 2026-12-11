// STEP 1: ಇಲ್ಲಿ ನಿಮ್ಮ Supabase Project URL ಮತ್ತು Anon Public Key ಹಾಕಿ
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let lang = "en";
let studentsList = [];

const langBtn = document.getElementById("langBtn");
const admissionForm = document.getElementById("admissionForm");
const submitBtn = document.getElementById("submitBtn");
const statusMsg = document.getElementById("statusMsg");
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const reloadBtn = document.getElementById("reloadBtn");

function keysReady() {
  return (
    SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("YOUR_PROJECT_ID") &&
    SUPABASE_ANON_KEY.length > 20 &&
    !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY")
  );
}

langBtn.addEventListener("click", () => {
  lang = lang === "en" ? "kn" : "en";
  langBtn.textContent = lang === "en" ? "ಕನ್ನಡ" : "English";

  document.querySelectorAll("[data-en]").forEach((el) => {
    el.textContent = el.getAttribute(`data-${lang}`);
  });

  searchInput.placeholder =
    lang === "en"
      ? "Search name or Adm No..."
      : "ಹೆಸರು ಅಥವಾ ದಾಖಲಾತಿ ಸಂಖ್ಯೆ ಹುಡುಕಿ...";
});

function esc(val) {
  if (!val) return "";
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showStatus(text, color) {
  statusMsg.textContent = text;
  statusMsg.style.color = color;
}

async function fetchStudents() {
  if (!keysReady()) {
    tableBody.innerHTML = `<tr><td colspan="5" class="center">ಮೊದಲು app.js ನಲ್ಲಿ SUPABASE_URL ಮತ್ತು SUPABASE_ANON_KEY ಹಾಕಿ.</td></tr>`;
    return;
  }

  tableBody.innerHTML = `<tr><td colspan="5" class="center">Loading...</td></tr>`;

  const { data, error } = await sb
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    tableBody.innerHTML = `<tr><td colspan="5" class="center">Error: ${esc(error.message)}</td></tr>`;
    return;
  }

  studentsList = data || [];
  renderTable(studentsList);
}

function renderTable(rows) {
  if (!rows.length) {
    tableBody.innerHTML = `<tr><td colspan="5" class="center">${
      lang === "en" ? "No student records found." : "ಯಾವುದೇ ವಿದ್ಯಾರ್ಥಿ ದಾಖಲೆಗಳು ಇಲ್ಲ."
    }</td></tr>`;
    return;
  }

  tableBody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td><strong>${esc(r.admission_no)}</strong></td>
        <td>${esc(r.student_name)}</td>
        <td>${esc(r.class_name)}</td>
        <td>${esc(r.parent_name)}<br><small>${esc(r.phone)}</small></td>
        <td>
          <button type="button" class="btn-del" onclick="deleteRow('${esc(r.id)}')">
            ${lang === "en" ? "Delete" : "ಅಳಿಸಿ"}
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

admissionForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!keysReady()) {
    showStatus("ಮೊದಲು app.js ನಲ್ಲಿ Supabase URL & Key ಹಾಕಿ!", "#c62828");
    return;
  }

  submitBtn.disabled = true;
  showStatus(lang === "en" ? "Saving..." : "ಉಳಿಸಲಾಗುತ್ತಿದೆ...", "#1565c0");

  const record = {
    admission_no: document.getElementById("admission_no").value.trim(),
    student_name: document.getElementById("student_name").value.trim(),
    class_name: document.getElementById("class_name").value,
    dob: document.getElementById("dob").value || null,
    parent_name: document.getElementById("parent_name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    address: document.getElementById("address").value.trim() || null,
  };

  const { error } = await sb.from("students").insert([record]);
  submitBtn.disabled = false;

  if (error) {
    showStatus("Error: " + error.message, "#c62828");
    return;
  }

  showStatus(
    lang === "en" ? "Student saved successfully!" : "ವಿದ್ಯಾರ್ಥಿ ವಿವರ ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ!",
    "#2e7d32"
  );
  admissionForm.reset();
  fetchStudents();
});

window.deleteRow = async function (id) {
  const ok = confirm(
    lang === "en"
      ? "Are you sure you want to delete?"
      : "ಈ ದಾಖಲೆಯನ್ನು ಅಳಿಸಲು ಖಚಿತವಾಗಿದ್ದೀರಾ?"
  );
  if (!ok) return;

  const { error } = await sb.from("students").delete().eq("id", id);
  if (!error) fetchStudents();
};

searchInput.addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  if (!q) {
    renderTable(studentsList);
    return;
  }
  const filtered = studentsList.filter(
    (s) =>
      (s.student_name && s.student_name.toLowerCase().includes(q)) ||
      (s.admission_no && s.admission_no.toLowerCase().includes(q)) ||
      (s.phone && s.phone.includes(q))
  );
  renderTable(filtered);
});

reloadBtn.addEventListener("click", fetchStudents);
fetchStudents();
