const mongoose = require('mongoose');

const treasureTrailSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  steps: [
    {
      type: { type: String, enum: ['riddle','game','question','reflection'], required: true },
      content: String,
      answer: String,
      hint: String,
      is_completed: Boolean
    }
  ],
  reward_type: { type: String, enum: ['coins','letter','audio','video','memory'] },
  reward_amount: Number,
  reward_content: String,
  is_completed: { type: Boolean, default: false },
  completed_by: [String],
  year: Number,
  difficulty: { type: String, enum: ['easy','medium','hard'] }
});

module.exports = mongoose.model('TreasureTrail', treasureTrailSchema);
