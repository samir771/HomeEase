// Global variables
let currentUser = {
  name: "John Doe",
  email: "john.doe@email.com",
  phone: "+977-9800000000",
  address: "Kathmandu, Nepal",
}

let bookings = [
  {
    id: 1,
    service: "AC Maintenance",
    date: "2024-03-15",
    time: "10:00 AM - 12:00 PM",
    status: "pending",
    technician: "Assigned Soon",
  },
  {
    id: 2,
    service: "Garden Setup",
    date: "2024-03-18",
    time: "2:00 PM - 5:00 PM",
    status: "confirmed",
    technician: "Ram Sharma",
  },
  {
    id: 3,
    service: "Washing Machine Repair",
    date: "2024-03-10",
    time: "11:00 AM - 1:00 PM",
    status: "completed",
    technician: "Shyam Thapa",
  },
]

// Service options
const serviceOptions = {
  maintenance: [
    "AC Maintenance",
    "AC Repair",
    "Refrigerator Maintenance",
    "Refrigerator Repair",
    "Washing Machine Maintenance",
    "Washing Machine Repair",
    "General Home Maintenance",
    "Emergency Repair",
  ],
  gardening: [
    "Garden Setup",
    "Soil Preparation",
    "Composting Setup",
    "Plant Care",
    "Seasonal Planning",
    "Terrace Gardening",
    "Kitchen Gardening",
    "Garden Maintenance",
  ],
}

// DOM Content Loaded
document.addEventListener("DOMContentLoaded", () => {
  // Initialize navigation
  initializeNavigation()

  // Initialize service type change handler
  const serviceTypeSelect = document.getElementById("serviceType")
  if (serviceTypeSelect) {
    serviceTypeSelect.addEventListener("change", updateSpecificServices)
  }

  // Set minimum date for booking
  const dateInput = document.getElementById("preferredDate")
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0]
    dateInput.min = today
  }

  // Initialize smooth scrolling
  initializeSmoothScrolling()

  // Initialize animations
  initializeAnimations()

  // Initialize hero animations
  initializeHeroAnimations()

  // Set initial styles for floating icons
  const floatingIcons = document.querySelectorAll(".floating-icon")
  floatingIcons.forEach((icon) => {
    icon.style.opacity = "0"
    icon.style.transform = "scale(0.5)"
    icon.style.transition = "all 0.5s ease"
  })

  initializeParallax()
})

// Navigation functions
function initializeNavigation() {
  const hamburger = document.querySelector(".hamburger")
  const navMenu = document.querySelector(".nav-menu")

  if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
      navMenu.classList.toggle("active")
    })

    // Close menu when clicking on a link
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("active")
      })
    })
  }
}

// Smooth scrolling
function initializeSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault()
      const target = document.querySelector(this.getAttribute("href"))
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }
    })
  })
}

// Scroll to section function
function scrollToSection(sectionId) {
  const section = document.getElementById(sectionId)
  if (section) {
    section.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }
}

// Animation initialization
function initializeAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("fade-in")
      }
    })
  }, observerOptions)

  // Observe elements for animation
  document.querySelectorAll(".service-card, .plan-card, .stat-card").forEach((el) => {
    observer.observe(el)
  })
}

// Modal functions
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

// Close modal when clicking outside
window.addEventListener("click", (event) => {
  const modal = document.getElementById("bookingModal")
  if (event.target === modal) {
    closeBookingModal()
  }
})

// Service selection functions
function selectService(serviceType) {
  // If on dashboard page, redirect to main page first
  if (window.location.pathname.includes("dashboard")) {
    window.location.href = `index.html#services`
    return
  }

  openBookingModal()
  const serviceTypeSelect = document.getElementById("serviceType")
  if (serviceTypeSelect) {
    serviceTypeSelect.value = serviceType
    updateSpecificServices()
  }
}

function selectPlan(planType) {
  // Store selected plan
  localStorage.setItem("selectedPlan", planType)

  // Show success message
  showNotification(
    `${planType.charAt(0).toUpperCase() + planType.slice(1)} plan selected! Redirecting to dashboard...`,
    "success",
  )

  // Redirect to dashboard
  setTimeout(() => {
    window.location.href = "dashboard.html"
  }, 2000)
}

