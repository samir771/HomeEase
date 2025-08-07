// Authentication state management
let currentUser = null
let isAuthenticated = false

// Initialize authentication on page load
document.addEventListener("DOMContentLoaded", () => {
  checkAuthStatus()
  initializePasswordStrength()
  initializePhoneValidation()
  initializePasswordMatch()
  initializeEmailValidation()
  initializePasswordToggle()
})

// Check if user is authenticated
function checkAuthStatus() {
  const userData = localStorage.getItem("homeease_user")
  const authToken = localStorage.getItem("homeease_auth_token")

  if (userData && authToken) {
    currentUser = JSON.parse(userData)
    isAuthenticated = true

    // Redirect to dashboard if already logged in and on login/signup page
    if (window.location.pathname.includes("login.html") || window.location.pathname.includes("signup.html")) {
      window.location.href = "dashboard.html"
    }
  } else {
    // Redirect to login if trying to access dashboard without authentication
    if (window.location.pathname.includes("dashboard.html")) {
      window.location.href = "login.html"
    }
  }
}

// Handle manual login
async function handleLogin(event) {
  event.preventDefault()

  const email = document.getElementById("email").value
  const password = document.getElementById("password").value
  const rememberMe = document.getElementById("rememberMe").checked

  // Validate email format (.com only)
  if (!email.toLowerCase().endsWith(".com")) {
    showBrowserNotification("Please enter a valid .com email address.", "error")
    return
  }

  // Show loading state
  const submitBtn = event.target.querySelector('button[type="submit"]')
  const originalText = submitBtn.innerHTML
  submitBtn.innerHTML = '<span class="spinner"></span>Signing In...'
  submitBtn.disabled = true

  try {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Check credentials (in real app, this would be server-side)
    const storedUsers = JSON.parse(localStorage.getItem("homeease_users") || "[]")
    const user = storedUsers.find((u) => u.email === email && u.password === password)

    if (user) {
      // Check if user has active subscription
      if (!user.subscription || user.subscription.status !== "active") {
        throw new Error("Please purchase a subscription to access the dashboard.")
      }

      // Successful login
      const authToken = generateAuthToken()
      localStorage.setItem("homeease_auth_token", authToken)
      localStorage.setItem("homeease_user", JSON.stringify(user))

      if (rememberMe) {
        localStorage.setItem("homeease_remember", "true")
      }

      showBrowserNotification("Login successful! Redirecting to dashboard...", "success")

      setTimeout(() => {
        window.location.href = "dashboard.html"
      }, 1500)
    } else {
      throw new Error("Invalid email or password.")
    }
  } catch (error) {
    showBrowserNotification(error.message, "error")
    submitBtn.innerHTML = originalText
    submitBtn.disabled = false
  }
}

// Handle manual signup
async function handleSignup(event) {
  event.preventDefault()

  const formData = new FormData(event.target)
  const userData = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: document.getElementById("countryCode").value + document.getElementById("phone").value,
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    address: formData.get("address"),
    newsletter: document.getElementById("newsletter").checked,
  }

  // Validate email format (.com only)
  if (!userData.email.toLowerCase().endsWith(".com")) {
    showBrowserNotification("Please enter a valid .com email address.", "error")
    return
  }

  // Validate phone number (10 digits only)
  const phoneNumber = document.getElementById("phone").value
  if (!/^\d{10}$/.test(phoneNumber)) {
    showBrowserNotification("Please enter exactly 10 digits for phone number.", "error")
    return
  }

  // Validate passwords match
  if (userData.password !== userData.confirmPassword) {
    showBrowserNotification("Passwords do not match!", "error")
    return
  }

  // Validate password strength
  if (!isPasswordStrong(userData.password)) {
    showBrowserNotification("Please choose a stronger password!", "error")
    return
  }

  const submitBtn = event.target.querySelector('button[type="submit"]')
  const originalText = submitBtn.innerHTML
  submitBtn.innerHTML = '<span class="spinner"></span>Creating Account...'
  submitBtn.disabled = true

  try {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2500))

    // Check if email already exists
    const storedUsers = JSON.parse(localStorage.getItem("homeease_users") || "[]")
    if (storedUsers.find((u) => u.email === userData.email)) {
      throw new Error("An account with this email already exists.")
    }

    // Create new user
    const newUser = {
      id: Date.now(),
      name: `${userData.firstName} ${userData.lastName}`,
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      phone: userData.phone,
      password: userData.password, // In real app, this would be hashed
      address: userData.address,
      newsletter: userData.newsletter,
      createdAt: new Date().toISOString(),
      subscription: null, // No subscription initially
      bookings: [],
    }

    // Save user
    storedUsers.push(newUser)
    localStorage.setItem("homeease_users", JSON.stringify(storedUsers))

    // Send signup notification email (simulated)
    await sendSignupNotification(newUser)

    // Show success notification with user details
    showSignupSuccessNotification(newUser)

    setTimeout(() => {
      window.location.href = "login.html"
    }, 3000)
  } catch (error) {
    showBrowserNotification(error.message, "error")
    submitBtn.innerHTML = originalText
    submitBtn.disabled = false
  }
}

