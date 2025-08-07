// Dashboard specific functionality
const bookings = [] // Declare bookings variable
const currentUser = {} // Declare currentUser variable

// Check authentication on dashboard load
document.addEventListener("DOMContentLoaded", () => {
  if (!checkAuthentication()) {
    window.location.href = "login.html"
    return
  }

  if (window.location.pathname.includes("dashboard")) {
    initializeDashboard()
    initializeInteractiveElements()
  }
})

function checkAuthentication() {
  const authToken = localStorage.getItem("homeease_auth_token")
  const userData = localStorage.getItem("homeease_user")

  if (!authToken || !userData) {
    return false
  }

  const user = JSON.parse(userData)
  if (!user.subscription || user.subscription.status !== "active") {
    showNotification("Please purchase a subscription to access the dashboard.", "error")
    setTimeout(() => {
      window.location.href = "index.html#plans"
    }, 2000)
    return false
  }

  return true
}

function initializeDashboard() {
  updateDashboardStats()
  updateBookingsList()
  updateSubscriptionInfo()
  updateServiceHistory()
  updateUserProfile()
}

// Tab functionality
function showTab(tabName) {
  // Hide all tab contents
  document.querySelectorAll(".tab-content").forEach((tab) => {
    tab.classList.remove("active")
  })

  // Remove active class from all tab buttons
  document.querySelectorAll(".tab-button").forEach((button) => {
    button.classList.remove("active")
  })

  // Show selected tab
  const selectedTab = document.getElementById(tabName)
  if (selectedTab) {
    selectedTab.classList.add("active")
  }

  // Add active class to clicked button
  event.target.classList.add("active")
}

// Update dashboard statistics
function updateDashboardStats() {
  const totalBookings = bookings.length
  const pendingServices = bookings.filter((b) => b.status === "pending").length
  const completedServices = bookings.filter((b) => b.status === "completed").length

  document.getElementById("totalBookings").textContent = totalBookings
  document.getElementById("pendingServices").textContent = pendingServices
  document.getElementById("completedServices").textContent = completedServices
}

// Update bookings list
function updateBookingsList() {
  const bookingsList = document.querySelector(".bookings-list")
  if (!bookingsList) return

  bookingsList.innerHTML = ""

  bookings.forEach((booking) => {
    const bookingCard = createBookingCard(booking)
    bookingsList.appendChild(bookingCard)
  })
}

// Create booking card element
function createBookingCard(booking) {
  const card = document.createElement("div")
  card.className = `booking-card ${booking.status}`

  card.innerHTML = `
        <div class="booking-header">
            <h3>${booking.service}</h3>
            <span class="status ${booking.status}">${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</span>
        </div>
        <div class="booking-details">
            <p><i class="fas fa-calendar"></i> ${formatDate(booking.date)}</p>
            <p><i class="fas fa-clock"></i> ${booking.time}</p>
            <p><i class="fas fa-user"></i> Technician: ${booking.technician}</p>
            ${booking.notes ? `<p><i class="fas fa-note-sticky"></i> ${booking.notes}</p>` : ""}
        </div>
        <div class="booking-actions">
            ${getBookingActions(booking)}
        </div>
    `

  return card
}

// Get booking actions based on status
function getBookingActions(booking) {
  switch (booking.status) {
    case "pending":
      return `
                <button class="btn btn-outline btn-sm" onclick="rescheduleBooking(${booking.id})">Reschedule</button>
                <button class="btn btn-danger btn-sm" onclick="cancelBooking(${booking.id})">Cancel</button>
            `
    case "confirmed":
      return `
                <button class="btn btn-outline btn-sm" onclick="viewBookingDetails(${booking.id})">View Details</button>
                <button class="btn btn-secondary btn-sm" onclick="contactTechnician(${booking.id})">Contact Technician</button>
            `
    case "completed":
      return `
                <button class="btn btn-outline btn-sm" onclick="rateService(${booking.id})">Rate Service</button>
                <button class="btn btn-secondary btn-sm" onclick="rebookService(${booking.id})">Book Again</button>
            `
    default:
      return ""
  }
}

