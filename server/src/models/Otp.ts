import mongoose, { Schema, Document } from "mongoose";

export interface IOtp extends Document {
  email?: string;
  phone?: string;
  otp: string;
  created_at: Date;
}

const OtpSchema: Schema = new Schema({
  email: { type: String },
  phone: { type: String },
  otp: { type: String, required: true },
  created_at: { type: Date, default: Date.now, expires: 300 } 
  // expires in 300 seconds (5 minutes)
});

const Otp = mongoose.model<IOtp>("Otp", OtpSchema);

export default Otp;