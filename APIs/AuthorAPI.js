import exp from "express";
import { register, authenticate } from "../services/authService.js";
import { UserModel } from "../models/UserModel.js";
import { ArticleModel } from "../models/ArticleModel.js";
import { verifyToken } from "../middleware/verifyToken.js";
import { checkAuthor } from "../middleware/checkAuthor.js";

export const authorRoute = exp.Router();


// Register Author

authorRoute.post("/users", async (req, res) => {
  try {
    const userObj = req.body;
    const existingUser = await UserModel.findOne({ email: userObj.email });
    if (existingUser) return res.status(400).json({ message: "Email already registered" });

    const newUser = await register({ ...userObj, role: "AUTHOR" });
    res.status(201).json({ message: "Author created", payload: newUser });
  } catch (err) {
    res.status(500).json({ message: "Failed to create author", error: err.message });
  }
});

// Author Login

authorRoute.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const { token, user } = await authenticate({ email, password });

    // Send token in cookie
    res.cookie("token", token, { httpOnly: true, sameSite: "lax", secure: false });
    res.status(200).json({ message: "Login success", payload: user });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});


// Create Article

authorRoute.post("/articles", verifyToken, checkAuthor, async (req, res) => {
  try {
    const { title, category, content } = req.body;

    const newArticle = new ArticleModel({
      author: req.user.id,
      title,
      category,
      content
    });

    const createdArticle = await newArticle.save();
    res.status(201).json({ message: "Article created", payload: createdArticle });
  } catch (err) {
    res.status(500).json({ message: "Failed to create article", error: err.message });
  }
});


// Get all articles of logged-in author

authorRoute.get("/articles", verifyToken, checkAuthor, async (req, res) => {
  try {
    const articles = await ArticleModel.find({ author: req.user.id, isArticleActive: true });
    res.status(200).json({ message: "Articles fetched", payload: articles });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch articles", error: err.message });
  }
});

// Update Article

authorRoute.put("/articles/:articleId", verifyToken, checkAuthor, async (req, res) => {
  try {
    const { articleId } = req.params;
    const { title, category, content } = req.body;

    const article = await ArticleModel.findOne({ _id: articleId, author: req.user.id });
    if (!article) return res.status(404).json({ message: "Article not found" });

    article.title = title || article.title;
    article.category = category || article.category;
    article.content = content || article.content;

    await article.save();
    res.status(200).json({ message: "Article updated", payload: article });
  } catch (err) {
    res.status(500).json({ message: "Failed to update article", error: err.message });
  }
});


// Soft Delete Article

authorRoute.delete("/articles/:articleId", verifyToken, checkAuthor, async (req, res) => {
  try {
    const { articleId } = req.params;
    const article = await ArticleModel.findOne({ _id: articleId, author: req.user.id });
    if (!article) return res.status(404).json({ message: "Article not found" });

    article.isArticleActive = false;
    await article.save();

    res.status(200).json({ message: "Article soft-deleted", payload: article });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete article", error: err.message });
  }
});
