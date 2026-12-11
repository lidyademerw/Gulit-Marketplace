export function ProfilePage() {
  return `
    <section id="profile-page" class="page-section" style="display: none">
      <div class="auth-container">
        <!-- SCREEN 1: WELCOME/INTRO -->
        <div id="auth-welcome" class="auth-card">
          <div class="auth-logo">🛒</div>
          <h2>Welcome to <span class="brand-name">GULIT</span>. let's Shop</h2>
          <div class="auth-hero-img">
            <img src="/images/homepage1.jpg" alt="Shopping" />
          </div>
          <div class="pagination-dots">
            <span class="dot active"></span><span class="dot"></span
            ><span class="dot"></span>
          </div>
          <button
            class="auth-btn-primary"
            onclick="showAuthScreen('auth-signup')"
          >
            Continue
          </button>
        </div>

        <!-- SCREEN 2: SIGN UP -->
        <div id="auth-signup" class="auth-card" style="display: none">
          <div class="auth-header">
            <p
              id="signup-error"
              class="error-msg-inline"
              style="
                display: none;
                color: #ce3a3a;
                font-weight: bold;
                margin-bottom: 10px;
              "
            ></p>
            <h2>Sign Up</h2>
            <p>Hello there, sign up to continue.</p>
          </div>
          <div class="auth-form">
            <div class="auth-input-group">
              <label>Name</label>
              <input
                type="text"
                id="signup-name"
                placeholder="Enter your full name"
              />
            </div>
            <div class="auth-input-group">
              <label>Email</label>
              <input
                type="email"
                id="signup-email"
                placeholder="Enter your email"
              />
            </div>
            <div class="auth-input-group">
              <label>Password</label>
              <input
                type="password"
                id="signup-pass"
                placeholder="Enter your password"
              />
            </div>
            <p id="signup-error-line" class="auth-error-text"></p>
            <button class="auth-btn-primary" onclick="handleSignup()">
              Continue
            </button>
          </div>
          <div class="auth-footer">
            <p>OR Sign up with</p>
            <div class="social-icons">
              <button class="social-btn google-btn">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
                  class="social-img"
                />
              </button>
              <button class="social-btn facebook-btn">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/b/b9/2023_Facebook_icon.svg"
                  class="social-img"
                />
              </button>
              <button class="social-btn twitter-btn">
                <i class="fa-brands fa-x-twitter"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- SCREEN 3: LOGIN -->
        <div id="auth-login" class="auth-card" style="display: none">
          <div class="auth-header">
            <h2>Good Afternoon!</h2>
            <p>Welcome to Gulit Mart</p>
          </div>
          <div class="auth-form">
            <div class="auth-input-group">
              <label>Email</label>
              <input
                type="email"
                id="login-email"
                placeholder="Enter your email"
              />
            </div>
            <div class="auth-input-group">
              <label>Password</label>
              <input
                type="password"
                id="login-pass"
                placeholder="Enter your password"
              />
            </div>
            <p
              id="login-error"
              style="
                display: none;
                color: #ce3a3a;
                font-weight: bold;
                margin-bottom: 10px;
                text-align: left;
                font-size: 13px;
              "
            ></p>
            <button class="auth-btn-primary" onclick="handleLogin()">
              Login
            </button>
          </div>
          <div class="auth-footer">
            <p>
              Don't have account?
              <a href="#" onclick="showAuthScreen('auth-signup')">Register?</a>
            </p>
          </div>
        </div>

        <!-- SCREEN 4: DASHBOARD (Shows when logged in) -->
        <div id="auth-dashboard" class="auth-card" style="display: none">
          <div class="auth-logo">👤</div>
          <h2 id="user-display-name">Welcome back!</h2>
          <p>You are logged into your Gulit Account.</p>
          <div
            style="
              margin: 20px 0;
              text-align: left;
              background: #f9f9f9;
              padding: 15px;
              border-radius: 10px;
            "
          >
            <h4>Your Stats:</h4>
            <p>🛍️ Orders: 0</p>
            <p>📦 Posted Items: 0</p>
          </div>
          <p id="login-error-line" class="auth-error-text"></p>
          <button
            class="auth-btn-primary"
            onclick="handleLogout()"
            style="background: #ce3a3a"
          >
            Logout
          </button>
        </div>
      </div>
    </section>
  `;
}

export function showAuthScreen(screenId) {
  const screens = [
    "auth-welcome",
    "auth-signup",
    "auth-login",
    "auth-dashboard",
  ];
  screens.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = id === screenId ? "block" : "none";
  });
}

export function checkAuthStatus() {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const userName = localStorage.getItem("currentUser");
  if (isLoggedIn === "true") {
    showAuthScreen("auth-dashboard");
    const display = document.getElementById("user-display-name");
    if (display) display.innerText = "Welcome, " + userName + "!";
  } else {
    showAuthScreen("auth-welcome");
  }
}

export function handleSignup() {
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const pass = document.getElementById("signup-pass").value.trim();
  if (name && email && pass) {
    localStorage.setItem(email, JSON.stringify({ name, email, pass }));
    alert("Signup Successful! Please Login.");
    showAuthScreen("auth-login");
  } else {
    alert("Please fill all fields!");
  }
}

export function handleLogin() {
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-pass").value.trim();
  const saved = localStorage.getItem(email);
  if (saved) {
    const user = JSON.parse(saved);
    if (user.pass === pass) {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("currentUser", user.name);
      checkAuthStatus();
    } else {
      alert("Wrong password!");
    }
  } else {
    alert("User not found!");
  }
}

export function handleLogout() {
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("currentUser");
  location.reload();
}

export function initProfileAuth() {
  checkAuthStatus();
  window.showAuthScreen = showAuthScreen;
  window.handleSignup = handleSignup;
  window.handleLogin = handleLogin;
  window.handleLogout = handleLogout;
}
