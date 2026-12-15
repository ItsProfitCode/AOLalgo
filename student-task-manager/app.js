// Todoschool — Student Task Manager
// Mendukung semua fitur utama + kompatibel dengan format file tasks.txt & schedules.txt

const STORAGE_TASKS = "todoschool_tasks_v1";
const STORAGE_SCHEDULES = "todoschool_schedules_v1";

const DAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];
const SCHEDULE_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(baseDate, days) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

const today = new Date();
const TODAY_ISO = toISODate(today);

// Data awal contoh (akan digunakan hanya jika localStorage masih kosong)
const DEFAULT_TASKS = [
  { id: 1, title: "Laporan Praktikum Algoritma", course: "Algoritma & Pemrograman", deadline: TODAY_ISO, time: "10:00", priority: 1, completed: 0 },
  { id: 2, title: "Latihan Soal Struktur Data", course: "Struktur Data", deadline: TODAY_ISO, time: "14:00", priority: 1, completed: 1 },
  { id: 3, title: "Resume Basis Data Relasional", course: "Basis Data", deadline: TODAY_ISO, time: "23:59", priority: 2, completed: 0 },
  { id: 4, title: "Presentasi Kelompok Jaringan", course: "Jaringan Komputer", deadline: addDays(today, 1), time: "10:00", priority: 2, completed: 0 },
  { id: 5, title: "Tugas Kalkulus Integral", course: "Kalkulus", deadline: addDays(today, 2), time: "16:00", priority: 3, completed: 1 },
  { id: 6, title: "Desain Wireframe Web", course: "Pemrograman Web", deadline: addDays(today, 4), time: "23:59", priority: 2, completed: 0 }
];

const DEFAULT_SCHEDULES = [
  { id: 1, course: "Algoritma & Pemrograman", day: "Senin", startTime: "08:00", endTime: "10:00", room: "Lab 301" },
  { id: 2, course: "Struktur Data", day: "Selasa", startTime: "10:00", endTime: "12:00", room: "Ruang B204" },
  { id: 3, course: "Basis Data", day: "Rabu", startTime: "13:00", endTime: "15:00", room: "Lab 202" },
  { id: 4, course: "Pemrograman Web", day: "Kamis", startTime: "09:00", endTime: "11:00", room: "Lab 305" },
  { id: 5, course: "Jaringan Komputer", day: "Jumat", startTime: "08:00", endTime: "10:00", room: "Ruang A102" }
];

let tasks = loadFromStorage(STORAGE_TASKS, DEFAULT_TASKS);
let schedules = loadFromStorage(STORAGE_SCHEDULES, DEFAULT_SCHEDULES);
let currentView = "dashboard";
let searchQuery = "";
let calDate = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedCalDate = TODAY_ISO;

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return JSON.parse(JSON.stringify(fallback));
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : JSON.parse(JSON.stringify(fallback));
  } catch {
    return JSON.parse(JSON.stringify(fallback));
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_TASKS, JSON.stringify(tasks));
}

function saveSchedules() {
  localStorage.setItem(STORAGE_SCHEDULES, JSON.stringify(schedules));
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2600);
}

function priorityLabel(p) {
  if (Number(p) === 1) return "Tinggi";
  if (Number(p) === 2) return "Sedang";
  return "Rendah";
}

function formatDeadlineDisplay(iso, time) {
  if (iso === TODAY_ISO) return `Hari ini${time ? ", " + time : ""}`;
  if (iso === addDays(today, 1)) return `Besok${time ? ", " + time : ""}`;
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}${time ? ", " + time : ""}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Bubble Sort berdasarkan deadline (sesuai spesifikasi di dokumen referensi)
function sortTasksByDeadlineBubbleSort() {
  const n = tasks.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      const a = `${tasks[j].deadline} ${tasks[j].time || "23:59"}`;
      const b = `${tasks[j + 1].deadline} ${tasks[j + 1].time || "23:59"}`;
      if (a.localeCompare(b) > 0) {
        const temp = tasks[j];
        tasks[j] = tasks[j + 1];
        tasks[j + 1] = temp;
      }
    }
  }
  saveTasks();
  renderAll();
  showToast("Tugas diurutkan berdasarkan deadline terdekat (Bubble Sort).");
}

