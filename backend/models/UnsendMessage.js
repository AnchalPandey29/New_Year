const mongoose = require('mongoose');

const UnsaidMessageSchema = new mongoose.Schema({
  content: { type: String, required: true },
  type: {
    type: String,
    enum: ['confession', 'apology', 'gratitude', 'fear'],
    required: true
  },
  is_locked: { type: Boolean, default: true },
  reveal_date: String,
  is_revealed: { type: Boolean, default: false },
  author: String
}, { timestamps: true });

module.exports = mongoose.model('UnsaidMessage', UnsaidMessageSchema);
