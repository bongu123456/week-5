import exp from 'express'
import { register } from '../services/authService.js'
import { verifyToken } from '../middleware/verifyToken.js'
import { checkAuthor } from '../middleware/checkAuthor.js'
import { UserModel } from '../models/UserModel.js'
import { ArticleModel } from '../models/ArticleModel.js'

export const userRoute = exp.Router()

// Register a new user
userRoute.post('/users', async (req, res) => {
  try {
    const userObj = req.body

    const newUser = await register({ ...userObj, role: "USER" })

    res.status(201).json({
      message: "User created successfully",
      payload: newUser
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Failed to create user", error: err.message })
  }
})

// Get all articles of a user
userRoute.get('/articles/:userId', verifyToken, async (req, res) => {
  try {
    const uid = req.params.userId

    const user = await UserModel.findById(uid)
    if (!user || user.role !== "USER") {
      return res.status(401).json({ message: "Invalid user" })
    }

    const articles = await ArticleModel.find({
      author: uid,
      isArticleActive: true
    })

    res.status(200).json({
      message: "User articles fetched successfully",
      payload: articles
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Failed to fetch articles", error: err.message })
  }
})

// Add comment to an article
userRoute.post('/comment/:articleId', verifyToken, async (req, res) => {
  try {
    const articleId = req.params.articleId
    const { comment } = req.body

    const article = await ArticleModel.findById(articleId)
    if (!article) {
      return res.status(404).json({ message: "Article not found" })
    }

    // Ensure comments array exists
    if (!article.comments) article.comments = []

    const newComment = {
      user: req.user.id,
      comment,
      createdAt: new Date()
    }

    article.comments.push(newComment)
    await article.save()

    res.status(200).json({
      message: "Comment added successfully",
      payload: article
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Failed to add comment", error: err.message })
  }
})
