document.addEventListener('DOMContentLoaded', () => {
  const loginSection = document.getElementById('login-section');
  const signupSection = document.getElementById('signup-section');
  
  const showSignupBtn = document.getElementById('show-signup');
  const showLoginBtn = document.getElementById('show-login');

  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');

  // Toggle between login and signup
  showSignupBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginSection.classList.remove('active');
    signupSection.classList.add('active');
  });

  showLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    signupSection.classList.remove('active');
    loginSection.classList.add('active');
  });

  // Get users from local storage
  const getUsers = () => {
    return JSON.parse(localStorage.getItem('fitcore_users')) || {};
  };

  const saveUsers = (users) => {
    localStorage.setItem('fitcore_users', JSON.stringify(users));
  };

  // Sign Up logic
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim().toLowerCase();
    const password = document.getElementById('signup-password').value;

    const users = getUsers();

    // Check if email already used
    if (users[email]) {
      alert("Email already used. Please log in with your credentials.");
      // Switch back to login view to prompt them to log in
      signupSection.classList.remove('active');
      loginSection.classList.add('active');
      // Pre-fill email in login
      document.getElementById('login-email').value = email;
      return;
    }

    // Register user
    users[email] = {
      name: name,
      password: password // In a real app, passwords should be hashed
    };
    saveUsers(users);

    // Auto log in after signup
    localStorage.setItem('fitcore_current_user', email);
    
    alert("Account created successfully!");
    window.location.href = 'index.html';
  });

  // Log In logic
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;

    const users = getUsers();

    if (!users[email]) {
      alert("No account found with that email. Please sign up.");
      return;
    }

    if (users[email].password !== password) {
      alert("Incorrect password. Please try again.");
      return;
    }

    // Login successful
    localStorage.setItem('fitcore_current_user', email);
    window.location.href = 'index.html';
  });

  // If already logged in, redirect to index
  if (localStorage.getItem('fitcore_current_user')) {
    window.location.href = 'index.html';
  }
});
