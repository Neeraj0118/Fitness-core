const goalInput = document.getElementById("water-goal");
const intakeInput = document.getElementById("water-intake");
const saveGoalBtn = document.getElementById("save-goal");
const addIntakeBtn = document.getElementById("add-intake");
const totalConsumedEl = document.getElementById("total-consumed");
const remainingEl = document.getElementById("remaining");
const completionTimeEl = document.getElementById("completion-time");
const progressEl = document.getElementById("water-progress");
const progressNote = document.getElementById("progress-note");
const resetBtn = document.getElementById("reset-water");
const dateInput = document.getElementById("water-date");

const STORAGE_KEY = "fitcore_water_" + (localStorage.getItem('fitcore_current_user') || 'guest');

let waterHistory = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
if (waterHistory.goal !== undefined) {
  waterHistory = {}; // Wipe old single-state format
}

const getTodayString = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const localToday = new Date(today.getTime() - (offset*60*1000));
  return localToday.toISOString().split('T')[0];
};

let selectedDateStr = getTodayString();

let state = {
  goal: 0,
  total: 0,
  completedAt: null,
};

const saveState = () => {
  waterHistory[selectedDateStr] = state;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(waterHistory));
};

const loadState = () => {
  if (waterHistory[selectedDateStr]) {
    state = { ...waterHistory[selectedDateStr] };
  } else {
    state = { goal: 0, total: 0, completedAt: null };
  }
};

if (dateInput) {
  dateInput.value = selectedDateStr;
  dateInput.max = selectedDateStr;
  dateInput.addEventListener('change', (e) => {
    selectedDateStr = e.target.value;
    loadState();
    updateUI();
  });
}

const formatTime = (isoString) => {
  if (!isoString) return "Not reached";
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const updateUI = () => {
  goalInput.value = state.goal || "";
  totalConsumedEl.textContent = `${state.total} ml`;
  const remaining = Math.max(state.goal - state.total, 0);
  remainingEl.textContent = `${remaining} ml`;
  completionTimeEl.textContent = formatTime(state.completedAt);

  const progress =
    state.goal > 0 ? Math.min((state.total / state.goal) * 100, 100) : 0;
  progressEl.style.width = `${progress}%`;

  if (!state.goal) {
    progressNote.textContent = "Set a goal to start tracking.";
  } else if (progress >= 100) {
    progressNote.textContent = "Goal achieved. Great hydration!";
  } else {
    progressNote.textContent = `${progress.toFixed(1)}% of goal reached.`;
  }
};

saveGoalBtn.addEventListener("click", () => {
  const goal = Number(goalInput.value);
  if (!goal || goal <= 0) return;
  state.goal = goal;
  if (state.total >= state.goal && !state.completedAt) {
    state.completedAt = new Date().toISOString();
  }
  saveState();
  updateUI();
});

addIntakeBtn.addEventListener("click", () => {
  const intake = Number(intakeInput.value);
  if (!intake || intake <= 0) return;
  state.total += intake;
  if (state.goal && state.total >= state.goal && !state.completedAt) {
    state.completedAt = new Date().toISOString();
  }
  intakeInput.value = "";
  saveState();
  updateUI();
});

resetBtn.addEventListener("click", () => {
  state.goal = 0;
  state.total = 0;
  state.completedAt = null;
  saveState();
  updateUI();
});

loadState();
updateUI();
