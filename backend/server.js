const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Load env vars
dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// MongoDB Connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/timetable_db', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB Connection Error:', error);
    process.exit(1);
  }
};

connectDB();

// ==================== MODELS ====================

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'staff'], default: 'student' },
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

// Timetable Schema
const classSchema = new mongoose.Schema({
  subject: String,
  teacher: String
}, { _id: false });

const timeSlotSchema = new mongoose.Schema({
  '9:00 - 10:00': classSchema,
  '10:00 - 11:00': classSchema,
  '11:00 - 11:15': { type: String, default: 'Break' },
  '11:15 - 12:15': classSchema,
  '12:15 - 1:15': classSchema,
  '1:15 - 2:15': { type: String, default: 'Lunch' },
  '2:15 - 3:15': classSchema,
  '3:15 - 4:15': classSchema
}, { _id: false });

const timetableSchema = new mongoose.Schema({
  Monday: timeSlotSchema,
  Tuesday: timeSlotSchema,
  Wednesday: timeSlotSchema,
  Thursday: timeSlotSchema,
  Friday: timeSlotSchema,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

timetableSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Timetable = mongoose.model('Timetable', timetableSchema);

// ==================== MIDDLEWARE ====================

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized' });
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `User role ${req.user.role} is not authorized` 
      });
    }
    next();
  };
};

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your_jwt_secret_key', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await User.create({ name, email, password, role });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isPasswordMatch = await user.comparePassword(password);
    
    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current user
app.get('/api/auth/me', protect, async (req, res) => {
  res.json(req.user);
});

// ==================== TIMETABLE ROUTES ====================

