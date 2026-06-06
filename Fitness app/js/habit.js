const habitNameInput = document.getElementById("habit-name");
const startHabitBtn = document.getElementById("start-habit");
const habitsContainer = document.getElementById("habits-container");

const HABIT_STORAGE = "fitcore_habit_" + (localStorage.getItem('fitcore_current_user') || 'guest');

let habits = [];

const saveHabits = () => {
  localStorage.setItem(HABIT_STORAGE, JSON.stringify(habits));
};

const loadHabits = () => {
  const saved = localStorage.getItem(HABIT_STORAGE);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        habits = parsed;
      } else {
        // If old single object, convert to array
        habits = [];
        if (parsed.name) habits.push(parsed);
      }
    } catch (e) {
      habits = [];
    }
  }
};

const toggleDay = (habitIndex, dayIndex) => {
  if (!habits[habitIndex].startDate) return;
  habits[habitIndex].days[dayIndex] = !habits[habitIndex].days[dayIndex];
  saveHabits();
  renderAllHabits();
};

const deleteHabit = (habitIndex) => {
  if (confirm("Are you sure you want to delete this habit?")) {
    habits.splice(habitIndex, 1);
    saveHabits();
    renderAllHabits();
  }
};

const renderAllHabits = () => {
  habitsContainer.innerHTML = "";
  
  if (habits.length === 0) {
    habitsContainer.innerHTML = "<p style='color: rgba(255,255,255,0.5); text-align: center;'>No habits active. Start one above!</p>";
    return;
  }

  habits.forEach((habit, hIndex) => {
    const wrapper = document.createElement("div");
    wrapper.style.background = "rgba(255, 255, 255, 0.03)";
    wrapper.style.padding = "20px";
    wrapper.style.borderRadius = "16px";
    wrapper.style.border = "1px solid rgba(255, 255, 255, 0.1)";

    const completedCount = habit.days.filter(Boolean).length;
    const progress = Math.round((completedCount / 21) * 100);

    wrapper.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h3 style="margin: 0; color: var(--teal);">${habit.name}</h3>
        <button class="btn ghost" style="padding: 6px 12px; color: #ff4d4d;" onclick="deleteHabit(${hIndex})">Delete</button>
      </div>
      <div class="stats" style="margin-bottom: 24px;">
        <div class="stat-card">
          <p>Progress</p>
          <strong>${progress}%</strong>
        </div>
        <div class="stat-card">
          <p>Status</p>
          <strong>${completedCount === 21 ? 'Completed!' : 'Keep going'}</strong>
        </div>
      </div>
    `;

    const grid = document.createElement("div");
    grid.className = "habit-grid";
    
    habit.days.forEach((completed, dIndex) => {
      const day = document.createElement("div");
      day.className = "habit-day";
      if (completed) day.classList.add("completed");
      day.textContent = `Day ${dIndex + 1}`;
      day.addEventListener("click", () => toggleDay(hIndex, dIndex));
      grid.appendChild(day);
    });

    wrapper.appendChild(grid);
    habitsContainer.appendChild(wrapper);
  });
};

startHabitBtn.addEventListener("click", () => {
  const name = habitNameInput.value.trim();
  if (!name) return;
  
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const localToday = new Date(today.getTime() - (offset*60*1000));
  const startDate = localToday.toISOString().split('T')[0];

  habits.unshift({
    name: name,
    startDate: startDate,
    days: Array.from({ length: 21 }, () => false)
  });

  habitNameInput.value = "";
  saveHabits();
  renderAllHabits();
});

// expose deleteHabit to window so onclick works
window.deleteHabit = deleteHabit;

loadHabits();
renderAllHabits();
