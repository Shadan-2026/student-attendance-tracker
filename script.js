const STORAGE_KEY = 'student_attendance_v1';

const defaultSubjects = [
  { id: 1, name: 'Data Structures & Algorithms', attended: 18, total: 20 },
  { id: 2, name: 'Operating Systems', attended: 14, total: 18 },
  { id: 3, name: 'Computer Networks', attended: 10, total: 15 },
];

function safeLoad() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...defaultSubjects];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...defaultSubjects];
  } catch {
    return [...defaultSubjects];
  }
}

function safeSave(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

let subjects = safeLoad();

const form = document.getElementById('subject-form');
const listEl = document.getElementById('subjects-list');
const overallEl = document.getElementById('overall-percent');
const countEl = document.getElementById('subject-count');

function calcPercentage(attended, total) {
  if (total === 0) return 0;
  return Math.round((attended / total) * 100);
}

function render() {
  listEl.innerHTML = '';

  let sumAttended = 0;
  let sumTotal = 0;

  if (subjects.length === 0) {
    const empty = document.createElement('p');
    empty.style.color = '#64748b';
    empty.textContent = 'No subjects added yet. Use the form above to add one.';
    listEl.appendChild(empty);
  }

  subjects.forEach((subject) => {
    sumAttended += subject.attended;
    sumTotal += subject.total;
    const pct = calcPercentage(subject.attended, subject.total);
    const isSafe = pct >= 75;

    const card = document.createElement('div');
    card.className = 'subject-card';

    const info = document.createElement('div');
    info.className = 'subject-info';

    const h2 = document.createElement('h2');
    h2.textContent = subject.name + ' ';
    const badge = document.createElement('span');
    badge.className = `badge ${isSafe ? 'safe' : 'low'}`;
    badge.textContent = `${pct}%`;
    h2.appendChild(badge);

    const meta = document.createElement('p');
    meta.className = 'subject-meta';
    meta.textContent = `Attended: ${subject.attended} / ${subject.total} classes ${isSafe ? '(On Track)' : '(Below 75%)'}`;

    info.append(h2, meta);

    const actions = document.createElement('div');
    actions.className = 'actions';

    const presentBtn = document.createElement('button');
    presentBtn.type = 'button';
    presentBtn.className = 'btn btn-present';
    presentBtn.textContent = '+ Present';
    presentBtn.addEventListener('click', () => markClass(subject.id, true));

    const absentBtn = document.createElement('button');
    absentBtn.type = 'button';
    absentBtn.className = 'btn btn-absent';
    absentBtn.textContent = '+ Absent';
    absentBtn.addEventListener('click', () => markClass(subject.id, false));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-delete';
    delBtn.textContent = 'Remove';
    delBtn.addEventListener('click', () => deleteSubject(subject.id));

    actions.append(presentBtn, absentBtn, delBtn);
    card.append(info, actions);
    listEl.appendChild(card);
  });

  overallEl.textContent = `${calcPercentage(sumAttended, sumTotal)}%`;
  countEl.textContent = String(subjects.length);
}

function markClass(id, isPresent) {
  subjects = subjects.map((s) => {
    if (s.id !== id) return s;
    return {
      ...s,
      attended: isPresent ? s.attended + 1 : s.attended,
      total: s.total + 1,
    };
  });
  safeSave(subjects);
  render();
}

function deleteSubject(id) {
  subjects = subjects.filter((s) => s.id !== id);
  safeSave(subjects);
  render();
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('subject-name').value.trim();
  const attended = Math.max(0, parseInt(document.getElementById('initial-attended').value, 10) || 0);
  const total = Math.max(attended, parseInt(document.getElementById('initial-total').value, 10) || 0);

  if (!name) return;

  subjects.push({ id: Date.now(), name, attended, total });
  safeSave(subjects);
  render();
  form.reset();
});

render();
