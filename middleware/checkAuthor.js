import { UserModel } from "../models/UserModel.js";

export const checkAuthor = async (req, res, next) => {
  try {
    const author = await UserModel.findById(req.user.id);
//verify author
    if (!author) return res.status(401).json({ message: "Author not found" });
    if (author.role !== "AUTHOR") return res.status(403).json({ message: "User is not an author" });
    if (!author.isActive) return res.status(403).json({ message: "Author account inactive" });

    req.author = author; // optional
    next();
  } catch (err) {
    console.error("checkAuthor middleware error:", err);
    res.status(500).json({ message: "Internal server error", reason: err.message });
  }
};
