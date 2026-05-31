// app.js

// 1. Initialize Supabase
const SUPABASE_URL = "https://wwjdzybhbevqbfhjqhdx.supabase.co"; // Keep your real URL here
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3amR6eWJoYmV2cWJmaGpxaGR4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMjY0MjgsImV4cCI6MjA5NTgwMjQyOH0.P2JtICLUUR1lwKf1UaaAaL6M0v744gqvVpaQHASuBp4"; // Keep your real ANON KEY here
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
);

// 2. Helper Function: Display Messages
function displayMessage(msg, isError = false) {
  const msgBox = document.getElementById("messageBox");
  if (!msgBox) return;
  msgBox.textContent = msg;
  msgBox.style.color = isError ? "#dc2626" : "#16a34a";
}

// 3. Handle Registration
async function handleRegister(event) {
  event.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const name = document.getElementById("name").value;
  const role = document.getElementById("role").value;

  displayMessage("Creating your account...", false);

  try {
    const { data: authData, error: authError } =
      await supabaseClient.auth.signUp({
        email: email,
        password: password,
      });
    if (authError) throw authError;

    const { error: profileError } = await supabaseClient
      .from("profiles")
      .insert([
        {
          id: authData.user.id,
          name: name,
          role: role,
        },
      ]);
    if (profileError) throw profileError;

    displayMessage("Registration successful! Redirecting to login...", false);
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
  } catch (error) {
    displayMessage(error.message, true);
  }
}

// 4. Handle Hybrid Login (Passwords for Patients, OTP for Staff)
async function handleLogin(e) {
  // 1. Stop the form from refreshing the page
  e.preventDefault();

  // 2. Grab the email and password (now required for EVERYONE)
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  // 3. Find out which tab is currently selected
  let role = "patient";
  const activeTab = document.querySelector(".tab-btn.active");
  if (activeTab) {
    role = activeTab.innerText.toLowerCase().trim();
  }

  console.log("Attempting to log in as a:", role);

  // 4. Update the button text
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn.innerText;
  submitBtn.innerText = "Authenticating...";
  submitBtn.disabled = true;

  try {
    // 5. EVERYONE logs in with a password now
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) throw error;

    // 6. Send them to the correct dashboard based on their tab!
    if (role === "doctor") {
      window.location.href = "doctor.html";
    } else if (role === "hospital") {
      window.location.href = "hospital.html";
    } else {
      window.location.href = "patient.html"; // Default fallback
    }
  } catch (error) {
    // 7. Handle any errors (wrong password, missing email, etc.)
    console.error("Login failed:", error.message);

    const messageBox = document.getElementById("messageBox");
    if (messageBox) {
      messageBox.innerText = error.message;
      messageBox.style.color = "red";
    } else {
      alert("Login Error: " + error.message);
    }
  } finally {
    // 8. Reset the button
    submitBtn.innerText = originalBtnText;
    submitBtn.disabled = false;
  }
}
// 5. Verify the 6-Digit OTP Code (For Staff Only)
async function handleOtpVerification() {
  const email = document.getElementById("email").value;
  const token = document.getElementById("otpCode").value.trim();
  const verifyBtn = document.getElementById("verifyBtn");

  if (!token || token.length !== 6) {
    displayMessage("Please enter the complete 6-digit code.", true);
    return;
  }

  verifyBtn.innerText = "Verifying...";
  verifyBtn.disabled = true;
  displayMessage("Verifying secure code...", false);

  try {
    const { data, error } = await supabaseClient.auth.verifyOtp({
      email: email,
      token: token,
      type: "email",
    });
    if (error) throw error;

    // Verify they are logging into the correct portal
    const { data: profile, error: profileError } = await supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", data.session.user.id)
      .single();
    if (profileError) throw profileError;

    if (profile.role !== window.currentRole) {
      await supabaseClient.auth.signOut();
      throw new Error(
        `Unauthorized. This account is registered as a ${profile.role}.`,
      );
    }

    displayMessage("Authentication verified! Entering vault...", false);
    redirectBasedOnRole(profile.role);
  } catch (error) {
    displayMessage(error.message, true);
    verifyBtn.innerText = "Verify & Enter Vault";
    verifyBtn.disabled = false;
  }
}

// 6. Handle Routing Based on Role
function redirectBasedOnRole(role) {
  setTimeout(() => {
    switch (role) {
      case "patient":
        window.location.href = "patient.html";
        break;
      case "doctor":
        window.location.href = "doctor.html";
        break;
      case "hospital":
        window.location.href = "hospital.html";
        break;
      default:
        displayMessage("Error: Unknown user role.", true);
    }
  }, 1000);
}

// 7. Handle Global Dashboard Logout
async function handleLogout() {
  try {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
    window.location.href = "login.html";
  } catch (error) {
    console.error("Logout failed:", error.message);
  }
}

// 8. Initialize Event Listeners
// 8. Initialize Event Listeners
function init() {
  const path = window.location.pathname;

  // Bind Registration
  if (path.includes("register.html")) {
    const registerForm = document.getElementById("registerForm");
    if (registerForm) registerForm.addEventListener("submit", handleRegister);
  }

  // Bind Login & OTP UI
  if (path.includes("login.html")) {
    const loginForm = document.getElementById("loginForm");
    const verifyBtn = document.getElementById("verifyBtn");

    if (loginForm) loginForm.addEventListener("submit", handleLogin);
    if (verifyBtn) verifyBtn.addEventListener("click", handleOtpVerification);
  }

  // --- NEW AGGRESSIVE LOGOUT LOGIC ---
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      logoutBtn.innerText = "Logging out...";

      try {
        // 1. Tell Supabase to kill the session on the server
        await supabaseClient.auth.signOut();
      } catch (error) {
        console.error("Supabase logout error:", error.message);
      } finally {
        // 2. Forcefully nuke the local browser storage just to be safe
        localStorage.clear();
        sessionStorage.clear();

        // 3. Kick them back to the login screen
        window.location.href = "login.html";
      }
    });
  }
}

// Wait for DOM to load
document.addEventListener("DOMContentLoaded", init);

// QUICK CONNECTION TEST
async function testConnection() {
  console.log("Testing Supabase connection...");
  try {
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .limit(1);
    if (error) throw error;
    console.log("✅ SUCCESS! Connected to Supabase.");
  } catch (error) {
    console.error("❌ FAILED TO CONNECT:", error.message);
  }
}
testConnection();
