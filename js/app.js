// Global Application Scripts - Hidden Places Explorer

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initHeaderScroll();
  initMobileNav();
  updateAuthNavbar();
  initLightbox();
});

// --- THEME STATE MANAGEMENT ---
function initTheme() {
  const themeToggle = document.querySelector(".theme-toggle");
  if (!themeToggle) return;

  // Check saved theme or system preference
  const savedTheme = localStorage.getItem("hpe_theme");
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  
  if (savedTheme === "dark" || (!savedTheme && systemPrefersDark)) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }

  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    if (currentTheme === "dark") {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("hpe_theme", "light");
      showNotification("Switched to Light Mode", "info");
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("hpe_theme", "dark");
      showNotification("Switched to Dark Mode", "info");
    }
  });
}

// --- HEADER SCROLL ACTION ---
function initHeaderScroll() {
  const header = document.querySelector(".header");
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  window.addEventListener("scroll", handleScroll);
  handleScroll(); // Trigger immediately to check page reload state
}

// --- MOBILE SLIDE NAVIGATION ---
function initMobileNav() {
  const toggle = document.querySelector(".mobile-nav-toggle");
  const menu = document.querySelector(".nav-menu");
  
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    toggle.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
  });

  // Close menu if a link is clicked
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      toggle.innerHTML = '<i class="fas fa-bars"></i>';
    });
  });
}

// --- DYNAMIC NAVBAR LOGIN LINKS ---
function updateAuthNavbar() {
  const navActions = document.querySelector(".nav-actions");
  if (!navActions) return;

  const currentUser = db.getCurrentUser();

  // Keep the theme toggler, just recreate the auth buttons
  const themeToggleHtml = `<div class="theme-toggle" title="Toggle Theme">
    <i class="fas fa-moon"></i>
    <i class="fas fa-sun"></i>
  </div>`;

  if (currentUser) {
    let adminLink = "";
    if (currentUser.isAdmin) {
      adminLink = `<a href="admin.html" class="nav-link"><i class="fas fa-cog"></i> Admin</a>`;
    }
    
    // Add Dashboard and Logout buttons
    navActions.innerHTML = `
      ${adminLink}
      <a href="dashboard.html" class="btn btn-secondary btn-sm" id="nav-dashboard">
        <i class="fas fa-user-circle"></i> Dashboard
      </a>
      <button class="btn btn-primary btn-sm" id="nav-logout">
        <i class="fas fa-sign-out-alt"></i> Logout
      </button>
      ${themeToggleHtml}
    `;

    document.getElementById("nav-logout").addEventListener("click", async () => {
      await mockApi.logout();
      showNotification("Logged out successfully.", "success");
      // Give a tiny delay for toast to be seen before redirecting or reloading
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1000);
    });
  } else {
    // Show standard Login / Signup
    navActions.innerHTML = `
      <a href="auth.html?mode=login" class="nav-link">Login</a>
      <a href="auth.html?mode=signup" class="btn btn-primary btn-sm">Sign Up</a>
      ${themeToggleHtml}
    `;
  }

  // Re-attach theme toggle listener to newly printed DOM elements
  initTheme();
}

// --- TOAST NOTIFICATION CONTAINER ---
function showNotification(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  
  let iconClass = "fa-check-circle";
  if (type === "error") iconClass = "fa-exclamation-circle";
  if (type === "info") iconClass = "fa-info-circle";

  toast.innerHTML = `
    <i class="fas ${iconClass} toast-icon"></i>
    <div class="toast-content">${message}</div>
    <i class="fas fa-times toast-close"></i>
  `;

  container.appendChild(toast);

  // Close button listener
  toast.querySelector(".toast-close").addEventListener("click", () => {
    toast.style.transform = "translateX(100%)";
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  });

  // Auto remove toast after 4 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.transform = "translateX(100%)";
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}

// --- GLOBAL LIGHTBOX UTILITY ---
function initLightbox() {
  // Check if lightbox container exists, if not create it
  let lightbox = document.querySelector(".lightbox-modal");
  if (!lightbox) {
    lightbox = document.createElement("div");
    lightbox.className = "modal lightbox-modal";
    lightbox.innerHTML = `
      <div class="modal-close"><i class="fas fa-times"></i></div>
      <div class="modal-container">
        <img class="lightbox-img" src="" alt="Enlarged view">
      </div>
    `;
    document.body.appendChild(lightbox);
  }

  const closeBtn = lightbox.querySelector(".modal-close");
  closeBtn.addEventListener("click", () => {
    lightbox.classList.remove("open");
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove("open");
    }
  });

  // Global trigger function attached to window
  window.openLightbox = (imgSrc) => {
    const lightboxImg = lightbox.querySelector(".lightbox-img");
    lightboxImg.src = imgSrc;
    lightbox.classList.add("open");
  };
}

// Export notification to window
window.showNotification = showNotification;