function sortTasksByPriority() {
  tasks.sort((a, b) => Number(a.priority) - Number(b.priority) || a.deadline.localeCompare(b.deadline));
  saveTasks();
  renderAll();
  showToast("Tugas diurutkan berdasarkan prioritas tertinggi.");
}

function toggleTaskCompleted(id) {
  const item = tasks.find((t) => t.id === id);
  if (!item) return;
  item.completed = item.completed ? 0 : 1;
  saveTasks();
  renderAll();
  showToast(item.completed ? `"${item.title}" ditandai selesai.` : `"${item.title}" ditandai belum selesai.`);
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderAll();
  showToast("Tugas berhasil dihapus.");
}

function deleteSchedule(id) {
  schedules = schedules.filter((s) => s.id !== id);
  saveSchedules();
  renderAll();
  showToast("Jadwal kuliah dihapus.");
}

function getFilteredTasks() {
  const q = searchQuery.trim().toLowerCase();
  return tasks.filter((t) => {
    if (!q) return true;
    return t.title.toLowerCase().includes(q) || t.course.toLowerCase().includes(q);
  });
}

// Render Summary & Dashboard
function renderDashboard() {
  const filtered = getFilteredTasks();
  const todayTasks = filtered.filter((t) => t.deadline === TODAY_ISO);
  const upcomingTasks = filtered.filter((t) => t.deadline > TODAY_ISO);
  const overdueTasks = filtered.filter((t) => t.deadline < TODAY_ISO && !t.completed);

  const totalAll = tasks.length;
  const completedAll = tasks.filter((t) => t.completed).length;
  const todayCountAll = tasks.filter((t) => t.deadline === TODAY_ISO).length;

  document.getElementById("statToday").textContent = todayCountAll;
  document.getElementById("statTotal").textContent = totalAll;
  document.getElementById("statCompleted").textContent = completedAll;
  document.getElementById("statTotalSub").textContent = totalAll;
  document.getElementById("navTaskBadge").textContent = totalAll - completedAll;

  const todayContainer = document.getElementById("todayTaskList");
  const todayListCombined = [...overdueTasks, ...todayTasks];
  if (todayListCombined.length === 0) {
    todayContainer.innerHTML = `<div class="empty-state">Tidak ada tugas untuk hari ini. 🎉</div>`;
  } else {
    todayContainer.innerHTML = todayListCombined.map((t) => renderTaskRowHTML(t)).join("");
  }

  const upcomingContainer = document.getElementById("upcomingTaskList");
  document.getElementById("upcomingCountLabel").textContent = `${upcomingTasks.length} tugas`;
  if (upcomingTasks.length === 0) {
    upcomingContainer.innerHTML = `<div class="empty-state">Belum ada tugas yang akan datang.</div>`;
  } else {
    upcomingContainer.innerHTML = upcomingTasks.map((t) => renderTaskRowHTML(t)).join("");
  }
}

function renderTaskRowHTML(t) {
  const isOverdue = !t.completed && t.deadline < TODAY_ISO;
  return `
    <div class="task-row ${t.completed ? "completed" : ""}">
      <input type="checkbox" class="task-checkbox" ${t.completed ? "checked" : ""} onchange="toggleTaskCompleted(${t.id})" aria-label="Tandai selesai" />
      <div class="task-info">
        <div class="task-title-line">
          <span>${escapeHtml(t.title)}</span>
          <span class="course-chip">${escapeHtml(t.course)}</span>
        </div>
        <div class="task-meta-line">
          <span class="priority-badge priority-${t.priority}">Prioritas ${priorityLabel(t.priority)}</span>
          ${isOverdue ? `<span style="color:#dc2626;font-weight:700;">Terlambat</span>` : ""}
        </div>
      </div>
      <div class="task-deadline-text ${isOverdue ? "overdue" : ""}">
        ${formatDeadlineDisplay(t.deadline, t.time)}
      </div>
    </div>
  `;
}