// Booking action functions
function rescheduleBooking(bookingId) {
  const booking = bookings.find((b) => b.id === bookingId)
  if (!booking) return

  // Create interactive reschedule modal
  const modal = document.createElement("div")
  modal.className = "modal interactive-modal"
  modal.style.display = "block"
  modal.innerHTML = `
    <div class="modal-content">
      <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
      <h2><i class="fas fa-calendar-alt"></i> Reschedule Service</h2>
      <div class="reschedule-content">
        <div class="current-booking">
          <h4>Current Booking:</h4>
          <p><strong>${booking.service}</strong></p>
          <p><i class="fas fa-calendar"></i> ${formatDate(booking.date)}</p>
          <p><i class="fas fa-clock"></i> ${booking.time}</p>
        </div>
        
        <form onsubmit="submitReschedule(event, ${bookingId}, this.parentElement.parentElement.parentElement)">
          <div class="form-group">
            <label>New Date</label>
            <input type="date" id="newDate" required min="${new Date().toISOString().split("T")[0]}">
          </div>
          <div class="form-group">
            <label>New Time</label>
            <select id="newTime" required>
              <option value="">Select Time</option>
              <option value="morning">Morning (9 AM - 12 PM)</option>
              <option value="afternoon">Afternoon (12 PM - 4 PM)</option>
              <option value="evening">Evening (4 PM - 7 PM)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Reason for Reschedule</label>
            <textarea id="rescheduleReason" rows="3" placeholder="Optional: Let us know why you're rescheduling"></textarea>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" onclick="this.closest('.modal').remove()">Cancel</button>
            <button type="submit" class="btn btn-primary">
              <i class="fas fa-check"></i> Confirm Reschedule
            </button>
          </div>
        </form>
      </div>
    </div>
  `

  document.body.appendChild(modal)
}

function submitReschedule(event, bookingId, modal) {
  event.preventDefault()

  const newDate = document.getElementById("newDate").value
  const newTime = document.getElementById("newTime").value
  const reason = document.getElementById("rescheduleReason").value

  const submitBtn = event.target.querySelector('button[type="submit"]')
  const originalText = submitBtn.innerHTML
  submitBtn.innerHTML = '<span class="spinner"></span>Rescheduling...'
  submitBtn.disabled = true

  setTimeout(() => {
    const booking = bookings.find((b) => b.id === bookingId)
    if (booking) {
      booking.date = newDate
      booking.time = getTimeSlot(newTime)
      booking.rescheduleReason = reason

      updateBookingsList()
      saveData()
    }

    modal.remove()
    showNotification("Booking rescheduled successfully!", "success")
  }, 2000)
}

function cancelBooking(bookingId) {
  if (confirm("Are you sure you want to cancel this booking?")) {
    const bookingIndex = bookings.findIndex((b) => b.id === bookingId)
    if (bookingIndex !== -1) {
      bookings.splice(bookingIndex, 1)
      updateDashboardStats()
      updateBookingsList()
      showNotification("Booking cancelled successfully.", "success")
      saveData()
    }
  }
}

