let reminderLogSearch = "";

function clearFeeReminderLogs(onlyFiltered = false) {
  if (session && session.role === "student") {
    alert("Students cannot clear reminder logs.");
    return;
  }
  const logs = Array.isArray(state.smsLogs) ? state.smsLogs : [];
  if (!logs.length) {
    alert("Reminder log already empty ide.");
    return;
  }

  const q = String(reminderLogSearch || "").toLowerCase().trim();
  const isMatch = l => {
    if (!q) return true;
    return [l.id, l.to, l.type, l.message, l.sentAt]
      .map(v => String(v || "").toLowerCase())
      .join(" ")
      .includes(q);
  };

  if (onlyFiltered && q) {
    const remaining = logs.filter(l => !isMatch(l));
    const removedCount = logs.length - remaining.length;
    if (!removedCount) {
      alert("Filter ge match aagiro logs illa.");
      return;
    }
    if (!confirm(`Filter match aada ${removedCount} reminder log(s) clean madbeka?`)) return;
    state.smsLogs = remaining;
  } else {
    if (!confirm(`Ella ${logs.length} fees reminder / SMS logs clean madbeka?`)) return;
    state.smsLogs = [];
  }

  persistLocalFast(state);
  autoSave();
  pushToCloudNow().catch(() => {});
  render();
  alert("Fees reminder log clean aagide!");
}

function viewReminders() {
  const canClean = session && session.role !== "student";
  const q = String(reminderLogSearch || "").toLowerCase().trim();
  const allLogs = Array.isArray(state.smsLogs) ? state.smsLogs : [];
  const filteredLogs = q
    ? allLogs.filter(l =>
        [l.id, l.to, l.type, l.message, l.sentAt]
          .map(v => String(v || "").toLowerCase())
          .join(" ")
          .includes(q)
      )
    : allLogs;

  return `
    <div class="card">
      <div class="card-hdr">
        <h3>🔔 Pending Fees Reminders &amp; SMS Log</h3>
        <button class="btn btn-accent btn-sm" onclick="sendAllDueReminders()">📲 Send Reminders to All Due Students</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Class &amp; Phone</th><th>School Due</th><th>Van Due</th><th>Total Due</th><th>Action</th></tr></thead>
          <tbody>
            ${state.students.map(s => {
              const sDue = Math.max(0, Number(s.totalFee||0) - Number(s.paidFee||0));
              const vDue = Math.max(0, Number(s.vanFee||0) - Number(s.vanPaid||0));
              return `<tr>
                <td><strong>${s.name}</strong> (${s.id})</td>
                <td>${s.className} • ${s.phone || "-"}</td>
                <td>${inr(sDue)}</td><td>${inr(vDue)}</td>
                <td><strong style="color:#dc2626;">${inr(sDue + vDue)}</strong></td>
                <td><button class="btn btn-warning btn-sm" onclick="sendFeeReminder('${s.id}')">🔔 Send Reminder</button></td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
    <div class="card">
      <div class="card-hdr">
        <h3>Sent SMS / Reminder Logs (${filteredLogs.length}${q ? ` / ${allLogs.length}` : ""})</h3>
        ${canClean ? `
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input
            type="text"
            value="${reminderLogSearch.replace(/"/g, "&quot;")}"
            placeholder="Search log..."
            oninput="reminderLogSearch=this.value;render();"
            style="width:180px;padding:5px 9px;font-size:12px;"
          />
          ${q ? `<button class="btn btn-outline btn-sm" onclick="clearFeeReminderLogs(true)">🧹 Clean Filtered</button>` : ""}
          <button class="btn btn-danger btn-sm" onclick="clearFeeReminderLogs(false)">🧹 Clean Log</button>
        </div>` : ""}
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>To</th><th>Type</th><th>Message</th><th>Date</th></tr></thead>
          <tbody>
            ${filteredLogs.length
              ? filteredLogs.map(l => `<tr><td>${l.id}</td><td><strong>${l.to}</strong></td><td><span class="badge b-blue">${l.type}</span></td><td>${l.message}</td><td>${l.sentAt}</td></tr>`).join("")
              : `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:16px;">No reminder logs found.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>`;
}
