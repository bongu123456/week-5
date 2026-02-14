import express from 'express'
import { connect } from 'mongoose'
import { config } from 'dotenv'
import cookieParser from 'cookie-parser'
import { userRoute } from './APIs/UserAPI.js'
import { authorRoute } from './APIs/AuthorAPI.js'
import { adminRoute } from './APIs/AdminAPI.js'
import { commonRoute } from './APIs/CommonAPI.js'

// Load environment variables
config()

// Create Express app
const app = express()

// Global Middlewares

// Parse cookies
app.use(cookieParser())

// Parse JSON request body
app.use(express.json())

// Parse URL-encoded bodies (optional, if using forms)
app.use(express.urlencoded({ extended: true }))


// Route Middlewares

app.use('/user-api', userRoute)
app.use('/author-api', authorRoute)
app.use('/admin-api', adminRoute)
app.use('/common-api', commonRoute)


// Invalid Path Middleware

app.use((req, res, next) => {
  res.status(404).json({
    message: `${req.originalUrl} is an invalid path`
  })
})

// Global Error Handling Middleware

app.use((err, req, res, next) => {
  console.error('Error:', err.stack || err.message)
  res.status(500).json({
    message: 'Internal Server Error',
    reason: err.message
  })
})


// Database Connection & Server Start

const startServer = async () => {
  try {
    await connect(process.env.DB_URL)
    console.log('DB connection successful')

    const port = process.env.PORT || 4000
    app.listen(port, () => {
      console.log(`Server started on port ${port}`)
    })
  } catch (err) {
    console.error('Error connecting to DB:', err.message)
    process.exit(1)
  }
}

startServer()
