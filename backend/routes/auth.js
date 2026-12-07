import { Router } from 'express';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import { generateToken } from '../utils/jwt.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/register - Register customer or provider
router.post('/register', async (req, res) => {
  const { name, email, password, phone, role, address, area, city,
          inviteCode, cnic, category, experience, bio, serviceArea } = req.body;

  // Check if user already exists
  if (await User.findOne({ email })) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  // Admin requires invite code
  if (role === 'admin') {
    if (inviteCode !== process.env.ADMIN_INVITE_CODE) {
      return res.status(403).json({ error: 'Invalid admin invite code' });
    }
  }

  // Create user
  const user = await User.create({
    name, email, password, phone,
    role: role || 'customer',
    address, area, city
  });

  // If registering as provider, create provider profile
  if (role === 'provider') {
    await Provider.create({
      user: user._id,
      cnic: cnic || '',
      category: category || 'other',
      experience: experience || 0,
      bio,
      serviceArea: serviceArea || [],
    });
  }

  const token = generateToken(user._id);
  res.status(201).json({ token, user });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  if (!user.isActive) return res.status(403).json({ error: 'Account deactivated' });

  const token = generateToken(user._id);

  // If provider, include provider profile
  let providerProfile = null;
  if (user.role === 'provider') {
    providerProfile = await Provider.findOne({ user: user._id });
  }

  res.json({ token, user, providerProfile });
});

// GET /api/auth/me - Get current user
router.get('/me', protect, async (req, res) => {
  let providerProfile = null;
  if (req.user.role === 'provider') {
    providerProfile = await Provider.findOne({ user: req.user._id });
  }
  res.json({ user: req.user, providerProfile });
});

export default router;
