const service = require('../services/dreamTracker');

exports.handle = async (req, res) => {
  const { action, dreamId, dreamData } = req.body;

  try {
    let result;

    switch (action) {
      case 'check_targets':
        result = await service.checkDreamTargets();
        break;

      case 'complete_dream':
        result = await service.completeDream(dreamId, dreamData);
        break;

      case 'send_reminders':
        result = await service.sendDreamReminders();
        break;

      default:
        return res.status(400).json({ success: false, error: 'Invalid action' });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