// Update specific services based on service type
function updateSpecificServices() {
  const serviceType = document.getElementById("serviceType").value
  const specificServiceSelect = document.getElementById("specificService")

  if (!specificServiceSelect) return

  // Clear existing options
  specificServiceSelect.innerHTML = '<option value="">Select Specific Service</option>'

  if (serviceType && serviceOptions[serviceType]) {
    serviceOptions[serviceType].forEach((service) => {
      const option = document.createElement("option")
      option.value = service.toLowerCase().replace(/\s+/g, "-")
      option.textContent = service
      specificServiceSelect.appendChild(option)
    })
  }
}

// Form submission functions
function submitBooking(event) {
  event.preventDefault()

  const formData = new FormData(event.target)

  // Get form values
  const bookingData = {
    serviceType: document.getElementById("serviceType").value,
    specificService: document.getElementById("specificService").value,
    preferredDate: document.getElementById("preferredDate").value,
    preferredTime: document.getElementById("preferredTime").value,
    customerName: document.getElementById("customerName")?.value || currentUser.name,
    customerPhone: document.getElementById("customerPhone")?.value || currentUser.phone,
    customerAddress: document.getElementById("customerAddress")?.value || currentUser.address,
    additionalNotes: document.getElementById("additionalNotes").value,
  }

  // Validate required fields
  if (
    !bookingData.serviceType ||
    !bookingData.specificService ||
    !bookingData.preferredDate ||
    !bookingData.preferredTime
  ) {
    showNotification("Please fill in all required fields.", "error")
    return
  }

  // Show loading state
  const submitBtn = event.target.querySelector('button[type="submit"]')
  const originalText = submitBtn.textContent
  submitBtn.innerHTML = '<span class="spinner"></span>Booking...'
  submitBtn.disabled = true

  // Simulate API call
  setTimeout(() => {
    // Create new booking
    const newBooking = {
      id: bookings.length + 1,
      service: bookingData.specificService.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
      date: bookingData.preferredDate,
      time: getTimeSlot(bookingData.preferredTime),
      status: "pending",
      technician: "Assigned Soon",
      notes: bookingData.additionalNotes,
    }

    bookings.unshift(newBooking)

    // Reset form and close modal
    submitBtn.innerHTML = originalText
    submitBtn.disabled = false
    closeBookingModal()

    // Show success message
    showNotification("Booking submitted successfully! We will contact you soon.", "success")

    // Update dashboard if on dashboard page
    if (window.location.pathname.includes("dashboard")) {
      updateDashboardStats()
      updateBookingsList()
    }
  }, 2000)
}

function submitContactForm(event) {
  event.preventDefault()

  const form = event.target
  const submitBtn = form.querySelector('button[type="submit"]')
  const originalText = submitBtn.textContent

  // Show loading state
  submitBtn.innerHTML = '<span class="spinner"></span>Sending...'
  submitBtn.disabled = true

  // Simulate form submission
  setTimeout(() => {
    submitBtn.innerHTML = originalText
    submitBtn.disabled = false
    form.reset()
    showNotification("Message sent successfully! We will get back to you soon.", "success")
  }, 2000)
}

// Utility functions
function getTimeSlot(timeValue) {
  const timeSlots = {
    morning: "9:00 AM - 12:00 PM",
    afternoon: "12:00 PM - 4:00 PM",
    evening: "4:00 PM - 7:00 PM",
  }
  return timeSlots[timeValue] || timeValue
}