// Send signup notification email (simulated)
async function sendSignupNotification(user) {
  // Simulate email sending
  console.log(`Sending signup notification to ${user.email}`)
  // In real implementation, this would call your email service API
  return new Promise((resolve) => setTimeout(resolve, 1000))
}

// Show signup success notification
function showSignupSuccessNotification(user) {
  const notification = document.createElement("div")
  notification.className = "signup-success-notification"
  notification.innerHTML = `
    <div class="notification-header">
      <i class="fas fa-check-circle"></i>
      <h3>Account Created Successfully!</h3>
    </div>
    <div class="notification-body">
      <p><strong>Welcome, ${user.name}!</strong></p>
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Phone:</strong> ${user.phone}</p>
      <p><strong>Address:</strong> ${user.address}</p>
      <p>A confirmation email has been sent to your email address.</p>
      <p><strong>Please login to continue and choose a subscription plan.</strong></p>
    </div>
    <button onclick="this.parentElement.remove()" class="notification-close">
      <i class="fas fa-times"></i>
    </button>
  `

  document.body.appendChild(notification)

  // Auto remove after 10 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove()
    }
  }, 10000)
}

// Social login functions
async function loginWithGoogle() {
  showBrowserNotification("Redirecting to Google...", "info")
  // Simulate social login
  setTimeout(() => {
    simulateSocialLogin("Google", "user@gmail.com", "Google User")
  }, 1500)
}

async function loginWithGithub() {
  showBrowserNotification("Redirecting to GitHub...", "info")
  setTimeout(() => {
    simulateSocialLogin("GitHub", "user@github.com", "GitHub User")
  }, 1500)
}

async function loginWithFacebook() {
  showBrowserNotification("Redirecting to Facebook...", "info")
  setTimeout(() => {
    simulateSocialLogin("Facebook", "user@facebook.com", "Facebook User")
  }, 1500)
}

async function loginWithTwitter() {
  showBrowserNotification("Redirecting to Twitter...", "info")
  setTimeout(() => {
    simulateSocialLogin("Twitter", "user@twitter.com", "Twitter User")
  }, 1500)
}

// Simulate social login - redirect to dashboard with active subscription
function simulateSocialLogin(provider, email, name) {
  const user = {
    id: Date.now(),
    name: name,
    email: email,
    provider: provider,
    subscription: {
      plan: "standard",
      status: "active",
      renewalDate: "2024-04-15",
    },
    bookings: [],
  }

  const authToken = generateAuthToken()
  localStorage.setItem("homeease_auth_token", authToken)
  localStorage.setItem("homeease_user", JSON.stringify(user))

  showBrowserNotification(`Successfully signed in with ${provider}!`, "success")

  setTimeout(() => {
    window.location.href = "dashboard.html"
  }, 1500)
}

// Social signup functions - redirect to plans page
async function signupWithGoogle() {
  showBrowserNotification("Redirecting to Google...", "info")
  setTimeout(() => {
    simulateSocialSignup("Google", "newuser@gmail.com", "New Google User")
  }, 1500)
}

async function signupWithGithub() {
  showBrowserNotification("Redirecting to GitHub...", "info")
  setTimeout(() => {
    simulateSocialSignup("GitHub", "newuser@github.com", "New GitHub User")
  }, 1500)
}

function simulateSocialSignup(provider, email, name) {
  const user = {
    id: Date.now(),
    name: name,
    email: email,
    provider: provider,
    subscription: null, // No subscription initially
    bookings: [],
  }

  // Save user to users list
  const storedUsers = JSON.parse(localStorage.getItem("homeease_users") || "[]")
  storedUsers.push(user)
  localStorage.setItem("homeease_users", JSON.stringify(storedUsers))

  showBrowserNotification(`Account created with ${provider}! Please choose a subscription plan.`, "success")

  setTimeout(() => {
    window.location.href = "index.html#plans"
  }, 2000)
}

