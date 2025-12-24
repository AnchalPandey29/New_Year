const GameSession = require('../models/GameSession');
const UserProfile = require('../models/UserProfile');
const Memory = require('../models/Memory');

/* ---------------- CREATE ---------------- */

exports.createSession = async (gameData) => {
  const session = await GameSession.create({
    game_type: gameData.game_type,
    players: gameData.players || [],
    status: 'waiting',
    game_data: gameData.initial_data || {},
    started_at: new Date()
  });

  return { success: true, session };
};

/* ---------------- JOIN ---------------- */

exports.joinSession = async (sessionId, player) => {
  const session = await GameSession.findById(sessionId);
  if (!session) throw new Error('Session not found');

  session.players = [...new Set([...session.players, player])];

  if (session.players.length >= 2) {
    session.status = 'in_progress';
  }

  await session.save();
  return { success: true };
};

/* ---------------- UPDATE ---------------- */

exports.updateSession = async (sessionId, data) => {
  await GameSession.findByIdAndUpdate(sessionId, {
    game_data: data.updated_data,
    current_turn: data.next_turn
  });

  return { success: true };
};

/* ---------------- COMPLETE ---------------- */

exports.completeSession = async (sessionId, gameData) => {
  const session = await GameSession.findById(sessionId);
  if (!session) throw new Error('Session not found');

  const rewards = calculateRewards(session.game_type, gameData);

  session.status = 'completed';
  session.completed_at = new Date();
  session.coins_earned = rewards.coins;
  session.hearts_earned = rewards.hearts;
  session.saved_content = gameData.saved_content || {};
  await session.save();

  // Award rewards
  await UserProfile.updateMany(
    { created_by: { $in: session.players } },
    {
      $inc: {
        coins: rewards.coins,
        hearts: rewards.hearts,
        games_played: 1
      }
    }
  );

  // Optional memory save
  if (gameData.save_as_memory && gameData.memory_data) {
    await Memory.create(gameData.memory_data);
  }

  return { success: true, rewards };
};

/* ---------------- CLEANUP ---------------- */
/* DB-safe cleanup: DELETE old incomplete sessions */

exports.cleanupOldSessions = async () => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const result = await GameSession.deleteMany({
    status: { $ne: 'completed' },
    started_at: { $lt: sevenDaysAgo }
  });

  return { success: true, deleted: result.deletedCount };
};

/* ---------------- HELPERS ---------------- */

function calculateRewards(gameType, data) {
  const base = {
    draw_guess: { coins: 15, hearts: 2 },
    truth_choice: { coins: 20, hearts: 3 },
    love_maze: { coins: 20, hearts: 2 },
    story_builder: { coins: 25, hearts: 3 },
    quiz_battle: { coins: 15, hearts: 2 },
    memory_match: { coins: 15, hearts: 1 },
    reaction_arcade: { coins: 10, hearts: 1 },
    mood_mirror: { coins: 10, hearts: 2 }
  };

  const reward = { ...(base[gameType] || { coins: 10, hearts: 1 }) };

  if (data.perfect) {
    reward.coins += 10;
    reward.hearts += 1;
  }

  if (gameType === 'mood_mirror' && data.matched) {
    reward.coins += 5;
  }

  return reward;
}
