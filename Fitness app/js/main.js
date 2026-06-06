// Global Authentication Guard
const currentUser = localStorage.getItem('fitcore_current_user');
const isAuthPage = window.location.pathname.endsWith('auth.html');

if (!currentUser && !isAuthPage) {
  // Not logged in and not on auth page -> redirect to auth
  window.location.href = 'auth.html';
}

const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

// Inject Logout Button if logged in and not on auth page
if (currentUser && !isAuthPage && navLinks) {
  const logoutBtn = document.createElement("a");
  logoutBtn.href = "#";
  logoutBtn.textContent = "Logout";
  logoutBtn.style.color = "var(--red, #ff4d4d)"; // Distinguish it slightly
  logoutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("fitcore_current_user");
    window.location.href = "auth.html";
  });
  navLinks.appendChild(logoutBtn);

  // Inject Welcome Message
  const allUsers = JSON.parse(localStorage.getItem('fitcore_users')) || {};
  let userName = "User";
  if (allUsers[currentUser] && allUsers[currentUser].name) {
    userName = allUsers[currentUser].name;
    // Capitalize first letter
    userName = userName.charAt(0).toUpperCase() + userName.slice(1);
  }
  const welcomeTag = document.getElementById('welcome-tag');
  if (welcomeTag) {
    welcomeTag.textContent = `Hi ${userName}! Welcome to FITCORE.`;
    welcomeTag.style.fontWeight = '500';
    welcomeTag.style.color = 'var(--teal)';
  }
}

const featureCards = document.querySelectorAll(".feature-card");
featureCards.forEach((card) => {
  card.addEventListener("click", () => {
    const link = card.getAttribute("data-link");
    if (link) {
      window.location.href = link;
    }
  });
});

const feedbackForm = document.getElementById("feedback-form");
const feedbackThanks = document.getElementById("feedback-thanks");
if (feedbackForm && feedbackThanks) {
  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    feedbackThanks.style.display = "block";
    feedbackForm.reset();
  });
}

const revealItems = document.querySelectorAll(".fade-in, .feature-card, .panel");
if ("IntersectionObserver" in window && revealItems.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealItems.forEach((item) => {
    item.classList.add("fade-in");
    observer.observe(item);
  });
}
