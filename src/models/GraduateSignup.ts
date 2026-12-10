import mongoose, { Schema, model, models } from "mongoose";

export interface IGraduateSignup {
  _id: mongoose.Types.ObjectId;
  fullName: string;
  email: string;
  phone?: string;
  degree?: string;
  graduationYear?: number;
  cvFileName: string;
  cvMimeType: string;
  cvFileData: Buffer;
  createdAt: Date;
  updatedAt: Date;
}

const GraduateSignupSchema = new Schema<IGraduateSignup>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, maxlength: 40 },
    degree: { type: String, trim: true, maxlength: 160 },
    graduationYear: { type: Number, min: 1950, max: 2100 },
    cvFileName: { type: String, required: true },
    cvMimeType: { type: String, required: true },
    cvFileData: { type: Buffer, required: true },
  },
  { timestamps: true },
);

export const GraduateSignup =
  models.GraduateSignup ||
  model<IGraduateSignup>("GraduateSignup", GraduateSignupSchema);