function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div")
  notification.className = `notification notification-${type}`
  notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `

  // Add notification styles if not already added
  if (!document.querySelector("#notification-styles")) {
    const styles = document.createElement("style")
    styles.id = "notification-styles"
    styles.textContent = `
            .notification {
                position: fixed;
                top: 90px;
                right: 20px;
                z-index: 3000;
                max-width: 400px;
                border-radius: 5px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                animation: slideIn 0.3s ease-out;
            }
            
            .notification-success {
                background: #d4edda;
                border: 1px solid #c3e6cb;
                color: #155724;
            }
            
            .notification-error {
                background: #f8d7da;
                border: 1px solid #f5c6cb;
                color: #721c24;
            }
            
            .notification-info {
                background: #d1ecf1;
                border: 1px solid #bee5eb;
                color: #0c5460;
            }
            
            .notification-content {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 15px;
            }
            
            .notification-close {
                background: none;
                border: none;
                font-size: 1.2rem;
                cursor: pointer;
                margin-left: 10px;
                opacity: 0.7;
            }
            
            .notification-close:hover {
                opacity: 1;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `
    document.head.appendChild(styles)
  }

  // Add to page
  document.body.appendChild(notification)

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove()
    }
  }, 5000)
}

// Format date for display
function formatDate(dateString) {
  const options = { year: "numeric", month: "long", day: "numeric" }
  return new Date(dateString).toLocaleDateString("en-US", options)
}

// Format currency
function formatCurrency(amount) {
  return `₹${amount.toLocaleString()}`
}

// Local storage functions
function saveToLocalStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (error) {
    console.error("Error saving to localStorage:", error)
  }
}

function getFromLocalStorage(key) {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  } catch (error) {
    console.error("Error reading from localStorage:", error)
    return null
  }
}

// Initialize data from localStorage
function initializeData() {
  const savedBookings = getFromLocalStorage("homeease_bookings")
  if (savedBookings) {
    bookings = savedBookings
  }

  const savedUser = getFromLocalStorage("homeease_user")
  if (savedUser) {
    currentUser = savedUser
  }
}

// Save data to localStorage
function saveData() {
  saveToLocalStorage("homeease_bookings", bookings)
  saveToLocalStorage("homeease_user", currentUser)
}

// Initialize data when script loads
initializeData()

// Save data before page unload
window.addEventListener("beforeunload", saveData)

// Handle navigation between pages
function navigateToPage(page, section = "") {
  if (section) {
    window.location.href = `${page}#${section}`
  } else {
    window.location.href = page
  }
}

// Handle hash navigation on page load
window.addEventListener("load", () => {
  if (window.location.hash) {
    setTimeout(() => {
      const element = document.querySelector(window.location.hash)
      if (element) {
        element.scrollIntoView({ behavior: "smooth" })
      }
    }, 100)
  }
})

// Export functions for use in other scripts
window.HomeEase = {
  openBookingModal,
  closeBookingModal,
  selectService,
  selectPlan,
  submitBooking,
  submitContactForm,
  showNotification,
  scrollToSection,
  formatDate,
  formatCurrency,
  currentUser,
  bookings,
}

// Dashboard update functions
function updateDashboardStats() {
  // Placeholder for updating dashboard stats
  console.log("Updating dashboard stats...")
}

function updateBookingsList() {
  // Placeholder for updating bookings list
  console.log("Updating bookings list...")
}

// Counter Animation for Hero Stats
function animateCounters() {
  const counters = document.querySelectorAll(".stat-number")

  counters.forEach((counter) => {
    const target = Number.parseInt(counter.getAttribute("data-target"))
    const increment = target / 100
    let current = 0

    const updateCounter = () => {
      if (current < target) {
        current += increment
        counter.textContent = Math.ceil(current)
        setTimeout(updateCounter, 20)
      } else {
        counter.textContent = target + "+"
      }
    }

    updateCounter()
  })
}

// Intersection Observer for Hero Animations
function initializeHeroAnimations() {
  const heroSection = document.querySelector(".hero")

  if (heroSection) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Start counter animation when hero comes into view
            setTimeout(() => {
              animateCounters()
            }, 1500)

            // Add additional entrance animations
            const floatingIcons = document.querySelectorAll(".floating-icon")
            floatingIcons.forEach((icon, index) => {
              setTimeout(() => {
                icon.style.opacity = "1"
                icon.style.transform = "scale(1)"
              }, index * 200)
            })

            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.3 },
    )

    observer.observe(heroSection)
  }
}

// Parallax effect for hero background
function initializeParallax() {
  window.addEventListener("scroll", () => {
    const scrolled = window.pageYOffset
    const parallaxElements = document.querySelectorAll(".floating-icon")

    parallaxElements.forEach((element, index) => {
      const speed = 0.5 + index * 0.1
      const yPos = -(scrolled * speed)
      element.style.transform += ` translateY(${yPos}px)`
    })
  })
}
