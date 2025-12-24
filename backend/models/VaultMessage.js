const mongoose = require('mongoose');

const VaultMessageSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: String,
  content_type: {
    type: String,
    enum: ['text', 'audio', 'video', 'image']
  },
  media_url: String,
  unlock_date: { type: String, required: true },
  unlock_trigger: {
    type: String,
    enum: ['date', 'anniversary', 'new_year', 'random'],
    required: true
  },
  is_unlocked: { type: Boolean, default: false },
  unlocked_at: Date,
  sender: String
}, { timestamps: true });

module.exports = mongoose.model('VaultMessage', VaultMessageSchema);