// Render Full Tasks Table
function renderTasksTable() {
  const courseSel = document.getElementById("filterCourse");
  const prevCourse = courseSel.value;
  const uniqueCourses = [...new Set(tasks.map((t) => t.course))].sort();
  courseSel.innerHTML = `<option value="all">Semua Mata Kuliah</option>` +
    uniqueCourses.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  if (uniqueCourses.includes(prevCourse)) courseSel.value = prevCourse;

  // Update datalist suggestions
  document.getElementById("courseSuggestions").innerHTML =
    uniqueCourses.map((c) => `<option value="${escapeHtml(c)}"></option>`).join("");

  const pFilter = document.getElementById("filterPriority").value;
  const sFilter = document.getElementById("filterStatus").value;
  const cFilter = courseSel.value;

  const list = getFilteredTasks().filter((t) => {
    if (cFilter !== "all" && t.course !== cFilter) return false;
    if (pFilter !== "all" && String(t.priority) !== pFilter) return false;
    if (sFilter === "completed" && !t.completed) return false;
    if (sFilter === "pending" && t.completed) return false;
    return true;
  });

  const tbody = document.getElementById("allTasksTableBody");
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-state">Tidak ada tugas yang cocok dengan filter atau pencarian.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((t) => `
    <tr>
      <td><input type="checkbox" class="task-checkbox" ${t.completed ? "checked" : ""} onchange="toggleTaskCompleted(${t.id})" /></td>
      <td>#${t.id}</td>
      <td style="font-weight:600;${t.completed ? "text-decoration:line-through;color:var(--muted);" : ""}">${escapeHtml(t.title)}</td>
      <td><span class="course-chip">${escapeHtml(t.course)}</span></td>
      <td>${t.deadline}${t.time ? " " + t.time : ""}</td>
      <td><span class="priority-badge priority-${t.priority}">${priorityLabel(t.priority)}</span></td>
      <td><span class="status-badge ${t.completed ? "status-done" : "status-pending"}">${t.completed ? "Selesai" : "Belum"}</span></td>
      <td>
        <button class="icon-btn" title="Edit" onclick="openEditTaskModal(${t.id})">✏️</button>
        <button class="icon-btn" title="Hapus" onclick="deleteTask(${t.id})">🗑️</button>
      </td>
    </tr>
  `).join("");
}

// Render Mini Calendar & Weekly Chart
function renderMiniCalendar() {
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  document.getElementById("miniCalMonthLabel").textContent = `${MONTHS_ID[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();

  const taskDates = new Set(tasks.map((t) => t.deadline));
  let html = DAYS_ID.map((d) => `<div class="cal-dow">${d}</div>`).join("");

  for (let i = firstDay - 1; i >= 0; i--) {
    html += `<div class="cal-day other-month">${prevDays - i}</div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const cls = [
      "cal-day",
      iso === TODAY_ISO ? "today" : "",
      iso === selectedCalDate ? "selected" : "",
      taskDates.has(iso) ? "has-task" : ""
    ].filter(Boolean).join(" ");
    html += `<div class="${cls}" onclick="selectCalDate('${iso}')">${d}</div>`;
  }
  document.getElementById("miniCalGrid").innerHTML = html;

  const agendaTasks = tasks.filter((t) => t.deadline === selectedCalDate);
  document.getElementById("miniCalAgendaTitle").textContent =
    selectedCalDate === TODAY_ISO ? "Tugas Hari Ini" : `Tugas ${selectedCalDate}`;
  const agendaEl = document.getElementById("miniCalAgendaList");
  if (agendaTasks.length === 0) {
    agendaEl.innerHTML = `<div style="font-size:0.78rem;color:var(--muted);">Tidak ada tugas pada tanggal ini.</div>`;
  } else {
    agendaEl.innerHTML = agendaTasks.map((t) => `
      <div class="agenda-item">
        <span class="agenda-time">${t.time || "23:59"}</span>
        <span>${escapeHtml(t.title)}</span>
      </div>
    `).join("");
  }
}

function selectCalDate(iso) {
  selectedCalDate = iso;
  renderMiniCalendar();
}

function renderWeeklyChart() {
  const counts = [0, 0, 0, 0, 0, 0, 0]; // Sen..Min
  tasks.forEach((t) => {
    const d = new Date(t.deadline + "T00:00:00");
    if (!isNaN(d)) {
      const idx = (d.getDay() + 6) % 7; // Monday = 0
      counts[idx] += 1;
    }
  });
  const max = Math.max(1, ...counts);
  const labels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  document.getElementById("weeklyBarChart").innerHTML = counts.map((c, i) => {
    const pct = Math.max(10, Math.round((c / max) * 100));
    return `
      <div class="bar-col">
        <span class="bar-count">${c}</span>
        <div class="bar-fill" style="height:${c === 0 ? 6 : pct}%"></div>
        <span class="bar-label">${labels[i]}</span>
      </div>
    `;
  }).join("");
}

// Render Schedule Grid
function renderSchedule() {
  const grid = document.getElementById("scheduleGrid");
  grid.innerHTML = SCHEDULE_DAYS.map((day) => {
    const items = schedules
      .filter((s) => s.day.toLowerCase() === day.toLowerCase())
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    const cards = items.length
      ? items.map((s, idx) => `
          <div class="schedule-card color-${(idx % 4) + 1}">
            <button class="schedule-delete" title="Hapus jadwal" onclick="deleteSchedule(${s.id})">&times;</button>
            <div class="schedule-card-title">${escapeHtml(s.course)}</div>
            <div class="schedule-card-meta">🕒 ${escapeHtml(s.startTime)} – ${escapeHtml(s.endTime)}</div>
            <div class="schedule-card-meta">📍 ${escapeHtml(s.room)}</div>
          </div>
        `).join("")
      : `<div style="font-size:0.8rem;color:var(--muted);">Tidak ada kelas</div>`;
    return `<div class="day-column"><h3>${day}</h3>${cards}</div>`;
  }).join("");
}

// Render Full Calendar
function renderFullCalendar() {
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  document.getElementById("fullCalTitle").textContent = `${MONTHS_ID[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();

  let html = DAYS_ID.map((d) => `<div class="cal-dow" style="text-align:center;">${d}</div>`).join("");
  for (let i = firstDay - 1; i >= 0; i--) {
    html += `<div class="full-cal-cell other-month"><div class="full-cal-date">${prevDays - i}</div></div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const dayTasks = tasks.filter((t) => t.deadline === iso);
    const pills = dayTasks.map((t) => `
      <div class="full-cal-pill priority-${t.priority}" title="${escapeHtml(t.title)} (${escapeHtml(t.course)})">
        ${t.completed ? "✓ " : ""}${escapeHtml(t.title)}
      </div>
    `).join("");
    html += `
      <div class="full-cal-cell ${iso === TODAY_ISO ? "today" : ""}">
        <div class="full-cal-date">${d}</div>
        ${pills}
      </div>
    `;
  }
  document.getElementById("fullCalGrid").innerHTML = html;
}

// Format & Preview File .txt (ID|Title|Course|Deadline|Priority|Completed)
function serializeTasksTxt() {
  return tasks
    .map((t) => `${t.id}|${t.title}|${t.course}|${t.deadline}|${t.priority}|${t.completed}`)
    .join("\n");
}

function serializeSchedulesTxt() {
  return schedules
    .map((s) => `${s.id}|${s.course}|${s.day}|${s.startTime}|${s.endTime}|${s.room}`)
    .join("\n");
}

function renderFilePreviews() {
  document.getElementById("tasksTxtPreview").textContent = serializeTasksTxt() || "(Belum ada data tugas)";
  document.getElementById("schedulesTxtPreview").textContent = serializeSchedulesTxt() || "(Belum ada data jadwal)";
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`File ${filename} berhasil diunduh.`);
}

// Modals
function openModal(id) {
  document.getElementById(id).hidden = false;
}

function closeModal(id) {
  document.getElementById(id).hidden = true;
}

function openAddTaskModal() {
  document.getElementById("taskModalTitle").textContent = "Tambah Tugas Kuliah";
  document.getElementById("taskEditId").value = "";
  document.getElementById("taskForm").reset();
  document.getElementById("taskDeadline").value = TODAY_ISO;
  document.getElementById("taskTime").value = "23:59";
  document.getElementById("taskPriority").value = "2";
  openModal("taskModal");
}

function openEditTaskModal(id) {
  const item = tasks.find((t) => t.id === id);
  if (!item) return;
  document.getElementById("taskModalTitle").textContent = "Edit Tugas Kuliah";
  document.getElementById("taskEditId").value = item.id;
  document.getElementById("taskTitle").value = item.title;
  document.getElementById("taskCourse").value = item.course;
  document.getElementById("taskDeadline").value = item.deadline;
  document.getElementById("taskTime").value = item.time || "23:59";
  document.getElementById("taskPriority").value = String(item.priority);
  openModal("taskModal");
}

function renderAll() {
  renderDashboard();
  renderTasksTable();
  renderMiniCalendar();
  renderWeeklyChart();
  renderSchedule();
  renderFullCalendar();
  renderFilePreviews();
}

// Navigation & Event Listeners
const VIEW_TITLES = {
  dashboard: "Dashboard",
  tasks: "Tugas Saya",
  schedule: "Jadwal Kuliah",
  calendar: "Kalender",
  files: "File Data (.txt)"
};

function switchView(view) {
  currentView = view;
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById(`view-${view}`).classList.add("active");
  document.querySelectorAll(".nav-item").forEach((n) => {
    n.classList.toggle("active", n.dataset.view === view);
  });
  document.getElementById("pageTitle").textContent = VIEW_TITLES[view] || "Dashboard";
  document.getElementById("sidebar").classList.remove("open");
}

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("mobileMenuBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

document.getElementById("openAddTaskModal").addEventListener("click", openAddTaskModal);
document.getElementById("sidebarAddTaskBtn").addEventListener("click", openAddTaskModal);
document.getElementById("openAddScheduleModal").addEventListener("click", () => {
  document.getElementById("scheduleForm").reset();
  openModal("scheduleModal");
});

document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.close));
});

document.querySelectorAll(".modal-backdrop").forEach((bg) => {
  bg.addEventListener("click", (e) => {
    if (e.target === bg) bg.hidden = true;
  });
});

// Quick Add Today
document.getElementById("quickAddTodayForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("quickAddTodayInput");
  const title = input.value.trim();
  if (!title) return;
  const nextId = tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
  tasks.push({
    id: nextId,
    title,
    course: "Umum",
    deadline: TODAY_ISO,
    time: "23:59",
    priority: 2,
    completed: 0
  });
  input.value = "";
  saveTasks();
  renderAll();
  showToast("Tugas hari ini berhasil ditambahkan.");
});

// Add / Edit Task Form
document.getElementById("taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = document.getElementById("taskEditId").value;
  const title = document.getElementById("taskTitle").value.trim();
  const course = document.getElementById("taskCourse").value.trim();
  const deadline = document.getElementById("taskDeadline").value;
  const time = document.getElementById("taskTime").value || "23:59";
  const priority = Number(document.getElementById("taskPriority").value);

  if (editId) {
    const item = tasks.find((t) => t.id === Number(editId));
    if (item) {
      item.title = title;
      item.course = course;
      item.deadline = deadline;
      item.time = time;
      item.priority = priority;
    }
    showToast("Tugas berhasil diperbarui.");
  } else {
    const nextId = tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
    tasks.push({ id: nextId, title, course, deadline, time, priority, completed: 0 });
    showToast(`Tugas baru ditambahkan (ID: #${nextId}).`);
  }

  saveTasks();
  closeModal("taskModal");
  renderAll();
});

// Add Schedule Form
document.getElementById("scheduleForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const nextId = schedules.length ? Math.max(...schedules.map((s) => s.id)) + 1 : 1;
  schedules.push({
    id: nextId,
    course: document.getElementById("schedCourse").value.trim(),
    day: document.getElementById("schedDay").value,
    startTime: document.getElementById("schedStart").value,
    endTime: document.getElementById("schedEnd").value,
    room: document.getElementById("schedRoom").value.trim()
  });
  saveSchedules();
  closeModal("scheduleModal");
  renderAll();
  showToast("Jadwal kuliah berhasil disimpan.");
});

// Search
const searchInput = document.getElementById("globalSearch");
const clearSearchBtn = document.getElementById("clearSearchBtn");
searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value;
  clearSearchBtn.hidden = !searchQuery;
  renderDashboard();
  renderTasksTable();
});
clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  searchQuery = "";
  clearSearchBtn.hidden = true;
  renderDashboard();
  renderTasksTable();
});

