document.addEventListener('DOMContentLoaded', () => {
  const featureSelect = document.getElementById('dashboard-feature-select');
  const streakEl = document.getElementById('dashboard-streak');
  const scoreEl = document.getElementById('dashboard-score');
  const emptyMsg = document.getElementById('dashboard-empty-msg');
  const chartContainer = document.getElementById('dashboard-chart-container');
  const ctx = document.getElementById('dashboard-chart').getContext('2d');
  
  let chartInstance = null;
  const N_DAYS = 14;

  const currentUser = localStorage.getItem('fitcore_current_user') || 'guest';

  const chartColors = [
    { border: '#3cd68f', bg: 'rgba(60, 214, 143, 0.1)', point: '#20b2aa' }, // Teal
    { border: '#4d94ff', bg: 'rgba(77, 148, 255, 0.1)', point: '#3385ff' }, // Blue
    { border: '#ff9933', bg: 'rgba(255, 153, 51, 0.1)', point: '#ff8000' }, // Orange
    { border: '#ff4d4d', bg: 'rgba(255, 77, 77, 0.1)', point: '#ff1a1a' },  // Red
    { border: '#cc66ff', bg: 'rgba(204, 102, 255, 0.1)', point: '#bf40ff' } // Purple
  ];

  // Helper to get date strings for the last N days
  const getLastNDays = (n) => {
    const dates = [];
    const today = new Date();
    const offset = today.getTimezoneOffset();
    
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(today.getTime() - (i * 24 * 60 * 60 * 1000) - (offset * 60 * 1000));
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  // Extract usage boolean array for standard features
  const getStandardUsageData = (feature, dates) => {
    const usage = new Array(N_DAYS).fill(false);

    if (feature === 'mood') {
      const history = JSON.parse(localStorage.getItem(`fitcore_mood_history_${currentUser}`)) || {};
      dates.forEach((date, i) => {
        if (history[date] && history[date].average) usage[i] = true;
      });
    } 
    else if (feature === 'water') {
      const history = JSON.parse(localStorage.getItem(`fitcore_water_${currentUser}`)) || {};
      dates.forEach((date, i) => {
        if (history[date] && history[date].total > 0) usage[i] = true;
      });
    }
    else if (feature === 'meditation') {
      const history = JSON.parse(localStorage.getItem(`fitcore_meditation_${currentUser}`)) || {};
      dates.forEach((date, i) => {
        if (history[date] && history[date] > 0) usage[i] = true;
      });
    }
    else if (feature === 'workout') {
      const state = JSON.parse(localStorage.getItem(`fitcore_workout_plan_${currentUser}`));
      if (state && state.startDate) {
        const start = new Date(state.startDate).getTime();
        dates.forEach((date, i) => {
          const dTime = new Date(date).getTime();
          const diffDays = Math.round((dTime - start) / (24 * 60 * 60 * 1000));
          if (diffDays >= 0 && diffDays < 7 && state.completedDays[diffDays]) {
            usage[i] = true;
          }
        });
      }
    }
    return usage;
  };

  const calculateGraphData = (usage) => {
    let score = 0;
    let streak = 0;
    let missedDays = 0;
    const scoresOverTime = [];

    // Find the first true to avoid penalizing before they ever started
    const firstUseIndex = usage.indexOf(true);
    
    if (firstUseIndex === -1) {
      return { scores: [], finalScore: 0, finalStreak: 0, hasUsed: false };
    }

    for (let i = 0; i < usage.length; i++) {
      if (i < firstUseIndex) {
        scoresOverTime.push(0);
        continue;
      }

      if (usage[i]) {
        score += 1;
        streak += 1;
        missedDays = 0;
      } else {
        streak = 0;
        missedDays += 1;
        if (missedDays > 1) {
          score -= 1;
        }
      }
      scoresOverTime.push(score);
    }

    return { 
      scores: scoresOverTime, 
      finalScore: score, 
      finalStreak: streak, 
      hasUsed: true 
    };
  };

  const updateDashboard = () => {
    const feature = featureSelect.value;
    let labels = [];
    let datasets = [];
    let displayStreak = 0;
    let displayScore = 0;
    let showLegend = false;

    if (feature === 'habit') {
      const habits = JSON.parse(localStorage.getItem(`fitcore_habit_${currentUser}`)) || [];
      
      // Filter out habits that haven't been touched yet
      const activeHabits = habits.filter(h => h.days && h.days.includes(true));

      if (activeHabits.length === 0) {
        emptyMsg.style.display = 'block';
        chartContainer.style.display = 'none';
        streakEl.textContent = '0 Days';
        scoreEl.textContent = '0';
        return;
      }

      // Find the maximum day reached across all active habits
      let maxLastMarked = 0;
      activeHabits.forEach(habit => {
        for (let i = 20; i >= 0; i--) {
          if (habit.days[i]) {
            maxLastMarked = Math.max(maxLastMarked, i);
            break;
          }
        }
      });

      const numDays = maxLastMarked + 1;
      labels = Array.from({length: numDays}, (_, i) => `Day ${i + 1}`);
      showLegend = true;

      let highestStreak = 0;
      let totalScore = 0;

      activeHabits.forEach((habit, index) => {
        const usage = habit.days.slice(0, numDays);
        const result = calculateGraphData(usage);
        
        highestStreak = Math.max(highestStreak, result.finalStreak);
        totalScore += result.finalScore;

        const color = chartColors[index % chartColors.length];
        
        datasets.push({
          label: habit.name,
          data: result.scores,
          borderColor: color.border,
          backgroundColor: color.bg,
          borderWidth: 3,
          pointBackgroundColor: color.point,
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          tension: 0.3
        });
      });

      displayStreak = highestStreak;
      displayScore = totalScore;
      
    } else {
      const dates = getLastNDays(N_DAYS);
      const usage = getStandardUsageData(feature, dates);
      const result = calculateGraphData(usage);

      if (!result.hasUsed) {
        emptyMsg.style.display = 'block';
        chartContainer.style.display = 'none';
        streakEl.textContent = '0 Days';
        scoreEl.textContent = '0';
        return;
      }

      labels = dates.map(d => {
        const [y, m, day] = d.split('-');
        const dateObj = new Date(y, m - 1, day);
        return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      });

      displayStreak = result.finalStreak;
      displayScore = result.finalScore;
      showLegend = false;

      const color = chartColors[0];
      datasets.push({
        label: 'Performance Score',
        data: result.scores,
        borderColor: color.border,
        backgroundColor: color.bg,
        borderWidth: 3,
        pointBackgroundColor: color.point,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.3
      });
    }

    emptyMsg.style.display = 'none';
    chartContainer.style.display = 'block';
    streakEl.textContent = `${displayStreak} Days`;
    scoreEl.textContent = `${displayScore}`;

    if (chartInstance) {
      chartInstance.destroy();
    }

    // Chart.js global defaults for dark theme
    Chart.defaults.color = 'rgba(255, 255, 255, 0.7)';
    Chart.defaults.font.family = "'Poppins', sans-serif";

    chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: { 
            display: showLegend,
            position: 'top',
            labels: {
              usePointStyle: true,
              boxWidth: 8
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0,0,0,0.8)',
            titleFont: { size: 13 },
            bodyFont: { size: 14, weight: 'bold' },
            padding: 10,
            usePointStyle: true
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
              drawBorder: false,
            },
            ticks: { precision: 0 }
          },
          x: {
            grid: {
              display: false,
              drawBorder: false,
            }
          }
        }
      }
    });
  };

  // Listen for changes
  if (featureSelect) {
    featureSelect.addEventListener('change', updateDashboard);
    // Initial render
    setTimeout(updateDashboard, 100);
  }
});
