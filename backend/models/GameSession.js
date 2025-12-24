const mongoose = require('mongoose');

const GameSessionSchema = new mongoose.Schema({
  game_type: {
    type: String,
    enum: [
      'draw_guess',
      'truth_choice',
      'love_maze',
      'story_builder',
      'quiz_battle',
      'memory_match',
      'reaction_arcade',
      'mood_mirror'
    ],
    required: true
  },
  players: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: ['waiting', 'in_progress', 'completed'],
    default: 'waiting'
  },
  current_turn: String,
  game_data: Object,
  coins_earned: {
    type: Number,
    default: 0
  },
  hearts_earned: {
    type: Number,
    default: 0
  },
  started_at: Date,
  completed_at: Date,
  saved_content: Object
}, { timestamps: true });

module.exports = mongoose.model('GameSession', GameSessionSchema);
