const goalSelect = document.getElementById("goal-select");
const generateBtn = document.getElementById("generate-plan");
const planGrid = document.getElementById("plan-grid");
const planTitle = document.getElementById("plan-title");
const planNote = document.getElementById("plan-note");

const WORKOUT_STORAGE = "fitcore_workout_plan_" + (localStorage.getItem('fitcore_current_user') || 'guest');

const dayNames = [
  "Day 1",
  "Day 2",
  "Day 3",
  "Day 4",
  "Day 5",
  "Day 6",
  "Day 7",
];

const basePlans = {
  "lose-weight": [
    {
      name: "HIIT + Cardio",
      exercises: ["Burpees", "Mountain climbers", "Jog intervals"],
      setsReps: "4 rounds • 30 sec on / 20 sec off",
      rest: "60 sec between rounds",
      duration: "35-40 min",
    },
    {
      name: "Full Body Circuit",
      exercises: ["Squats", "Push-ups", "Kettlebell swings"],
      setsReps: "3 circuits • 12 reps each",
      rest: "45 sec between exercises",
      duration: "30-35 min",
    },
    {
      name: "Rest or Light Yoga",
      exercises: ["Gentle yoga flow", "Breathing drills"],
      setsReps: "Easy pace",
      rest: "As needed",
      duration: "20-30 min",
    },
    {
      name: "Lower Body + Cardio",
      exercises: ["Lunges", "Step-ups", "Cycling"],
      setsReps: "3 sets • 12 reps",
      rest: "60 sec between sets",
      duration: "35-40 min",
    },
    {
      name: "Core + HIIT",
      exercises: ["Plank", "Russian twists", "High knees"],
      setsReps: "3 rounds • 40 sec each",
      rest: "30 sec between moves",
      duration: "25-30 min",
    },
    {
      name: "Cardio Endurance",
      exercises: ["Jogging", "Rowing", "Jump rope"],
      setsReps: "Steady pace",
      rest: "Active recovery",
      duration: "40-45 min",
    },
    {
      name: "Rest",
      exercises: ["Stretching", "Hydration focus"],
      setsReps: "Light movement",
      rest: "Full recovery",
      duration: "15-20 min",
    },
  ],
  "build-strength": [
    {
      name: "Chest & Triceps",
      exercises: ["Bench press", "Push-ups", "Tricep dips"],
      setsReps: "4 sets • 8-10 reps",
      rest: "90 sec between sets",
      duration: "45-55 min",
    },
    {
      name: "Back & Biceps",
      exercises: ["Rows", "Pull-ups", "Bicep curls"],
      setsReps: "4 sets • 8-10 reps",
      rest: "90 sec between sets",
      duration: "45-55 min",
    },
    {
      name: "Legs",
      exercises: ["Squats", "Deadlifts", "Leg press"],
      setsReps: "4 sets • 8 reps",
      rest: "120 sec between sets",
      duration: "50-60 min",
    },
    {
      name: "Rest",
      exercises: ["Mobility", "Light walk"],
      setsReps: "Recovery focus",
      rest: "As needed",
      duration: "20-30 min",
    },
    {
      name: "Shoulders",
      exercises: ["Overhead press", "Lateral raises", "Face pulls"],
      setsReps: "4 sets • 10 reps",
      rest: "90 sec between sets",
      duration: "40-50 min",
    },
    {
      name: "Core",
      exercises: ["Planks", "Hanging leg raises", "Cable crunches"],
      setsReps: "3 sets • 12-15 reps",
      rest: "60 sec between sets",
      duration: "25-30 min",
    },
    {
      name: "Rest",
      exercises: ["Stretching", "Foam rolling"],
      setsReps: "Recovery focus",
      rest: "Full recovery",
      duration: "20-30 min",
    },
  ],
  "cardio-health": [
    {
      name: "Running Intervals",
      exercises: ["Warm-up jog", "Sprint intervals", "Cool down"],
      setsReps: "8 intervals • 1 min fast / 2 min easy",
      rest: "Walk between intervals",
      duration: "30-35 min",
    },
    {
      name: "Cycling",
      exercises: ["Steady ride", "Hill climbs"],
      setsReps: "Moderate pace",
      rest: "Easy cadence",
      duration: "40-50 min",
    },
    {
      name: "Jump Rope",
      exercises: ["Jump rope rounds", "Bodyweight squats"],
      setsReps: "6 rounds • 2 min each",
      rest: "45 sec between rounds",
      duration: "25-30 min",
    },
    {
      name: "Rowing",
      exercises: ["Rowing intervals", "Core finisher"],
      setsReps: "5 rounds • 500m each",
      rest: "60 sec between rounds",
      duration: "30-35 min",
    },
    {
      name: "Aerobic Circuit",
      exercises: ["Step-ups", "Shadow boxing", "High knees"],
      setsReps: "4 rounds • 45 sec each",
      rest: "30 sec between moves",
      duration: "30-35 min",
    },
    {
      name: "Active Recovery",
      exercises: ["Light swim", "Stretching"],
      setsReps: "Easy pace",
      rest: "As needed",
      duration: "20-25 min",
    },
    {
      name: "Rest",
      exercises: ["Breathing work", "Mobility"],
      setsReps: "Light movement",
      rest: "Full recovery",
      duration: "15-20 min",
    },
  ],
  flexibility: [
    {
      name: "Dynamic Stretching",
      exercises: ["Leg swings", "Arm circles", "Hip openers"],
      setsReps: "2 rounds • 30 sec each",
      rest: "Short pauses",
      duration: "20-25 min",
    },
    {
      name: "Yoga Flow",
      exercises: ["Sun salutations", "Warrior series"],
      setsReps: "Slow flow",
      rest: "Breathing focus",
      duration: "30-40 min",
    },
    {
      name: "Mobility Drills",
      exercises: ["Thoracic rotations", "Ankle mobility"],
      setsReps: "3 rounds • 10 reps",
      rest: "30 sec between drills",
      duration: "20-25 min",
    },
    {
      name: "Core Stability",
      exercises: ["Dead bug", "Bird dog", "Side plank"],
      setsReps: "3 sets • 10 reps",
      rest: "45 sec between sets",
      duration: "20-25 min",
    },
    {
      name: "Full Body Stretch",
      exercises: ["Hamstring stretch", "Quad stretch", "Shoulder stretch"],
      setsReps: "Hold 30-40 sec",
      rest: "Short pauses",
      duration: "20-25 min",
    },
    {
      name: "Mindful Flow",
      exercises: ["Breathing", "Gentle poses"],
      setsReps: "Slow pace",
      rest: "As needed",
      duration: "20-30 min",
    },
    {
      name: "Rest",
      exercises: ["Light walk", "Hydration"],
      setsReps: "Recovery focus",
      rest: "Full recovery",
      duration: "15-20 min",
    },
  ],
};

