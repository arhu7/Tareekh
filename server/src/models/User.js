import mongoose from "mongoose";
import { hashPassword, verifyPassword, needsRehash, BCRYPT_HASH } from "../lib/password.js";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
      match: /^[a-zA-Z0-9_]+$/,
    },
    // Only ever a bcrypt hash, never the password. Not returned by queries
    // unless asked for explicitly with .select("+passwordHash").
    passwordHash: { type: String, required: true, select: false, match: BCRYPT_HASH },
  },
  { timestamps: true }
);

userSchema.methods.checkPassword = function (password) {
  return verifyPassword(password, this.passwordHash);
};

// Re-hashes with the current cost factor after a successful sign-in, if needed.
userSchema.methods.upgradeHash = async function (password) {
  if (!needsRehash(this.passwordHash)) return;
  this.passwordHash = await hashPassword(password);
  await this.save();
};

userSchema.statics.hashPassword = hashPassword;

userSchema.methods.toJSON = function () {
  return { id: this._id, username: this.username, createdAt: this.createdAt };
};

export default mongoose.model("User", userSchema);
