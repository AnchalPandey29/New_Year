const service = require('../services/dreamTracker');
const Dream = require('../models/Dream');

exports.handle = async (req, res) => {
  const { action, dreamId, dreamData, filters, sort } = req.body;

  try {
    let result;

    switch (action) {
      // Standard CRUD
      case 'list':
        let query = Dream.find(filters || {});
        if (sort) query = query.sort(sort);
        result = await query;
        break;

      case 'create':
        result = await Dream.create(dreamData);
        break;

      case 'get':
        result = await Dream.findById(dreamId);
        if (!result) throw new Error('Dream not found');
        break;

      case 'update':
        result = await Dream.findByIdAndUpdate(dreamId, dreamData, { new: true });
        break;

      case 'delete':
        await Dream.findByIdAndDelete(dreamId);
        result = { success: true };
        break;

      // Custom Actions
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
    console.error('Error in dreamTrackerController:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};
