// Backend Integration Guide for HomeEase
// This file shows how to connect frontend to MySQL database

// 1. Install required packages
// npm install express mysql2 bcryptjs jsonwebtoken cors dotenv nodemailer express-rate-limit helmet

// 2. Environment variables (.env file)
/*
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=homeease_db
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
FRONTEND_URL=http://localhost:3000
*/

// 3. Database connection (db.js)
const mysql = require("mysql2/promise")

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
}

const pool = mysql.createPool(dbConfig)

// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection()
    console.log("Database connected successfully")
    connection.release()
  } catch (error) {
    console.error("Database connection failed:", error)
  }
}

// 4. Authentication middleware (auth.js)
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const { pool } = require("./db")

// Generate JWT token
function generateToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  })
}

// Verify JWT token
async function verifyToken(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1]

    if (!token) {
      return res.status(401).json({ error: "Access token required" })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Check if token exists in database
    const [tokenRows] = await pool.execute("SELECT * FROM auth_tokens WHERE token = ? AND expires_at > NOW()", [token])

    if (tokenRows.length === 0) {
      return res.status(401).json({ error: "Invalid or expired token" })
    }

    // Get user details
    const [userRows] = await pool.execute(
      'SELECT id, first_name, last_name, email, phone FROM users WHERE id = ? AND status = "active"',
      [decoded.userId],
    )

    if (userRows.length === 0) {
      return res.status(401).json({ error: "User not found or inactive" })
    }

    req.user = userRows[0]
    next()
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" })
  }
}

// Hash password
async function hashPassword(password) {
  return await bcrypt.hash(password, 12)
}

// Compare password
async function comparePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword)
}

// 5. User registration endpoint (routes/auth.js)
const rateLimit = require("express-rate-limit")
const { sendWelcomeEmail } = require("../email")

const router = require("express").Router()

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: "Too many authentication attempts, please try again later.",
})

// User registration
router.post("/register", authLimiter, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, address, newsletter } = req.body

    // Validate input
    if (!firstName || !lastName || !email || !phone || !password || !address) {
      return res.status(400).json({ error: "All fields are required" })
    }

    // Validate email format (.com only)
    if (!email.toLowerCase().endsWith(".com")) {
      return res.status(400).json({ error: "Only .com email addresses are allowed" })
    }

    // Validate phone number (10 digits)
    const phoneNumber = phone.replace(/^\+\d{1,3}/, "") // Remove country code
    if (!/^\d{10}$/.test(phoneNumber)) {
      return res.status(400).json({ error: "Phone number must be exactly 10 digits" })
    }

    // Check if user already exists
    const [existingUsers] = await pool.execute("SELECT id FROM users WHERE email = ? OR phone = ?", [email, phone])

    if (existingUsers.length > 0) {
      return res.status(409).json({ error: "User with this email or phone already exists" })
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Insert user
    const [result] = await pool.execute(
      `INSERT INTO users (first_name, last_name, email, phone, password_hash, address, newsletter_subscribed) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [firstName, lastName, email, phone, passwordHash, address, newsletter || false],
    )

    const userId = result.insertId

    // Generate auth token
    const token = generateToken(userId)
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

    // Store token in database
    await pool.execute("INSERT INTO auth_tokens (user_id, token, token_type, expires_at) VALUES (?, ?, ?, ?)", [
      userId,
      token,
      "access",
      expiresAt,
    ])

    // Send welcome email
    await sendWelcomeEmail(email, firstName)

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: userId,
        name: `${firstName} ${lastName}`,
        email,
        phone,
      },
      token,
    })
  } catch (error) {
    console.error("Registration error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// User login
router.post("/login", authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }

    // Find user
    const [users] = await pool.execute(
      'SELECT id, first_name, last_name, email, phone, password_hash FROM users WHERE email = ? AND status = "active"',
      [email],
    )

    if (users.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" })
    }

    const user = users[0]

    // Verify password
    const isValidPassword = await comparePassword(password, user.password_hash)
    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid email or password" })
    }

    // Check if user has active subscription
    const [subscriptions] = await pool.execute(
      'SELECT * FROM subscriptions WHERE user_id = ? AND status = "active" AND end_date > CURDATE()',
      [user.id],
    )

    if (subscriptions.length === 0) {
      return res.status(403).json({ error: "Please purchase a subscription to access the dashboard" })
    }

    // Generate auth token
    const token = generateToken(user.id)
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

    // Store token in database
    await pool.execute("INSERT INTO auth_tokens (user_id, token, token_type, expires_at) VALUES (?, ?, ?, ?)", [
      user.id,
      token,
      "access",
      expiresAt,
    ])

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        phone: user.phone,
      },
      token,
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

module.exports = router

// 6. Email service (email.js)
const nodemailer = require("nodemailer")

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

async function sendWelcomeEmail(email, firstName) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Welcome to HomeEase!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #4caf50, #45a049); padding: 30px; text-align: center; color: white;">
          <h1>Welcome to HomeEase!</h1>
          <p>Your home care journey starts here</p>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2>Hello ${firstName}!</h2>
          <p>Thank you for joining HomeEase. Your account has been created successfully.</p>
          <p>To get started:</p>
          <ol>
            <li>Choose a subscription plan that fits your needs</li>
            <li>Book your first service</li>
            <li>Enjoy professional home maintenance and gardening services</li>
          </ol>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/login.html" 
               style="background: #4caf50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Login to Dashboard
            </a>
          </div>
          <p>If you have any questions, feel free to contact our support team.</p>
          <p>Best regards,<br>The HomeEase Team</p>
        </div>
      </div>
    `,
  }

  try {
    await transporter.sendMail(mailOptions)
    console.log("Welcome email sent successfully")
  } catch (error) {
    console.error("Error sending welcome email:", error)
  }
}

