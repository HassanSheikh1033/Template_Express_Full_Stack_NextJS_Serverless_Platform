import mongoose, { Document, Model, Types } from "mongoose";
import argon2 from "argon2";

interface IUser extends Document {
  _id: Types.ObjectId;
  fullname: string;
  email: string;
  password: string;
  avatar?: string;
  role: string;
  comparePassword(password: string): Promise<boolean>;
}

interface IUserModel extends Model<IUser> {
  register(
    fullname: string,
    email: string,
    password: string,
    avatar?: string
  ): Promise<IUser>;
}

const UserSchema = new mongoose.Schema<IUser>({
  fullname: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true },
  avatar: { type: String, trim: true, default: "" },
  role: { type: String, enum: ["user", "admin"], default: "user" },
});

// Hash password before saving the user
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    this.password = await argon2.hash(this.password);
    next();
  } catch (error) {
    next(new Error("Password hashing failed"));
  }
});

UserSchema.statics.register = async function (
  fullname: string,
  email: string,
  password: string,
  avatar?: string
): Promise<IUser> {
  const user = new this({ fullname, email, password, avatar });
  await user.save();
  return user;
};

UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return await argon2.verify(this.password, candidatePassword);
};

const User =
  (mongoose.models.User as IUserModel) ||
  mongoose.model<IUser, IUserModel>("User", UserSchema);
export default User;
