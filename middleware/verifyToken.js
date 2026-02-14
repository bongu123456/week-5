import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  try {
    // get token from cookie OR Authorization header
    const token =
      req.cookies?.token ||
      req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Token missing" });
    }

    // verify & decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // IMPORTANT: must match authService payload
    req.user = {
      userid: decoded.userid,   //  FIXED
      role: decoded.role,
      email: decoded.email
    };

    next();
  } catch (err) {
    console.error("verifyToken middleware error:", err.message);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};