// Get timetable
app.get('/api/timetable', protect, async (req, res) => {
  try {
    let timetable = await Timetable.findOne().sort({ createdAt: -1 });
    
    if (!timetable) {
      // Create default empty timetable
      const defaultTimetable = {
        Monday: {},
        Tuesday: {},
        Wednesday: {},
        Thursday: {},
        Friday: {},
        createdBy: req.user._id
      };
      timetable = await Timetable.create(defaultTimetable);
    }
    
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Save entire timetable (staff only)
app.post('/api/timetable', protect, authorize('staff'), async (req, res) => {
  try {
    let timetable = await Timetable.findOne().sort({ createdAt: -1 });
    
    if (timetable) {
      // Update existing
      Object.assign(timetable, req.body);
      timetable.updatedAt = Date.now();
      await timetable.save();
    } else {
      // Create new
      timetable = await Timetable.create({
        ...req.body,
        createdBy: req.user._id
      });
    }
    
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update single entry (staff only)
app.put('/api/timetable/:day/:time', protect, authorize('staff'), async (req, res) => {
  try {
    const { day, time } = req.params;
    const { subject, teacher } = req.body;

    let timetable = await Timetable.findOne().sort({ createdAt: -1 });
    
    if (!timetable) {
      timetable = new Timetable({
        [day]: { [time]: { subject, teacher } },
        createdBy: req.user._id
      });
    } else {
      if (!timetable[day]) timetable[day] = {};
      timetable[day][time] = { subject, teacher };
      timetable.updatedAt = Date.now();
    }

    await timetable.save();
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete entry (staff only)
app.delete('/api/timetable/:day/:time', protect, authorize('staff'), async (req, res) => {
  try {
    const { day, time } = req.params;

    let timetable = await Timetable.findOne().sort({ createdAt: -1 });
    
    if (timetable && timetable[day] && timetable[day][time]) {
      delete timetable[day][time];
      timetable.updatedAt = Date.now();
      await timetable.save();
    }
    
    res.json({ message: 'Entry deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== CREATE DEFAULT USERS ====================
const createDefaultUsers = async () => {
  try {
    // Check if users exist
    const userCount = await User.countDocuments();
    
    if (userCount === 0) {
      console.log('Creating default users...');
      
      // Create staff user
      await User.create({
        name: 'Staff User',
        email: 'staff@test.com',
        password: 'password123',
        role: 'staff'
      });
      
      // Create student user
      await User.create({
        name: 'Student User',
        email: 'student@test.com',
        password: 'password123',
        role: 'student'
      });
      
      console.log('Default users created successfully!');
      console.log('Staff - email: staff@test.com, password: password123');
      console.log('Student - email: student@test.com, password: password123');
    }
  } catch (error) {
    console.error('Error creating default users:', error);
  }
};

// Call after database connection
setTimeout(createDefaultUsers, 2000);

// ==================== CREATE DEFAULT TIMETABLE ====================
const createDefaultTimetable = async () => {
  try {
    const timetableCount = await Timetable.countDocuments();
    
    if (timetableCount === 0) {
      console.log('Creating default timetable...');
      
      const defaultTimetable = {
        Monday: {
          '9:00 - 10:00': { subject: 'ST', teacher: 'Suganya A' },
          '10:00 - 11:00': { subject: 'CCS', teacher: 'Aruna Sree P V' },
          '11:15 - 12:15': { subject: 'SS', teacher: 'Nithya K' },
          '12:15 - 1:15': { subject: 'SS', teacher: 'Nithya K' },
          '2:15 - 3:15': { subject: 'SPM', teacher: 'Mohan A' },
          '3:15 - 4:15': { subject: 'CCS', teacher: 'Aruna Sree P V' }
        },
        Tuesday: {
          '9:00 - 10:00': { subject: 'OOAD', teacher: 'Anand H' },
          '10:00 - 11:00': { subject: 'OOAD', teacher: 'Anand H' },
          '11:15 - 12:15': { subject: 'ST', teacher: 'Suganya A' },
          '12:15 - 1:15': { subject: 'SPM', teacher: 'Mohan A' },
          '2:15 - 3:15': { subject: 'ST', teacher: 'Suganya A' },
          '3:15 - 4:15': { subject: 'SPM', teacher: 'Mohan A' }
        },
        Wednesday: {
          '9:00 - 10:00': { subject: 'ST', teacher: 'Suganya A' },
          '10:00 - 11:00': { subject: 'SPM', teacher: 'Mohan A' },
          '11:15 - 12:15': { subject: 'OOAD', teacher: 'Anand H' },
          '12:15 - 1:15': { subject: 'ST Lab', teacher: 'Suganya A' },
          '2:15 - 3:15': { subject: 'SPM', teacher: 'Mohan A' },
          '3:15 - 4:15': { subject: 'CCS', teacher: 'Aruna Sree P V' }
        },
        Thursday: {
          '9:00 - 10:00': { subject: 'SPM', teacher: 'Mohan A' },
          '10:00 - 11:00': { subject: 'CCS', teacher: 'Aruna Sree P V' },
          '11:15 - 12:15': { subject: 'SPM', teacher: 'Mohan A' },
          '12:15 - 1:15': { subject: 'OOAD Lab', teacher: 'Anand H' },
          '2:15 - 3:15': { subject: 'CCS', teacher: 'Aruna Sree P V' },
          '3:15 - 4:15': { subject: 'OOAD', teacher: 'Anand H' }
        },
        Friday: {
          '9:00 - 10:00': { subject: 'CCS', teacher: 'Aruna Sree P V' },
          '10:00 - 11:00': { subject: 'OOAD', teacher: 'Anand H' },
          '11:15 - 12:15': { subject: 'SPM Lab', teacher: 'Mohan A' },
          '12:15 - 1:15': { subject: 'SPM Lab', teacher: 'Mohan A' },
          '2:15 - 3:15': { subject: 'ST', teacher: 'Suganya A' },
          '3:15 - 4:15': { subject: 'OOAD', teacher: 'Anand H' }
        }
      };
      
      // Get first user as creator
      const user = await User.findOne();
      if (user) {
        defaultTimetable.createdBy = user._id;
      }
      
      await Timetable.create(defaultTimetable);
      console.log('Default timetable created successfully!');
    }
  } catch (error) {
    console.error('Error creating default timetable:', error);
  }
};

// Call after users are created
setTimeout(createDefaultTimetable, 3000);

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});