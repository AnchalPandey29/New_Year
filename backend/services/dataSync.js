const UserProfile = require('../models/UserProfile');
const Memory = require('../models/Memory');
const GameSession = require('../models/GameSession');
const Dream = require('../models/Dream');

exports.runFullSync = async () => {
  const memories = await Memory.find();
  for (const m of memories) {
    if (m.date) {
      m.year = new Date(m.date).getFullYear();
      await m.save();
    }
  }

  const users = await UserProfile.find();
  for (const u of users) {
    const memCount = await Memory.countDocuments({ created_by: u.created_by });
    const games = await GameSession.countDocuments({
      status: 'completed',
      players: u.created_by
    });
    u.memories_created = memCount;
    u.games_played = games;
    await u.save();
  }

  const dreams = await Dream.find({ status: 'achieved' });
  for (const d of dreams) {
    await Memory.create({
      title: `Dream Achieved: ${d.title}`,
      category: 'growth',
      date: d.completed_date
    });
  }

  return { success: true };
};
