import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models.js';

await mongoose.connect(process.env.MONGODB_URI);
const password = await bcrypt.hash('password123', 10);
for (const u of [
  { name: 'John', email: 'john@example.com', role: 'customer' },
  { name: 'Marcus', email: 'marcus@example.com', role: 'provider', service: 'Plumbing' },
  { name: 'Elena', email: 'elena@example.com', role: 'provider', service: 'Electrical' },
]) await User.updateOne({ email: u.email }, { ...u, password }, { upsert: true });
console.log('Seeded demo users');
await mongoose.disconnect();