// Filters & Sorting
document.getElementById("filterCourse").addEventListener("change", renderTasksTable);
document.getElementById("filterPriority").addEventListener("change", renderTasksTable);
document.getElementById("filterStatus").addEventListener("change", renderTasksTable);
document.getElementById("sortDeadlineBtn").addEventListener("click", sortTasksByDeadlineBubbleSort);
document.getElementById("sortDashBtn").addEventListener("click", sortTasksByDeadlineBubbleSort);
document.getElementById("sortPriorityBtn").addEventListener("click", sortTasksByPriority);

// Calendar Navigation
document.getElementById("miniCalPrev").addEventListener("click", () => {
  calDate.setMonth(calDate.getMonth() - 1);
  renderMiniCalendar();
  renderFullCalendar();
});
document.getElementById("miniCalNext").addEventListener("click", () => {
  calDate.setMonth(calDate.getMonth() + 1);
  renderMiniCalendar();
  renderFullCalendar();
});
document.getElementById("fullCalPrev").addEventListener("click", () => {
  calDate.setMonth(calDate.getMonth() - 1);
  renderMiniCalendar();
  renderFullCalendar();
});
document.getElementById("fullCalNext").addEventListener("click", () => {
  calDate.setMonth(calDate.getMonth() + 1);
  renderMiniCalendar();
  renderFullCalendar();
});
document.getElementById("fullCalToday").addEventListener("click", () => {
  calDate = new Date(today.getFullYear(), today.getMonth(), 1);
  selectedCalDate = TODAY_ISO;
  renderMiniCalendar();
  renderFullCalendar();
});

