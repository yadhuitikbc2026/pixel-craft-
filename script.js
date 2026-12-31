
document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTS
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const backTop = document.getElementById("backTop");
  const authModal = document.getElementById("authModal");
  const authTitle = document.getElementById("authTitle");
  const signInForm = document.getElementById("signInForm");
  const signUpForm = document.getElementById("signUpForm");
  const signInStatus = document.getElementById("signInStatus");
  const signUpStatus = document.getElementById("signUpStatus");
  const welcomeUser = document.getElementById("welcomeUser");
  const logoutButton = document.getElementById("logoutButton");

  // STORAGE KEYS
  const USERS_KEY = "pixelcraft_users";
  const SESSION_KEY = "pixelcraft_current_user";

  // FOOTER YEAR
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // MOBILE MENU
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", isOpen);
    });

    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // BACK TO TOP
  if (backTop) {
    window.addEventListener("scroll", () => {
      backTop.classList.toggle("show", window.scrollY > 350);
    });
  }

  // SCROLL REVEAL
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("visible"));
  }

  // GET AND SAVE REGISTERED USERS
  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getCurrentUser() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  // UPDATE NAVBAR NAME
  function updateUserNavigation() {
    if (!welcomeUser || !logoutButton) return;

    const user = getCurrentUser();

    if (user) {
      welcomeUser.textContent = `Hi, ${user.name}`;
      welcomeUser.hidden = false;

      document.querySelectorAll("[data-auth-open]").forEach(button => {
        button.hidden = true;
      });

      logoutButton.hidden = false;
    } else {
      welcomeUser.hidden = true;

      document.querySelectorAll("[data-auth-open]").forEach(button => {
        button.hidden = false;
      });

      logoutButton.hidden = true;
    }
  }

  // OPEN AND CLOSE AUTH MODAL
  function openAuth(mode = "signin") {
    if (!authModal) return;

    authModal.classList.add("open");
    authModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("auth-open");

    switchAuthTab(mode);
  }

  function closeAuth() {
    if (!authModal) return;

    authModal.classList.remove("open");
    authModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("auth-open");
  }

  function switchAuthTab(mode) {
    if (!signInForm || !signUpForm) return;

    const isSignUp = mode === "signup";

    signInForm.hidden = isSignUp;
    signUpForm.hidden = !isSignUp;

    document.querySelectorAll(".auth-tab").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.authTab === mode);
    });

    if (authTitle) {
      authTitle.innerHTML = isSignUp
        ? 'Create your <span>creative account.</span>'
        : 'Sign in to your <span>creative space.</span>';
    }

    if (signInStatus) {
      signInStatus.textContent = "";
      signInStatus.className = "auth-status";
    }

    if (signUpStatus) {
      signUpStatus.textContent = "";
      signUpStatus.className = "auth-status";
    }
  }

  // AUTH BUTTONS AND TABS
  document.querySelectorAll("[data-auth-open]").forEach(button => {
    button.addEventListener("click", () => {
      openAuth(button.dataset.authOpen);

      if (navLinks && menuToggle) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.querySelectorAll("[data-auth-tab]").forEach(button => {
    button.addEventListener("click", () => {
      switchAuthTab(button.dataset.authTab);
    });
  });

  document.querySelectorAll("[data-auth-close]").forEach(button => {
    button.addEventListener("click", closeAuth);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeAuth();
  });

  // SIGN UP
  if (signUpForm) {
    signUpForm.addEventListener("submit", event => {
      event.preventDefault();

      const name = document.getElementById("signUpName").value.trim();
      const email = document.getElementById("signUpEmail").value.trim().toLowerCase();
      const password = document.getElementById("signUpPassword").value;

      const users = getUsers();

      signUpStatus.textContent = "";
      signUpStatus.className = "auth-status";

      if (name.length < 2) {
        signUpStatus.textContent = "Please enter a valid name.";
        signUpStatus.classList.add("error");
        return;
      }

      if (password.length < 6) {
        signUpStatus.textContent = "Password must contain at least 6 characters.";
        signUpStatus.classList.add("error");
        return;
      }

      if (users.find(user => user.email === email)) {
        signUpStatus.textContent = "This email is already registered. Please sign in.";
        signUpStatus.classList.add("error");
        return;
      }

      users.push({ name, email, password });
      saveUsers(users);

      signUpStatus.textContent = "Account created successfully! Please sign in.";
      signUpStatus.classList.add("success");

      signUpForm.reset();

      setTimeout(() => {
        switchAuthTab("signin");

        document.getElementById("signInEmail").value = email;

        signInStatus.textContent = "Account created! Enter your password to sign in.";
        signInStatus.classList.add("success");
      }, 1000);
    });
  }

  // SIGN IN
  if (signInForm) {
    signInForm.addEventListener("submit", event => {
      event.preventDefault();

      const email = document.getElementById("signInEmail").value.trim().toLowerCase();
      const password = document.getElementById("signInPassword").value;

      const user = getUsers().find(account =>
        account.email === email && account.password === password
      );

      if (!user) {
        signInStatus.textContent = "Invalid email or password. Please try again.";
        signInStatus.className = "auth-status error";
        return;
      }

      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          name: user.name,
          email: user.email
        })
      );

      signInStatus.textContent = `Welcome ${user.name}! Login successful.`;
      signInStatus.className = "auth-status success";

      updateUserNavigation();

      setTimeout(() => {
        closeAuth();
        signInForm.reset();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 1000);
    });
  }

  // LOGOUT
  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      sessionStorage.removeItem(SESSION_KEY);

      updateUserNavigation();
      openAuth("signin");

      signInStatus.textContent = "You have successfully logged out.";
      signInStatus.className = "auth-status success";
    });
  }

  // EMAILJS CONFIGURATION
  const EMAILJS_SERVICE_ID = "yadhunandan.k";
  const CUSTOMER_TEMPLATE_ID = "template_cy84gwk";
  const OWNER_TEMPLATE_ID = "template_p2yn5c8";
  const EMAILJS_PUBLIC_KEY = "bzJ7_T46E5LuNV60_";

  if (window.emailjs) {
    emailjs.init({
      publicKey: EMAILJS_PUBLIC_KEY
    });
  }

  // CONTACT ENQUIRY FORM - CUSTOMER + OWNER EMAIL
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", async event => {
      event.preventDefault();

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const service = document.getElementById("service").value;
      const message = document.getElementById("message").value.trim();

      if (!name || !email || !service || !message) {
        formStatus.textContent = "Please complete all fields.";
        formStatus.style.color = "#d43d3d";
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formStatus.textContent = "Please enter a valid email address.";
        formStatus.style.color = "#d43d3d";
        return;
      }

      if (!window.emailjs) {
        formStatus.textContent = "Email service is not loaded. Please refresh and try again.";
        formStatus.style.color = "#d43d3d";
        return;
      }

      const submitButton = contactForm.querySelector(
        'button[type="submit"], input[type="submit"]'
      );

      const originalButtonText = submitButton
        ? submitButton.textContent
        : "";

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
      }

      formStatus.textContent = "Sending your enquiry...";
      formStatus.style.color = "#a9dfff";

      const templateParams = {
        name,
        email,
        service,
        message
      };

      try {
        // SEND CUSTOMER CONFIRMATION EMAIL
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          CUSTOMER_TEMPLATE_ID,
          templateParams
        );

        // SEND OWNER NOTIFICATION EMAIL
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          OWNER_TEMPLATE_ID,
          templateParams
        );

        formStatus.textContent =
          "Your enquiry has been sent successfully! Please check your email.";

        formStatus.style.color = "#16844a";

        contactForm.reset();

      } catch (error) {
        console.error("EmailJS Error:", error);

        formStatus.textContent =
          "Unable to send your enquiry. Please try again.";

        formStatus.style.color = "#d43d3d";

      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalButtonText;
        }
      }
    });
  }

  // INITIALIZE USER WHEN PAGE LOADS
  updateUserNavigation();

});