function viewBookingDetails(bookingId) {
  const booking = bookings.find((b) => b.id === bookingId)
  if (!booking) return

  const modal = document.createElement("div")
  modal.className = "modal"
  modal.style.display = "block"
  modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>Booking Details</h2>
            <div class="booking-details-content">
                <p><strong>Service:</strong> ${booking.service}</p>
                <p><strong>Date:</strong> ${formatDate(booking.date)}</p>
                <p><strong>Time:</strong> ${booking.time}</p>
                <p><strong>Status:</strong> ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</p>
                <p><strong>Technician:</strong> ${booking.technician}</p>
                ${booking.notes ? `<p><strong>Notes:</strong> ${booking.notes}</p>` : ""}
                <p><strong>Booking ID:</strong> #HE${booking.id.toString().padStart(4, "0")}</p>
            </div>
        </div>
    `

  document.body.appendChild(modal)
}

function contactTechnician(bookingId) {
  const booking = bookings.find((b) => b.id === bookingId)
  if (!booking) return

  showNotification(`Contact feature would connect you with ${booking.technician}. Phone: +977-98XXXXXXXX`, "info")
}

function rateService(bookingId) {
  const booking = bookings.find((b) => b.id === bookingId)
  if (!booking) return

  const modal = document.createElement("div")
  modal.className = "modal"
  modal.style.display = "block"
  modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>Rate Your Service</h2>
            <div class="rating-content">
                <p><strong>Service:</strong> ${booking.service}</p>
                <p><strong>Technician:</strong> ${booking.technician}</p>
                <div class="rating-stars">
                    <span class="star" data-rating="1">★</span>
                    <span class="star" data-rating="2">★</span>
                    <span class="star" data-rating="3">★</span>
                    <span class="star" data-rating="4">★</span>
                    <span class="star" data-rating="5">★</span>
                </div>
                <textarea placeholder="Write your review..." rows="4" style="width: 100%; margin: 20px 0; padding: 10px; border: 1px solid #ddd; border-radius: 5px;"></textarea>
                <button class="btn btn-primary" onclick="submitRating(${bookingId}, this.parentElement.parentElement.parentElement)">Submit Rating</button>
            </div>
        </div>
    `

  document.body.appendChild(modal)

  // Add rating functionality
  const stars = modal.querySelectorAll(".star")
  stars.forEach((star) => {
    star.addEventListener("click", function () {
      const rating = Number.parseInt(this.dataset.rating)
      stars.forEach((s, index) => {
        s.style.color = index < rating ? "#ffc107" : "#ddd"
      })
      modal.dataset.rating = rating
    })

    star.addEventListener("mouseover", function () {
      const rating = Number.parseInt(this.dataset.rating)
      stars.forEach((s, index) => {
        s.style.color = index < rating ? "#ffc107" : "#ddd"
      })
    })
  })
}

function submitRating(bookingId, modal) {
  const rating = modal.dataset.rating
  const review = modal.querySelector("textarea").value

  if (!rating) {
    showNotification("Please select a rating.", "error")
    return
  }

  // Save rating (in real app, this would go to backend)
  const booking = bookings.find((b) => b.id === bookingId)
  if (booking) {
    booking.rating = rating
    booking.review = review
    saveData()
  }

  modal.remove()
  showNotification("Thank you for your feedback!", "success")
}

function rebookService(bookingId) {
  const booking = bookings.find((b) => b.id === bookingId)
  if (!booking) return

  // Open booking modal with pre-filled service
  rescheduleBooking(bookingId)
  showNotification("Service details pre-filled. Please select your preferred date and time.", "info")
}

// Subscription management
function updateSubscriptionInfo() {
  // This would typically fetch from backend
  const currentPlan = getFromLocalStorage("homeease_subscription") || {
    name: "Standard",
    price: 1799,
    status: "active",
    renewalDate: "2024-04-15",
  }

  document.getElementById("currentPlan").textContent = currentPlan.name
}

function upgradePlan() {
  showNotification("Redirecting to plan selection...", "info")
  setTimeout(() => {
    window.location.href = "index.html#plans"
  }, 1500)
}

function renewPlan() {
  if (confirm("Renew your current subscription for another month?")) {
    showNotification("Subscription renewed successfully!", "success")
    // Update renewal date
    const subscription = getFromLocalStorage("homeease_subscription") || {}
    const currentDate = new Date()
    currentDate.setMonth(currentDate.getMonth() + 1)
    subscription.renewalDate = currentDate.toISOString().split("T")[0]
    saveToLocalStorage("homeease_subscription", subscription)
  }
}

