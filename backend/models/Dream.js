const mongoose = require('mongoose');

const DreamSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  status: {
    type: String,
    enum: ['planned', 'in_progress', 'achieved'],
    default: 'planned'
  },
  target_date: String,
  completed_date: String,
  completion_reflection: String,
  notes: [{
    text: String,
    date: Date
  }],
  created_by: String
}, { timestamps: true });

module.exports = mongoose.model('Dream', DreamSchema);
