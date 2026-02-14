import exp from 'express'
import { UserModel } from '../models/UserModel.js'
import { register, authenticate } from '../services/authService.js'

export const adminRoute = exp.Router()

// Block a user (admin-protected)
adminRoute.put('/block/:userId', async (req, res) => {
  try {
    const uid = req.params.userId

    const updatedUser = await UserModel.findByIdAndUpdate(
      uid,
      { isActive: false },
      { new: true }
    )

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" })
    }

    res.status(200).json({ message: "User blocked successfully", payload: updatedUser })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Failed to block user", error: err.message })
  }
})

// Unblock a user (admin-protected)
adminRoute.put('/unblock/:userId', async (req, res) => {
  try {
    const uid = req.params.userId

    const updatedUser = await UserModel.findByIdAndUpdate(
      uid,
      { isActive: true },
      { new: true }
    )

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" })
    }

    res.status(200).json({ message: "User unblocked successfully", payload: updatedUser })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Failed to unblock user", error: err.message })
  }
})
