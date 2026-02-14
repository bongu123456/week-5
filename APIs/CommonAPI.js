import exp from 'express'
import bcrypt from 'bcrypt'
import { authenticate, register } from '../services/authService.js'
import { UserModel } from '../models/UserModel.js'

export const commonRoute = exp.Router()


// Login (Public Route)

commonRoute.post('/login', async (req, res) => {
  try {
    // get user credentials from request body
    const userCred = req.body

    // authenticate user
    const { token, user } = await authenticate(userCred)

    // store token in http-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false   // use true in production (HTTPS)
    })

    // send response
    res.status(200).json({
      message: 'login success',
      payload: user
    })
  } catch (error) {
    res.status(401).json({
      message: 'login failed',
      error: error.message
    })
  }
})


// Logout
commonRoute.get('/logout', (req, res) => {
  // clear token cookie
  res.clearCookie('token', {
    httpOnly: true,
    secure: false,
    sameSite: 'lax'
  })

  res.status(200).json({
    message: 'logged out successfully'
  })
})


// Change password (Protected / Common)
commonRoute.put('/change-password', async (req, res) => {
  try {
    // get fields from request body
    const { email, currentPassword, newPassword } = req.body

    // validate input
    if (!email || !currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'Missing fields'
      })
    }

    // find user by email
    const user = await UserModel.findOne({ email })

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    // compare current password
    const isMatch = await bcrypt.compare(currentPassword, user.password)

    if (!isMatch) {
      return res.status(401).json({
        message: 'Incorrect current password'
      })
    }

    // hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    // update password
    user.password = hashedPassword
    await user.save()

    // send response
    res.status(200).json({
      message: 'Password updated successfully'
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({
      message: 'Error changing password',
      error: error.message
    })
  }
})