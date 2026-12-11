// Project ID: mnllsandrgnshtgemogn | Region: ap-southeast-1
var SUPABASE_URL = "https://mnllsandrgnshtgemogn.supabase.co";
var SUPABASE_ANON_KEY = "sb_publishable_Mzyv62QPR6fLf47CB79RAg_MbEedDhn";

var sb = null;
var lang = "kn";
var studentsList = [];

var langBtn = document.getElementById("langBtn");
var admissionForm = document.getElementById("admissionForm");
var submitBtn = document.getElementById("submitBtn");
var statusMsg = document.getElementById("statusMsg");
var tableBody = document.getElementById("tableBody");
var searchInput = document.getElementById("searchInput");
var reloadBtn = document.getElementById("reloadBtn");

function keysReady() {
  return (
    typeof SUPABASE_URL === "string" &&
    SUPABASE_URL.startsWith("https://") &&
    typeof SUPABASE_ANON_KEY === "string" &&
    SUPABASE_ANON_KEY.length > 20 &&
    !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY")
  );
}

function getClient() {
  if (!sb && window.supabase && keysReady()) {
    sb = window.supabase.createClient(SUPABASE_URL.trim(), SUPABASE_ANON_KEY.trim());
  }
  return sb;
}

langBtn.addEventListener("click", function () {
  lang = lang === "kn" ? "en" : "kn";
  langBtn.textContent = lang === "kn" ? "English" : "ಕನ್ನಡ";

  document.querySelectorAll("[data-kn]").forEach(function (el) {
    el.textContent = el.getAttribute("data-" + lang);
  });

  searchInput.placeholder =
    lang === "kn"
      ? "ಹೆಸರು ಅಥವಾ ದಾಖಲಾತಿ ಸಂಖ್ಯೆ ಹುಡುಕಿ..."
      : "Search name or Adm No...";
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
    tableBody.innerHTML = '<tr><td colspan="5" class="center">ಮೊದಲು app.js ನಲ್ಲಿ SUPABASE_ANON_KEY ಹಾಕಿ.</td></tr>';
    return;
  }

  var client = getClient();
  if (!client) {
    tableBody.innerHTML = '<tr><td colspan="5" class="center">Supabase SDK ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಚೆಕ್ ಮಾಡಿ.</td></tr>';
    return;
  }

  tableBody.innerHTML = '<tr><td colspan="5" class="center">Loading...</td></tr>';

  try {
    var res = await client
      .from("students")
      .select("*")
      .order("created_at", { ascending: false });

    if (res.error) {
      tableBody.innerHTML = '<tr><td colspan="5" class="center">Error: ' + esc(res.error.message) + '</td></tr>';
      return;
    }

    studentsList = res.data || [];
    renderTable(studentsList);
  } catch (err) {
    tableBody.innerHTML = '<tr><td colspan="5" class="center">Network Error: ' + esc(err.message) + '</td></tr>';
  }
}

function renderTable(rows) {
  if (!rows.length) {
    tableBody.innerHTML =
      '<tr><td colspan="5" class="center">' +
      (lang === "kn" ? "ಯಾವುದೇ ವಿದ್ಯಾರ್ಥಿ ದಾಖಲೆಗಳು ಇಲ್ಲ." : "No student records found.") +
      "</td></tr>";
    return;
  }

  var htmlRows = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var delLabel = lang === "kn" ? "ಅಳಿಸಿ" : "Delete";
    htmlRows.push(
      "<tr>" +
        "<td><strong>" + esc(r.admission_no) + "</strong></td>" +
        "<td>" + esc(r.student_name) + "</td>" +
        "<td>" + esc(r.class_name) + "</td>" +
        "<td>" + esc(r.parent_name) + "<br><small>" + esc(r.phone) + "</small></td>" +
        "<td><button type=\"button\" class=\"btn-del\" data-id=\"" + esc(r.id) + "\">" + delLabel + "</button></td>" +
      "</tr>"
    );
  }
  tableBody.innerHTML = htmlRows.join("");

  var delButtons = tableBody.querySelectorAll(".btn-del");
  for (var j = 0; j < delButtons.length; j++) {
    delButtons[j].addEventListener("click", function () {
      var rowId = this.getAttribute("data-id");
      deleteRow(rowId);
    });
  }
}

admissionForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  if (!keysReady()) {
    showStatus("ಮೊದಲು app.js ನಲ್ಲಿ SUPABASE_ANON_KEY ಹಾಕಿ!", "#c62828");
    return;
  }

  var client = getClient();
  if (!client) {
    showStatus("Supabase connect ಆಗುತ್ತಿಲ್ಲ.", "#c62828");
    return;
  }

  submitBtn.disabled = true;
  showStatus(lang === "kn" ? "ಉಳಿಸಲಾಗುತ್ತಿದೆ..." : "Saving...", "#1565c0");

  var record = {
    admission_no: document.getElementById("admission_no").value.trim(),
    student_name: document.getElementById("student_name").value.trim(),
    class_name: document.getElementById("class_name").value,
    dob: document.getElementById("dob").value || null,
    parent_name: document.getElementById("parent_name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    address: document.getElementById("address").value.trim() || null,
  };

  var res = await client.from("students").insert([record]);
  submitBtn.disabled = false;

  if (res.error) {
    showStatus("Error: " + res.error.message, "#c62828");
    return;
  }

  showStatus(
    lang === "kn" ? "ವಿದ್ಯಾರ್ಥಿ ವಿವರ ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ!" : "Student saved successfully!",
    "#2e7d32"
  );
  admissionForm.reset();
  fetchStudents();
});

async function deleteRow(id) {
  var ok = confirm(
    lang === "kn"
      ? "ಈ ದಾಖಲೆಯನ್ನು ಅಳಿಸಲು ಖಚಿತವಾಗಿದ್ದೀರಾ?"
      : "Are you sure you want to delete?"
  );
  if (!ok) return;

  var client = getClient();
  var res = await client.from("students").delete().eq("id", id);
  if (!res.error) fetchStudents();
}

searchInput.addEventListener("input", function (e) {
  var q = e.target.value.trim().toLowerCase();
  if (!q) {
    renderTable(studentsList);
    return;
  }
  var filtered = studentsList.filter(function (s) {
    return (
      (s.student_name && s.student_name.toLowerCase().includes(q)) ||
      (s.admission_no && s.admission_no.toLowerCase().includes(q)) ||
      (s.phone && s.phone.includes(q))
    );
  });
  renderTable(filtered);
});

reloadBtn.addEventListener("click", fetchStudents);
fetchStudents();