// Password utilities
function togglePassword(inputId) {
  const input = document.getElementById(inputId)
  const toggle = input.parentElement.querySelector(".password-toggle")
  const icon = toggle.querySelector("i")

  if (input.type === "password") {
    input.type = "text"
    icon.classList.remove("fa-eye")
    icon.classList.add("fa-eye-slash")
  } else {
    input.type = "password"
    icon.classList.remove("fa-eye-slash")
    icon.classList.add("fa-eye")
  }
}

// Initialize password toggle visibility
function initializePasswordToggle() {
  const passwordInputs = document.querySelectorAll('input[type="password"]')

  passwordInputs.forEach((input) => {
    const toggle = input.parentElement.querySelector(".password-toggle")
    if (toggle) {
      // Hide toggle initially
      toggle.classList.remove("show")

      // Show/hide toggle based on input content
      input.addEventListener("input", function () {
        if (this.value.length > 0) {
          toggle.classList.add("show")
        } else {
          toggle.classList.remove("show")
        }
      })

      // Hide toggle when focus moves to other fields
      input.addEventListener("blur", function () {
        setTimeout(() => {
          if (this.value.length === 0) {
            toggle.classList.remove("show")
          }
        }, 100)
      })
    }
  })
}

function initializePasswordStrength() {
  const passwordInput = document.getElementById("signupPassword")
  if (passwordInput) {
    passwordInput.addEventListener("input", updatePasswordStrength)
  }
}

function initializePasswordMatch() {
  const confirmPasswordInput = document.getElementById("confirmPassword")
  if (confirmPasswordInput) {
    confirmPasswordInput.addEventListener("input", checkPasswordMatch)
  }
}

function checkPasswordMatch() {
  const password = document.getElementById("signupPassword").value
  const confirmPassword = document.getElementById("confirmPassword").value
  const matchIndicator = document.getElementById("passwordMatch")

  if (confirmPassword.length > 0) {
    if (password === confirmPassword) {
      matchIndicator.innerHTML = '<i class="fas fa-check"></i> Passwords match'
      matchIndicator.className = "password-match match"
    } else {
      matchIndicator.innerHTML = '<i class="fas fa-times"></i> Passwords do not match'
      matchIndicator.className = "password-match no-match"
    }
  } else {
    matchIndicator.innerHTML = ""
    matchIndicator.className = "password-match"
  }
}

function updatePasswordStrength() {
  const password = document.getElementById("signupPassword").value
  const strengthFill = document.querySelector(".strength-fill")
  const strengthLevel = document.getElementById("strengthLevel")
  const indicators = document.querySelectorAll(".strength-indicator")

  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^a-zA-Z0-9]/.test(password),
  }

  let score = 0
  let metRequirements = 0

  // Update indicators
  indicators.forEach((indicator) => {
    const type = indicator.getAttribute("data-type")
    if (requirements[type]) {
      indicator.classList.add("met")
      metRequirements++
    } else {
      indicator.classList.remove("met")
    }
  })

  // Calculate score
  score = metRequirements

  // Update strength bar and level with gradual progression
  let level = "Weak"
  let className = "weak"

  if (score >= 5) {
    level = "Very Strong"
    className = "very-strong"
  } else if (score >= 4) {
    level = "Strong"
    className = "strong"
  } else if (score >= 3) {
    level = "Medium"
    className = "medium"
  } else if (score >= 2) {
    level = "Fair"
    className = "fair"
  }

  strengthFill.className = `strength-fill ${className}`
  strengthLevel.textContent = level
  strengthLevel.className = className
}

function calculatePasswordStrength(password) {
  let score = 0

  if (password.length >= 8) score++
  if (password.match(/[a-z]/)) score++
  if (password.match(/[A-Z]/)) score++
  if (password.match(/[0-9]/)) score++
  if (password.match(/[^a-zA-Z0-9]/)) score++

  const levels = [
    { level: "weak", text: "Weak password" },
    { level: "weak", text: "Weak password" },
    { level: "fair", text: "Fair password" },
    { level: "medium", text: "Medium password" },
    { level: "strong", text: "Strong password" },
    { level: "very-strong", text: "Very strong password" },
  ]

  return levels[score] || levels[0]
}

