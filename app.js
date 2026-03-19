// ── Storage helpers ──────────────────────────────────────────────
const STORAGE_KEY = 'habit-tracker-data';

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { habits: [] };
  } catch {
    return { habits: [] };
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ── Date helpers ─────────────────────────────────────────────────
function todayStr() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

function formatDate(str) {
  return new Date(str + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

// Auto-reset completion status when a new day starts
function maybeResetDay(data) {
  const today = todayStr();
  if (data.lastReset !== today) {
    data.habits.forEach(h => h.done = false);
    data.lastReset = today;
    saveData(data);
  }
}

// ── Render ───────────────────────────────────────────────────────
function render() {
  const data = loadData();
  maybeResetDay(data);

  // Date header
  document.getElementById('today-date').textContent = formatDate(todayStr());

  const list = document.getElementById('habit-list');
  list.innerHTML = '';

  if (data.habits.length === 0) {
    list.innerHTML = '<p class="empty-state">No habits yet — add one above!</p>';
  } else {
    data.habits.forEach((habit, i) => {
      const li = document.createElement('li');
      li.className = 'habit-item' + (habit.done ? ' done' : '');

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = 'habit-' + i;
      cb.checked = habit.done;
      cb.addEventListener('change', () => toggleHabit(i));

      const lbl = document.createElement('label');
      lbl.htmlFor = 'habit-' + i;
      lbl.textContent = habit.name;

      const del = document.createElement('button');
      del.className = 'delete-btn';
      del.title = 'Delete habit';
      del.textContent = '×';
      del.addEventListener('click', () => deleteHabit(i));

      li.append(cb, lbl, del);
      list.appendChild(li);
    });
  }

  // Progress bar
  const total = data.habits.length;
  const done = data.habits.filter(h => h.done).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  document.getElementById('progress-bar').style.width = pct + '%';
  document.getElementById('progress-label').textContent = `${done} / ${total} completed`;
}

// ── Actions ──────────────────────────────────────────────────────
function addHabit() {
  const input = document.getElementById('habit-input');
  const name = input.value.trim();
  if (!name) return;

  const data = loadData();
  data.habits.push({ name, done: false });
  saveData(data);
  input.value = '';
  render();
}

function toggleHabit(index) {
  const data = loadData();
  data.habits[index].done = !data.habits[index].done;
  saveData(data);
  render();
}

function deleteHabit(index) {
  const data = loadData();
  data.habits.splice(index, 1);
  saveData(data);
  render();
}

function resetDay() {
  const data = loadData();
  data.habits.forEach(h => h.done = false);
  data.lastReset = todayStr();
  saveData(data);
  render();
}

function clearAll() {
  if (!confirm('Delete all habits? This cannot be undone.')) return;
  saveData({ habits: [], lastReset: todayStr() });
  render();
}

// Allow Enter key to add habit
document.getElementById('habit-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addHabit();
});

// ── Init ─────────────────────────────────────────────────────────
render();