module.exports = { sendWelcomeEmail }

// 7. Main server file (server.js)
const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
require("dotenv").config()

const { testConnection } = require("./db")
const authRoutes = require("./routes/auth")

const app = express()
const PORT = process.env.PORT || 3000

// Security middleware
app.use(helmet())
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
)

// Body parsing middleware
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true }))

// Routes
app.use("/api/auth", authRoutes)

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("Unhandled error:", error)
  res.status(500).json({ error: "Internal server error" })
})

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`)
  await testConnection()
})

// 8. Frontend API integration (api.js)
class HomeEaseAPI {
  constructor() {
    this.baseURL = "http://localhost:3000/api"
    this.token = localStorage.getItem("homeease_auth_token")
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    }

    if (this.token) {
      config.headers.Authorization = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Request failed")
      }

      return data
    } catch (error) {
      console.error("API request failed:", error)
      throw error
    }
  }

  async register(userData) {
    const response = await this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    })

    if (response.token) {
      this.token = response.token
      localStorage.setItem("homeease_auth_token", response.token)
      localStorage.setItem("homeease_user", JSON.stringify(response.user))
    }

    return response
  }

  async login(credentials) {
    const response = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    })

    if (response.token) {
      this.token = response.token
      localStorage.setItem("homeease_auth_token", response.token)
      localStorage.setItem("homeease_user", JSON.stringify(response.user))
    }

    return response
  }

  logout() {
    this.token = null
    localStorage.removeItem("homeease_auth_token")
    localStorage.removeItem("homeease_user")
  }
}

// Usage in your auth.js file:
const api = new HomeEaseAPI()

// Update handleLogin function
async function handleLogin(event) {
  event.preventDefault()

  const email = document.getElementById("email").value
  const password = document.getElementById("password").value

  try {
    const response = await api.login({ email, password })
    alert("Login successful! Redirecting to dashboard...")

    setTimeout(() => {
      window.location.href = "dashboard.html"
    }, 1500)
  } catch (error) {
    alert(error.message)
  }
}

// Update handleSignup function
async function handleSignup(event) {
  event.preventDefault()

  const formData = new FormData(event.target)
  const userData = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: document.getElementById("countryCode").value + document.getElementById("phone").value,
    password: formData.get("password"),
    address: formData.get("address"),
    newsletter: document.getElementById("newsletter").checked,
  }

  try {
    const response = await api.register(userData)
    alert(`User registered successfully: ${response.user.name}`)

    setTimeout(() => {
      window.location.href = "login.html"
    }, 3000)
  } catch (error) {
    alert(error.message)
  }
}
