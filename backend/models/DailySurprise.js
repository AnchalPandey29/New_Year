const mongoose = require('mongoose');

const DailySurpriseSchema = new mongoose.Schema({
  date: { type: String, required: true },
  type: {
    type: String,
    enum: ['message', 'challenge', 'hint', 'reward', 'memory', 'question'],
    required: true
  },
  content: { type: String, required: true },
  reward_coins: { type: Number, default: 0 },
  is_claimed: { type: Boolean, default: false },
  claimed_by: [String]
}, { timestamps: true });

module.exports = mongoose.model('DailySurprise', DailySurpriseSchema);
