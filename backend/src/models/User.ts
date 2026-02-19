import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, unique: true, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, default: "buyer" }
  },
  { timestamps: true, versionKey: false }
);

export const User = mongoose.model("User", UserSchema);
