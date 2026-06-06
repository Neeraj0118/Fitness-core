const durationSelect = document.getElementById("meditation-duration");
const timeEl = document.getElementById("meditation-time");
const startBtn = document.getElementById("start-meditation");
const pauseBtn = document.getElementById("pause-meditation");
const resetBtn = document.getElementById("reset-meditation");
const progressRing = document.getElementById("progress-ring");

const currentUser = localStorage.getItem('fitcore_current_user') || 'guest';
const MEDITATION_STORAGE = `fitcore_meditation_${currentUser}`;

let meditationHistory = JSON.parse(localStorage.getItem(MEDITATION_STORAGE)) || {};

let totalSeconds = Number(durationSelect.value) * 60;
let remainingSeconds = totalSeconds;
let timer = null;

const circleLength = 2 * Math.PI * 96;
progressRing.style.strokeDasharray = `${circleLength}`;

const getTodayString = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const localToday = new Date(today.getTime() - (offset*60*1000));
  return localToday.toISOString().split('T')[0];
};

const updateTime = () => {
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const seconds = String(remainingSeconds % 60).padStart(2, "0");
  timeEl.textContent = `${minutes}:${seconds}`;
  const progress = 1 - remainingSeconds / totalSeconds;
  progressRing.style.strokeDashoffset = `${circleLength * (1 - progress)}`;
};

const saveMeditationSession = () => {
  const todayStr = getTodayString();
  if (!meditationHistory[todayStr]) {
    meditationHistory[todayStr] = 0;
  }
  meditationHistory[todayStr] += Math.round(totalSeconds / 60);
  localStorage.setItem(MEDITATION_STORAGE, JSON.stringify(meditationHistory));
  alert(`Great job! You added ${Math.round(totalSeconds / 60)} minutes to your daily meditation.`);
};

const playAlarm = () => {
  const context = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = 660;
  gain.gain.value = 0.15;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  setTimeout(() => {
    oscillator.stop();
    context.close();
  }, 800);
};

const startTimer = () => {
  if (timer) return;
  timer = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      updateTime();
    } else {
      clearInterval(timer);
      timer = null;
      playAlarm();
      saveMeditationSession();
    }
  }, 1000);
};

const pauseTimer = () => {
  clearInterval(timer);
  timer = null;
};

const resetTimer = () => {
  pauseTimer();
  totalSeconds = Number(durationSelect.value) * 60;
  remainingSeconds = totalSeconds;
  updateTime();
};

durationSelect.addEventListener("change", () => {
  resetTimer();
});

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

updateTime();