const supplementalPlans = {
  "core-strength": [
    "Core activation + Pilates",
    "HIIT core blast",
    "Rest or mobility",
    "Weighted core work",
    "Yoga + stability",
    "Core endurance circuit",
    "Rest",
  ],
  "gain-weight": [
    "Upper body hypertrophy",
    "Lower body strength",
    "Rest + mobility",
    "Push day",
    "Pull day",
    "Legs + core",
    "Rest",
  ],
  "muscle-toning": [
    "Full body sculpt",
    "Lower body tone",
    "Active recovery",
    "Upper body tone",
    "Core + glutes",
    "Cardio + circuit",
    "Rest",
  ],
  endurance: [
    "Long run",
    "Tempo intervals",
    "Cross training",
    "Hill repeats",
    "Steady cardio",
    "Active recovery",
    "Rest",
  ],
  "full-body": [
    "Full body strength",
    "Cardio + core",
    "Mobility",
    "Strength + conditioning",
    "Full body circuit",
    "Cardio endurance",
    "Rest",
  ],
};

const createFallbackPlan = (goalKey) => {
  const titles = supplementalPlans[goalKey] || supplementalPlans["full-body"];
  return titles.map((title) => ({
    name: title,
    exercises: ["Warm-up", "Main session", "Cool down"],
    setsReps: "3 sets • 10-12 reps",
    rest: "60 sec between sets",
    duration: "30-40 min",
  }));
};

const buildPlan = (goalKey) => {
  if (basePlans[goalKey]) {
    return basePlans[goalKey];
  }
  const fallback = createFallbackPlan(goalKey);
  return fallback;
};

const getTodayString = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const localToday = new Date(today.getTime() - (offset*60*1000));
  return localToday.toISOString().split('T')[0];
};

let workoutState = {
  goal: "",
  startDate: null,
  completedDays: Array(7).fill(false)
};

const loadState = () => {
  const saved = localStorage.getItem(WORKOUT_STORAGE);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      workoutState.goal = parsed.goal || "";
      workoutState.startDate = parsed.startDate || null;
      workoutState.completedDays = parsed.completedDays || Array(7).fill(false);
    } catch (e) {}
  }
};

const saveState = () => {
  localStorage.setItem(WORKOUT_STORAGE, JSON.stringify(workoutState));
};

const renderPlan = (plan, completedDays) => {
  planGrid.innerHTML = "";
  plan.forEach((day, index) => {
    const card = document.createElement("article");
    card.className = "plan-card";
    card.style.animationDelay = `${index * 0.05}s`;

    card.innerHTML = `
      <h4>${dayNames[index]} • ${day.name}</h4>
      <ul>
        ${day.exercises.map((item) => `<li>${item}</li>`).join("")}
      </ul>
      <div class="plan-meta">
        <span>Sets & Reps: ${day.setsReps}</span>
        <span>Rest: ${day.rest}</span>
        <span>Estimated Duration: ${day.duration}</span>
      </div>
    `;

    const checkLabel = document.createElement("label");
    checkLabel.className = "plan-check";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = completedDays[index] || false;
    checkbox.addEventListener("change", () => {
      workoutState.completedDays[index] = checkbox.checked;
      saveState();
    });
    checkLabel.appendChild(checkbox);
    checkLabel.appendChild(document.createTextNode("Mark completed"));
    card.appendChild(checkLabel);

    planGrid.appendChild(card);
  });
};

const generatePlan = () => {
  const goalKey = goalSelect.value;
  const plan = buildPlan(goalKey);
  
  workoutState.goal = goalKey;
  workoutState.startDate = getTodayString();
  workoutState.completedDays = Array(7).fill(false);
  
  planTitle.textContent = "Your 7-Day Workout Split";
  planNote.textContent = `Goal: ${
    goalSelect.options[goalSelect.selectedIndex].text
  }`;
  renderPlan(plan, workoutState.completedDays);
  saveState();
};

generateBtn.addEventListener("click", generatePlan);

loadState();
if (workoutState.goal) {
  goalSelect.value = workoutState.goal;
  const plan = buildPlan(workoutState.goal);
  planTitle.textContent = "Your 7-Day Workout Split";
  planNote.textContent = `Goal: ${
    goalSelect.options[goalSelect.selectedIndex].text
  }`;
  renderPlan(plan, workoutState.completedDays);
}