function cancelSubscription() {
  if (confirm("Are you sure you want to cancel your subscription? This action cannot be undone.")) {
    showNotification("Subscription cancellation request submitted. You will receive a confirmation email.", "info")
  }
}

// Service history
function updateServiceHistory() {
  const historyList = document.querySelector(".history-list")
  if (!historyList) return

  const completedBookings = bookings.filter((b) => b.status === "completed")

  historyList.innerHTML = ""

  completedBookings.forEach((booking) => {
    const historyItem = document.createElement("div")
    historyItem.className = "history-item"

    const rating = booking.rating || 4
    const cost = getServiceCost(booking.service)

    historyItem.innerHTML = `
            <div class="history-date">${formatDate(booking.date)}</div>
            <div class="history-service">${booking.service}</div>
            <div class="history-technician">${booking.technician}</div>
            <div class="history-rating">
                ${generateStarRating(rating)}
            </div>
            <div class="history-cost">${formatCurrency(cost)}</div>
        `

    historyList.appendChild(historyItem)
  })
}

function generateStarRating(rating) {
  let stars = ""
  for (let i = 1; i <= 5; i++) {
    stars += `<i class="fas fa-star${i <= rating ? "" : " far"}"></i>`
  }
  return stars
}

function getServiceCost(service) {
  const costs = {
    "AC Maintenance": 600,
    "AC Repair": 1200,
    "Refrigerator Maintenance": 500,
    "Refrigerator Repair": 1000,
    "Washing Machine Maintenance": 400,
    "Washing Machine Repair": 800,
    "Garden Setup": 1500,
    "Soil Preparation": 800,
    "Composting Setup": 600,
    "Plant Care": 400,
  }

  return costs[service] || 500
}

// Profile management
function updateUserProfile() {
  const profileForm = document.querySelector(".profile-form")
  if (!profileForm) return

  const inputs = profileForm.querySelectorAll("input, textarea")
  inputs[0].value = currentUser.name || ""
  inputs[1].value = currentUser.email || ""
  inputs[2].value = currentUser.phone || ""
  inputs[3].value = currentUser.dateOfBirth || ""
  inputs[4].value = currentUser.address || ""
  inputs[5].value = currentUser.emergencyContact || ""
}

function updateProfile(event) {
  event.preventDefault()

  const formData = new FormData(event.target)
  const inputs = event.target.querySelectorAll("input, textarea")

  // Update user data
  currentUser.name = inputs[0].value
  currentUser.email = inputs[1].value
  currentUser.phone = inputs[2].value
  currentUser.dateOfBirth = inputs[3].value
  currentUser.address = inputs[4].value
  currentUser.emergencyContact = inputs[5].value

  // Update display name
  document.getElementById("userName").textContent = currentUser.name

  // Save to localStorage
  saveData()

  showNotification("Profile updated successfully!", "success")
}

function logout() {
  if (confirm("Are you sure you want to logout?")) {
    // Clear user session data
    localStorage.removeItem("homeease_user")
    localStorage.removeItem("homeease_bookings")

    showNotification("Logging out...", "info")
    setTimeout(() => {
      window.location.href = "index.html"
    }, 1500)
  }
}

// Initialize dashboard when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  if (window.location.pathname.includes("dashboard")) {
    // Update user name in header
    if (currentUser.name) {
      const userNameElement = document.getElementById("userName")
      if (userNameElement) {
        userNameElement.textContent = currentUser.name
      }
    }
  }
})

function initializeInteractiveElements() {
  // Initialize tooltips
  initializeTooltips()

  // Initialize interactive rating
  initializeInteractiveRating()

  // Initialize click animations
  initializeClickAnimations()

  // Initialize hover effects
  initializeHoverEffects()
}

function initializeTooltips() {
  const tooltipElements = document.querySelectorAll("[data-tooltip]")

  tooltipElements.forEach((element) => {
    element.addEventListener("mouseenter", showTooltip)
    element.addEventListener("mouseleave", hideTooltip)
  })
}