function isPasswordStrong(password) {
  const strength = calculatePasswordStrength(password)
  return ["medium", "strong", "very-strong"].includes(strength.level)
}

// Phone validation
function initializePhoneValidation() {
  const phoneInput = document.getElementById("phone")
  if (phoneInput) {
    phoneInput.addEventListener("input", function (e) {
      // Remove any non-digit characters
      this.value = this.value.replace(/\D/g, "")

      // Limit to 10 digits
      if (this.value.length > 10) {
        this.value = this.value.slice(0, 10)
      }
    })

    phoneInput.addEventListener("keypress", (e) => {
      // Only allow digits
      if (!/\d/.test(e.key) && !["Backspace", "Delete", "Tab", "Enter"].includes(e.key)) {
        e.preventDefault()
      }
    })
  }
}

// Email validation
function initializeEmailValidation() {
  const emailInputs = document.querySelectorAll('input[type="email"]')
  emailInputs.forEach((input) => {
    input.addEventListener("blur", function () {
      if (this.value && !this.value.toLowerCase().endsWith(".com")) {
        showBrowserNotification("Please enter a valid .com email address.", "error")
        this.focus()
      }
    })
  })
}

// Forgot password
function showForgotPassword() {
  document.getElementById("forgotPasswordModal").style.display = "block"
}

function closeForgotPassword() {
  document.getElementById("forgotPasswordModal").style.display = "none"
}

async function handleForgotPassword(event) {
  event.preventDefault()

  const email = document.getElementById("resetEmail").value

  if (!email.toLowerCase().endsWith(".com")) {
    showBrowserNotification("Please enter a valid .com email address.", "error")
    return
  }

  const submitBtn = event.target.querySelector('button[type="submit"]')
  const originalText = submitBtn.textContent

  submitBtn.innerHTML = '<span class="spinner"></span>Sending...'
  submitBtn.disabled = true

  // Simulate sending reset email
  setTimeout(() => {
    submitBtn.textContent = originalText
    submitBtn.disabled = false
    closeForgotPassword()
    showBrowserNotification("Password reset link sent to your email!", "success")
  }, 2000)
}

// Browser notification system
function showBrowserNotification(message, type = "info") {
  // Remove existing notifications
  const existingNotifications = document.querySelectorAll(".browser-notification")
  existingNotifications.forEach((notification) => notification.remove())

  // Create notification element
  const notification = document.createElement("div")
  notification.className = `browser-notification notification-${type}`

  const icon =
    type === "success"
      ? "fa-check-circle"
      : type === "error"
        ? "fa-exclamation-circle"
        : type === "warning"
          ? "fa-exclamation-triangle"
          : "fa-info-circle"

  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas ${icon}"></i>
      <span class="notification-message">${message}</span>
      <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `

  // Add to page
  document.body.appendChild(notification)

  // Show notification
  setTimeout(() => notification.classList.add("show"), 100)

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.classList.remove("show")
      setTimeout(() => notification.remove(), 300)
    }
  }, 5000)
}

// Utility functions
function generateAuthToken() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

function showTerms() {
  showBrowserNotification("Terms of Service would open here in a real application.", "info")
}

function showPrivacy() {
  showBrowserNotification("Privacy Policy would open here in a real application.", "info")
}

// Logout function
function logout() {
  if (confirm("Are you sure you want to logout?")) {
    localStorage.removeItem("homeease_auth_token")
    localStorage.removeItem("homeease_user")
    localStorage.removeItem("homeease_remember")

    showBrowserNotification("Logging out...", "info")

    setTimeout(() => {
      window.location.href = "login.html"
    }, 1500)
  }
}

// Export functions for global use
window.handleLogin = handleLogin
window.handleSignup = handleSignup
window.loginWithGoogle = loginWithGoogle
window.loginWithGithub = loginWithGithub
window.loginWithFacebook = loginWithFacebook
window.loginWithTwitter = loginWithTwitter
window.signupWithGoogle = signupWithGoogle
window.signupWithGithub = signupWithGithub
window.togglePassword = togglePassword
window.showForgotPassword = showForgotPassword
window.closeForgotPassword = closeForgotPassword
window.handleForgotPassword = handleForgotPassword
window.showTerms = showTerms
window.showPrivacy = showPrivacy
window.logout = logout
