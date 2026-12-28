import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Booking } from './models.js';

const { MONGODB_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET) throw new Error('Set MONGODB_URI and JWT_SECRET in server/.env');

const app = express();
app.use(cors(), express.json());

const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const session = (user) => ({
  token: jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' }),
  user: { id: user.id, name: user.name, role: user.role },
});
const auth = (req, res, next) => {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again' });
  }
};

app.post('/api/register', async (req, res) => {
  const { name, email, password, role, service } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 8) fail(400, 'Password needs at least 8 characters');
  if (role === 'provider' && !service?.trim()) fail(400, 'Providers must enter a service');
  const user = await User.create({ name, email, role, service, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') fail(400, 'Enter email and password');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) fail(401, 'Wrong email or password');
  res.json(session(user));
});

app.get('/api/providers', async (req, res) => {
  const [providers, ratings] = await Promise.all([
    User.find({ role: 'provider' }).select('name service').lean(),
    Booking.aggregate([{ $match: { rating: { $exists: true } } }, { $group: { _id: '$provider', avg: { $avg: '$rating' } } }]),
  ]);
  res.json(providers.map((p) => ({ ...p, rating: ratings.find((r) => r._id.equals(p._id))?.avg })));
});

app.get('/api/bookings', auth, async (req, res) => {
  res.json(await Booking.find({ [req.user.role]: req.user.id }).populate('customer provider', 'name service').sort('-createdAt'));
});

app.post('/api/bookings', auth, async (req, res) => {
  if (req.user.role !== 'customer') fail(403, 'Only customers can book');
  const { provider, date, details } = req.body ?? {};
  if (!mongoose.isValidObjectId(provider) || !(await User.exists({ _id: provider, role: 'provider' }))) fail(404, 'Provider not found');
  if (!(new Date(date) > new Date())) fail(400, 'Choose a future date');
  res.status(201).json(await Booking.create({ customer: req.user.id, provider, date, details }));
});

app.patch('/api/bookings/:id', auth, async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, [req.user.role]: req.user.id });
  if (!booking) fail(404, 'Booking not found');
  const { status, rating } = req.body ?? {};
  if (req.user.role === 'provider') {
    const allowed = { requested: ['accepted', 'rejected'], accepted: ['completed'] };
    if (!allowed[booking.status]?.includes(status)) fail(400, 'That status change is not allowed');
    booking.status = status;
  } else {
    if (booking.status !== 'completed' || booking.rating) fail(400, 'You can rate a completed booking once');
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) fail(400, 'Rating must be 1 to 5');
    const ratedBooking = await Booking.findOneAndUpdate(
      { _id: booking._id, customer: req.user.id, status: 'completed', rating: { $exists: false } },
      { $set: { rating } },
      { new: true, runValidators: true },
    );
    if (!ratedBooking) fail(400, 'You can rate a completed booking once');
    return res.json(ratedBooking);
  }
  res.json(await booking.save());
});

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  let status = err.status ?? 500;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) return res.status(409).json({ error: 'That email is already registered' });
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : err.message });
});

await mongoose.connect(MONGODB_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
