const mongoose = require('mongoose');

const UserProfileSchema = new mongoose.Schema({
  display_name: { type: String, required: true },
  avatar_url: String,
  coins: { type: Number, default: 0 },
  hearts: { type: Number, default: 0 },
  relationship_start_date: Date,
  partner_email: String,
  current_mood: {
    type: String,
    enum: ['happy', 'calm', 'playful', 'romantic', 'reflective', 'cozy']
  },
  last_active: Date,
  games_played: { type: Number, default: 0 },
  memories_created: { type: Number, default: 0 },
  streaks: {
    daily_visit: { type: Number, default: 0 },
    game_together: { type: Number, default: 0 }
  },
  achievements: [String],
  created_by: String
}, { timestamps: true });

module.exports = mongoose.model('UserProfile', UserProfileSchema);




