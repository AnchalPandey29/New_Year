const Dream = require('../models/Dream');
const Memory = require('../models/Memory');
const UserProfile = require('../models/UserProfile');

/**
 * 1️⃣ Check dream targets & deadlines
 */
exports.checkDreamTargets = async () => {
  const dreams = await Dream.find({
    status: { $in: ['planned', 'in_progress'] }
  });

  const today = new Date();
  const updates = [];

  for (const dream of dreams) {
    if (!dream.target_date) continue;

    const target = new Date(dream.target_date);
    const daysLeft = Math.floor((target - today) / 86400000);

    if (daysLeft === 7 || daysLeft === 1 || daysLeft < 0) {
      updates.push({
        dreamId: dream._id,
        status:
          daysLeft === 7 ? '7_days' :
          daysLeft === 1 ? '1_day' :
          'overdue',
        message:
          daysLeft < 0
            ? `"${dream.title}" is overdue`
            : `"${dream.title}" is due in ${daysLeft} day(s)`
      });
    }
  }

  return { success: true, updates };
};

/**
 * 2️⃣ Complete dream → create memory + rewards
 */
exports.completeDream = async (dreamId, dreamData) => {
  const dream = await Dream.findById(dreamId);
  if (!dream) throw new Error('Dream not found');

  const today = new Date().toISOString().split('T')[0];

  dream.status = 'achieved';
  dream.completed_date = today;
  dream.completion_reflection =
    dreamData?.reflection || 'We made this dream come true!';
  await dream.save();

  const memory = await Memory.create({
    title: `Dream Achieved: ${dream.title}`,
    date: today,
    category: 'growth',
    description: dream.description,
    reflection: dream.completion_reflection,
    year: new Date().getFullYear(),
    from_dream: true,
    media_type: dreamData?.media_type || 'none',
    media_url: dreamData?.media_url || ''
  });

  await UserProfile.updateMany({}, {
    $inc: { coins: 50, hearts: 5 }
  });

  return {
    success: true,
    dream,
    memory,
    reward: { coins: 50, hearts: 5 }
  };
};

/**
 * 3️⃣ Send inactivity reminders
 */
exports.sendDreamReminders = async () => {
  const dreams = await Dream.find({ status: 'in_progress' });
  const reminders = [];

  for (const dream of dreams) {
    const lastNote = dream.notes?.slice(-1)[0];
    const lastDate = lastNote ? new Date(lastNote.date) : null;
    const weekAgo = new Date(Date.now() - 7 * 86400000);

    if (!lastDate || lastDate < weekAgo) {
      reminders.push({
        dreamId: dream._id,
        title: `Keep going on "${dream.title}" 💫`,
        message: 'Take one small step today!'
      });
    }
  }

  return { success: true, reminders_sent: reminders.length, reminders };
};
