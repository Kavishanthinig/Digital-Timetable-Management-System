const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true
  },
  teacher: {
    type: String,
    required: true
  }
});

const daySchema = new mongoose.Schema({
  '9:00 - 10:00': classSchema,
  '10:00 - 11:00': classSchema,
  '11:00 - 11:15': { type: String, default: 'Break' },
  '11:15 - 12:15': classSchema,
  '12:15 - 1:15': classSchema,
  '1:15 - 2:15': { type: String, default: 'Lunch' },
  '2:15 - 3:15': classSchema,
  '3:15 - 4:15': classSchema
});

const timetableSchema = new mongoose.Schema({
  Monday: daySchema,
  Tuesday: daySchema,
  Wednesday: daySchema,
  Thursday: daySchema,
  Friday: daySchema,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

timetableSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Timetable', timetableSchema);