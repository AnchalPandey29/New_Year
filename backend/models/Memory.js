const mongoose = require('mongoose');

const memorySchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  category: { type: String, enum: ['love','fun','fight','growth'], required: true },
  description: String,
  reflection: String,
  media_url: String,
  media_type: { type: String, enum: ['image','video','audio','none'], default: 'none' },
  year: Number,
  is_locked: { type: Boolean, default: false },
  unlock_type: { type: String, enum: ['coins','time','game','none'], default: 'none' },
  unlock_cost: { type: Number, default: 0 },
  unlock_date: Date,
  from_dream: { type: Boolean, default: false },
  tags: [String],
  created_by: String
});

module.exports = mongoose.model('Memory', memorySchema);