// Export & Import .txt
document.getElementById("exportTasksTxtBtn").addEventListener("click", () => {
  downloadTextFile("tasks.txt", serializeTasksTxt());
});
document.getElementById("exportSchedulesTxtBtn").addEventListener("click", () => {
  downloadTextFile("schedules.txt", serializeSchedulesTxt());
});

document.getElementById("importTasksTxtInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const lines = String(reader.result).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const parsed = [];
    for (const line of lines) {
      const parts = line.split("|");
      if (parts.length >= 6) {
        parsed.push({
          id: Number(parts[0]) || parsed.length + 1,
          title: parts[1],
          course: parts[2],
          deadline: parts[3],
          time: "23:59",
          priority: Math.min(3, Math.max(1, Number(parts[4]) || 2)),
          completed: Number(parts[5]) ? 1 : 0
        });
      }
    }
    if (parsed.length > 0) {
      tasks = parsed;
      saveTasks();
      renderAll();
      showToast(`Berhasil mengimpor ${parsed.length} tugas dari ${file.name}.`);
    } else {
      showToast("Format file tasks.txt tidak valid.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

document.getElementById("importSchedulesTxtInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const lines = String(reader.result).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const parsed = [];
    for (const line of lines) {
      const parts = line.split("|");
      if (parts.length >= 6) {
        parsed.push({
          id: Number(parts[0]) || parsed.length + 1,
          course: parts[1],
          day: parts[2],
          startTime: parts[3],
          endTime: parts[4],
          room: parts[5]
        });
      }
    }
    if (parsed.length > 0) {
      schedules = parsed;
      saveSchedules();
      renderAll();
      showToast(`Berhasil mengimpor ${parsed.length} jadwal dari ${file.name}.`);
    } else {
      showToast("Format file schedules.txt tidak valid.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

// Initial Render
renderAll();
