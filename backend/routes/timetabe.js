const express = require('express');
const router = express.Router();
const Timetable = require('../models/Timetable');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/timetable
router.get('/', protect, async (req, res) => {
  try {
    // Get the latest timetable
    let timetable = await Timetable.findOne().sort({ createdAt: -1 });
    
    if (!timetable) {
      // Create default timetable if none exists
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

// @route   POST /api/timetable
router.post('/', protect, authorize('staff'), async (req, res) => {
  try {
    // Check if timetable exists
    let timetable = await Timetable.findOne().sort({ createdAt: -1 });
    
    if (timetable) {
      // Update existing
      timetable.set(req.body);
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

// @route   PUT /api/timetable/:day/:time
router.put('/:day/:time', protect, authorize('staff'), async (req, res) => {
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

// @route   DELETE /api/timetable/:day/:time
router.delete('/:day/:time', protect, authorize('staff'), async (req, res) => {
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

module.exports = router;