function showTooltip(event) {
  const tooltip = document.createElement("div")
  tooltip.className = "tooltip"
  tooltip.textContent = event.target.getAttribute("data-tooltip")

  document.body.appendChild(tooltip)

  const rect = event.target.getBoundingClientRect()
  tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + "px"
  tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + "px"

  setTimeout(() => tooltip.classList.add("show"), 10)
}

function hideTooltip() {
  const tooltips = document.querySelectorAll(".tooltip")
  tooltips.forEach((tooltip) => {
    tooltip.classList.remove("show")
    setTimeout(() => tooltip.remove(), 300)
  })
}

function initializeInteractiveRating() {
  document.addEventListener("click", (event) => {
    if (event.target.classList.contains("interactive-star")) {
      const rating = Number.parseInt(event.target.getAttribute("data-rating"))
      const container = event.target.closest(".interactive-rating")
      const stars = container.querySelectorAll(".interactive-star")
      const feedback = container.querySelector(".rating-text")

      // Update visual rating
      stars.forEach((star, index) => {
        if (index < rating) {
          star.classList.add("active")
          star.style.color = "#ffc107"
        } else {
          star.classList.remove("active")
          star.style.color = "#ddd"
        }
      })

      // Update feedback text
      const feedbackTexts = ["Poor", "Fair", "Good", "Very Good", "Excellent"]
      feedback.textContent = feedbackTexts[rating - 1]

      // Store rating
      container.setAttribute("data-selected-rating", rating)

      // Add animation
      event.target.style.transform = "scale(1.2)"
      setTimeout(() => {
        event.target.style.transform = "scale(1)"
      }, 200)
    }
  })
}

// Declare formatDate function
function formatDate(date) {
  const options = { year: "numeric", month: "long", day: "numeric" }
  return new Date(date).toLocaleDateString(undefined, options)
}

// Declare openBookingModal function
function openBookingModal() {
  const modal = document.getElementById("bookingModal")
  if (modal) {
    modal.style.display = "block"
    document.body.style.overflow = "hidden"
  }
}

function closeBookingModal() {
  const modal = document.getElementById("bookingModal")
  if (modal) {
    modal.style.display = "none"
    document.body.style.overflow = "auto"

    // Reset form
    const form = document.getElementById("bookingForm")
    if (form) {
      form.reset()
    }
  }
}

// Declare updateSpecificServices function
function updateSpecificServices() {
  // Code to update specific services
  console.log("Specific services updated")
}

// Declare showNotification function
function showNotification(message, type) {
  // Code to show notification
  console.log(`Notification: ${message} (Type: ${type})`)
}

// Declare saveData function
function saveData() {
  // Code to save data
  console.log("Data saved")
}

// Declare getFromLocalStorage function
function getFromLocalStorage(key) {
  return JSON.parse(localStorage.getItem(key))
}

// Declare saveToLocalStorage function
function saveToLocalStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// Declare formatCurrency function
function formatCurrency(amount) {
  return `Rs ${amount}`
}

function getTimeSlot(timeValue) {
  switch (timeValue) {
    case "morning":
      return "9:00 AM - 12:00 PM"
    case "afternoon":
      return "12:00 PM - 4:00 PM"
    case "evening":
      return "4:00 PM - 7:00 PM"
    default:
      return ""
  }
}

function initializeClickAnimations() {
  document.addEventListener("click", (event) => {
    const element = event.target
    element.classList.add("clicked")
    setTimeout(() => {
      element.classList.remove("clicked")
    }, 300)
  })
}

function initializeHoverEffects() {
  const hoverElements = document.querySelectorAll(".hoverable")
  hoverElements.forEach((element) => {
    element.addEventListener("mouseenter", () => {
      element.classList.add("hovered")
    })
    element.addEventListener("mouseleave", () => {
      element.classList.remove("hovered")
    })
  })
}
