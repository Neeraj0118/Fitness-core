const periodStartInput = document.getElementById("period-start");
const cycleLengthInput = document.getElementById("cycle-length");
const generateBtn = document.getElementById("generate-period");
const resetBtn = document.getElementById("reset-period");
const nextPeriodEl = document.getElementById("next-period");
const ovulationEl = document.getElementById("ovulation-window");
const calendarTitle = document.getElementById("calendar-title");
const calendarGrid = document.getElementById("calendar-grid");

const PERIOD_STORAGE = "fitcore_period_" + (localStorage.getItem('fitcore_current_user') || 'guest');
const PERIOD_LENGTH = 5;

const periodState = {
  startDate: "",
  cycleLength: 28,
};

const savePeriodState = () => {
  localStorage.setItem(PERIOD_STORAGE, JSON.stringify(periodState));
};

const loadPeriodState = () => {
  const saved = localStorage.getItem(PERIOD_STORAGE);
  if (saved) {
    const parsed = JSON.parse(saved);
    periodState.startDate = parsed.startDate || "";
    periodState.cycleLength = Number(parsed.cycleLength) || 28;
  }
};

const formatDate = (date) =>
  date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const buildCalendar = (baseDate, highlights) => {
  calendarGrid.innerHTML = "";
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDay = firstDay.getDay();
  const totalCells = Math.ceil((startDay + lastDay.getDate()) / 7) * 7;

  calendarTitle.textContent = `${baseDate.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  })}`;

  for (let i = 0; i < totalCells; i += 1) {
    const cell = document.createElement("div");
    cell.className = "calendar-day";
    const dateNumber = i - startDay + 1;
    const currentDate = new Date(year, month, dateNumber);

    if (dateNumber < 1 || dateNumber > lastDay.getDate()) {
      cell.classList.add("inactive");
      cell.textContent = currentDate.getDate();
    } else {
      cell.textContent = dateNumber;
      const dateKey = currentDate.toDateString();
      if (highlights.period.has(dateKey)) cell.classList.add("period");
      if (highlights.ovulation.has(dateKey)) cell.classList.add("ovulation");
    }
    calendarGrid.appendChild(cell);
  }
};

const computeHighlights = (startDate, cycleLength) => {
  const periodDays = new Set();
  const ovulationDays = new Set();
  const nextPeriod = addDays(startDate, cycleLength);
  const ovulationDay = addDays(nextPeriod, -14);
  const ovulationStart = addDays(ovulationDay, -2);

  for (let i = 0; i < PERIOD_LENGTH; i += 1) {
    periodDays.add(addDays(startDate, i).toDateString());
    periodDays.add(addDays(nextPeriod, i).toDateString());
  }

  for (let i = 0; i < 5; i += 1) {
    ovulationDays.add(addDays(ovulationStart, i).toDateString());
  }

  return { periodDays, ovulationDays, nextPeriod, ovulationStart };
};

const renderPeriodInfo = () => {
  if (!periodState.startDate) return;
  const start = new Date(periodState.startDate);
  const cycleLength = Number(periodState.cycleLength);
  const { periodDays, ovulationDays, nextPeriod, ovulationStart } =
    computeHighlights(start, cycleLength);

  nextPeriodEl.textContent = formatDate(nextPeriod);
  const ovulationEnd = addDays(ovulationStart, 4);
  ovulationEl.textContent = `${formatDate(ovulationStart)} - ${formatDate(
    ovulationEnd
  )}`;

  buildCalendar(start, {
    period: periodDays,
    ovulation: ovulationDays,
  });
};

generateBtn.addEventListener("click", () => {
  if (!periodStartInput.value) return;
  periodState.startDate = periodStartInput.value;
  periodState.cycleLength = Number(cycleLengthInput.value) || 28;
  savePeriodState();
  renderPeriodInfo();
});

resetBtn.addEventListener("click", () => {
  periodState.startDate = "";
  periodState.cycleLength = 28;
  periodStartInput.value = "";
  cycleLengthInput.value = "";
  nextPeriodEl.textContent = "--";
  ovulationEl.textContent = "--";
  calendarGrid.innerHTML = "";
  savePeriodState();
});

loadPeriodState();
periodStartInput.value = periodState.startDate;
cycleLengthInput.value = periodState.cycleLength || "";
renderPeriodInfo();
