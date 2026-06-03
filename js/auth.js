// Authentication Page Functionality

document.addEventListener("DOMContentLoaded", () => {
  initAuthTabs();
  initLoginForm();
  initSignupForm();
  initForgotLink();
});

// --- TOGGLE BETWEEN LOGIN & REGISTER PANELS ---
function initAuthTabs() {
  const tabLogin = document.getElementById("tab-login");
  const tabSignup = document.getElementById("tab-signup");
  const panelLogin = document.getElementById("panel-login");
  const panelSignup = document.getElementById("panel-signup");

  if (!tabLogin || !tabSignup || !panelLogin || !panelSignup) return;

  const showLogin = () => {
    tabLogin.classList.add("active");
    tabSignup.classList.remove("active");
    panelLogin.style.display = "block";
    panelSignup.style.display = "none";
  };

  const showSignup = () => {
    tabSignup.classList.add("active");
    tabLogin.classList.remove("active");
    panelSignup.style.display = "block";
    panelLogin.style.display = "none";
  };

  tabLogin.addEventListener("click", showLogin);
  tabSignup.addEventListener("click", showSignup);

  // Read URL query parameter to show correct default mode
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");
  if (mode === "signup") {
    showSignup();
  } else {
    showLogin();
  }
}

// --- SIGN IN FORM ---
function initLoginForm() {
  const form = document.getElementById("login-form");
  const emailInput = document.getElementById("login-email");
  const passwordInput = document.getElementById("login-password");
  const submitBtn = document.getElementById("login-submit");

  if (!form || !emailInput || !passwordInput || !submitBtn) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Visual button loading state
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';

    try {
      const user = await mockApi.login(email, password);
      showNotification(`Welcome back, ${user.username}!`, "success");

      // Redirect based on role after 1 sec delay
      setTimeout(() => {
        if (user.isAdmin) {
          window.location.href = "admin.html";
        } else {
          window.location.href = "dashboard.html";
        }
      }, 1000);

    } catch (err) {
      showNotification(err.message, "error");
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });
}

// --- REGISTRATION FORM ---
function initSignupForm() {
  const form = document.getElementById("signup-form");
  const usernameInput = document.getElementById("signup-username");
  const emailInput = document.getElementById("signup-email");
  const passwordInput = document.getElementById("signup-password");
  const confirmInput = document.getElementById("signup-confirm");
  const submitBtn = document.getElementById("signup-submit");

  if (!form || !usernameInput || !emailInput || !passwordInput || !confirmInput || !submitBtn) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmInput.value;

    // Field Val
    if (username.length < 3) {
      showNotification("Username must be at least 3 characters.", "error");
      return;
    }
    if (password.length < 8) {
      showNotification("Password must be at least 8 characters.", "error");
      return;
    }
    if (password !== confirmPassword) {
      showNotification("Passwords do not match.", "error");
      return;
    }

    // Button loading state
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Registration...';

    try {
      const user = await mockApi.register(username, email, password);
      showNotification("Account created successfully! Welcome to the exploration network.", "success");

      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1200);

    } catch (err) {
      showNotification(err.message, "error");
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });
}

// --- FORGOT PASSWORD TRIGGER ---
function initForgotLink() {
  const link = document.getElementById("forgot-password-link");
  if (!link) return;

  link.addEventListener("click", (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    if (!email) {
      showNotification("Please enter your email address first to reset password.", "error");
    } else {
      showNotification(`Password reset instructions sent to ${email}`, "success");
    }
  });
}
