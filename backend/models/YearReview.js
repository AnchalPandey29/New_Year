const mongoose = require('mongoose');

const YearReviewSchema = new mongoose.Schema(
  {
    year: {
      type: Number,
      required: true,
      unique: true
    },

    love_memories_count: {
      type: Number,
      default: 0
    },
    fun_memories_count: {
      type: Number,
      default: 0
    },
    fight_memories_count: {
      type: Number,
      default: 0
    },
    growth_memories_count: {
      type: Number,
      default: 0
    },

    top_quotes: [String],
    dreams_achieved: [String],

    games_played: {
      type: Number,
      default: 0
    },
    coins_earned: {
      type: Number,
      default: 0
    },

    final_letter: {
      type: String
    },

    highlights: [
      {
        memory_id: String,
        title: String,
        date: String
      }
    ],

    is_archived: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('YearReview', YearReviewSchema);
