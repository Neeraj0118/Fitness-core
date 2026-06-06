document.addEventListener('DOMContentLoaded', () => {
  const morningButtons = document.querySelectorAll('#morning-moods .mood-btn');
  const dayButtons = document.querySelectorAll('#day-moods .mood-btn');
  const nightButtons = document.querySelectorAll('#night-moods .mood-btn');
  
  const todayMoodEl = document.getElementById('today-mood');
  const weeklyMoodEl = document.getElementById('weekly-mood');
  
  const saveBtn = document.getElementById('save-mood');

  // Mood mappings for display
  const moodEmojiMap = {
    1: '😫 Awful',
    2: '☹️ Bad',
    3: '😐 Okay',
    4: '🙂 Good',
    5: '😄 Great'
  };

  // State for today's current selections
  let currentSelections = {
    morning: null,
    day: null,
    night: null
  };

  const currentUser = localStorage.getItem('fitcore_current_user') || 'guest';
  const MOOD_STORAGE = `fitcore_mood_history_${currentUser}`;

  // Load existing mood data from localStorage
  let moodHistory = JSON.parse(localStorage.getItem(MOOD_STORAGE)) || {};
  
  // Date selection
  const dateInput = document.getElementById('mood-date');
  
  // Get today's date string (YYYY-MM-DD)
  const getTodayString = () => {
    const today = new Date();
    // Adjust to local timezone to prevent date shifting
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset*60*1000));
    return localToday.toISOString().split('T')[0];
  };

  let selectedDateStr = getTodayString();

  // Update disabled states based on time of day and saved data
  const updateDisabledStates = () => {
    const isToday = selectedDateStr === getTodayString();
    
    let enableMorning = true;
    let enableDay = true;
    let enableNight = true;

    // Time-based restrictions for today
    if (isToday) {
      const currentHour = new Date().getHours();
      // Morning: 0-11, Day: 12-17, Night: 18-23
      if (currentHour < 12) {
        enableDay = false;
        enableNight = false;
      } else if (currentHour < 18) {
        enableNight = false;
      }
    }

    // Lock inputs if already saved for the selected date
    const savedData = moodHistory[selectedDateStr];
    if (savedData) {
      if (savedData.morning !== null && savedData.morning !== undefined) enableMorning = false;
      if (savedData.day !== null && savedData.day !== undefined) enableDay = false;
      if (savedData.night !== null && savedData.night !== undefined) enableNight = false;
    }

    const setDisabled = (buttons, enable) => {
      buttons.forEach(btn => {
        btn.disabled = !enable;
      });
    };

    setDisabled(morningButtons, enableMorning);
    setDisabled(dayButtons, enableDay);
    setDisabled(nightButtons, enableNight);
  };

  // Initialize UI with saved data for selected date
  const loadDateData = () => {
    if (moodHistory[selectedDateStr]) {
      currentSelections = { ...moodHistory[selectedDateStr] };
    } else {
      currentSelections = { morning: null, day: null, night: null };
    }
    updateUISelections();
    updateAverages();
    updateDisabledStates();
  };

  const init = () => {
    if (dateInput) {
      dateInput.value = selectedDateStr;
      dateInput.max = selectedDateStr;
      dateInput.addEventListener('change', (e) => {
        selectedDateStr = e.target.value;
        loadDateData();
      });
    }
    loadDateData();
  };

  // Handle button clicks for mood selection
  const setupButtons = (buttons, timeOfDay) => {
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all in this group
        buttons.forEach(b => b.classList.remove('active'));
        // Add active class to clicked
        btn.classList.add('active');
        // Update state
        currentSelections[timeOfDay] = parseInt(btn.getAttribute('data-val'));
        updateAverages(); // Update the "Today's Overall" display immediately
      });
    });
  };

  setupButtons(morningButtons, 'morning');
  setupButtons(dayButtons, 'day');
  setupButtons(nightButtons, 'night');

  // Update button active states based on currentSelections
  const updateUISelections = () => {
    const applyActive = (buttons, val) => {
      buttons.forEach(b => {
        if (parseInt(b.getAttribute('data-val')) === val) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
    };

    if (currentSelections.morning) applyActive(morningButtons, currentSelections.morning);
    if (currentSelections.day) applyActive(dayButtons, currentSelections.day);
    if (currentSelections.night) applyActive(nightButtons, currentSelections.night);
  };

  // Calculate and display averages
  const updateAverages = () => {
    // Today's Average
    let todayTotal = 0;
    let todayCount = 0;

    if (currentSelections.morning) { todayTotal += currentSelections.morning; todayCount++; }
    if (currentSelections.day) { todayTotal += currentSelections.day; todayCount++; }
    if (currentSelections.night) { todayTotal += currentSelections.night; todayCount++; }

    let todayAvg = 0;
    if (todayCount > 0) {
      todayAvg = Math.round(todayTotal / todayCount);
      todayMoodEl.textContent = moodEmojiMap[todayAvg];
    } else {
      todayMoodEl.textContent = '--';
    }

    // Weekly Average
    const dates = Object.keys(moodHistory).sort().reverse();
    let weekTotal = 0;
    let weekCount = 0;

    // We look at up to the last 7 recorded days
    const last7Days = dates.slice(0, 7);
    
    last7Days.forEach(date => {
      const dayData = moodHistory[date];
      if (dayData.average) {
        weekTotal += dayData.average;
        weekCount++;
      }
    });

    if (weekCount > 0) {
      const weekAvg = Math.round(weekTotal / weekCount);
      weeklyMoodEl.textContent = moodEmojiMap[weekAvg];
    } else {
      weeklyMoodEl.textContent = '--';
    }
  };

  // Save functionality
  saveBtn.addEventListener('click', () => {
    let todayTotal = 0;
    let todayCount = 0;

    if (currentSelections.morning) { todayTotal += currentSelections.morning; todayCount++; }
    if (currentSelections.day) { todayTotal += currentSelections.day; todayCount++; }
    if (currentSelections.night) { todayTotal += currentSelections.night; todayCount++; }

    if (todayCount === 0) {
      alert("Please select at least one mood to save.");
      return;
    }

    const average = Math.round(todayTotal / todayCount);
    
    // Save to history
    moodHistory[selectedDateStr] = {
      ...currentSelections,
      average: average
    };

    localStorage.setItem(MOOD_STORAGE, JSON.stringify(moodHistory));
    updateAverages();
    updateDisabledStates();
    
    // Provide feedback
    const originalText = saveBtn.textContent;
    saveBtn.textContent = 'Saved!';
    setTimeout(() => {
      saveBtn.textContent = originalText;
    }, 2000);
  });

  // Reset functionality removed to enforce "cannot alter once saved"

  // Initialize
  init();
});
