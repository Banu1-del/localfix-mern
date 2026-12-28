import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['customer', 'provider'], default: 'customer' },
  service: { type: String, trim: true },
}));

export const Booking = model('Booking', new Schema({
  customer: ref('User'),
  provider: ref('User'),
  date: { type: Date, required: true },
  details: { type: String, required: true, trim: true, maxlength: 500 },
  status: { type: String, enum: ['requested', 'accepted', 'rejected', 'completed'], default: 'requested' },
  rating: { type: Number, min: 1, max: 5 },
}, { timestamps: true }));
