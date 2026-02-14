import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/UserModel.js";
import { config } from "dotenv";
config();


// Register function

export const register = async (userObj) => {
  try {
    const userDoc = new UserModel(userObj);
    await userDoc.validate();
    userDoc.password = await bcrypt.hash(userDoc.password, 10);
    const created = await userDoc.save();

    const newUserObj = created.toObject();
    delete newUserObj.password;

    return newUserObj;
  } catch (err) {
    console.error("Register Error:", err);
    throw err;
  }
};


// Authenticate function

export const authenticate = async ({ email, password }) => {
  try {
    const user = await UserModel.findOne({ email });
    if (!user) throw Object.assign(new Error("Invalid email"), { status: 401 });

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw Object.assign(new Error("Invalid password"), { status: 400 });

    if (!user.isActive) throw Object.assign(new Error("Your account is blocked"), { status: 403 });

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const userObj = user.toObject();
    delete userObj.password;

    return { token, user: userObj };
  } catch (err) {
    console.error("Authenticate Error:", err);
    throw err;
  }
};
