const service = require('../services/gameSession');

exports.handle = async (req, res) => {
  const { action, sessionId, gameData } = req.body;

  try {
    let result;

    switch (action) {
      case 'create':
        result = await service.createSession(gameData);
        break;

      case 'join':
        result = await service.joinSession(sessionId, gameData.player);
        break;

      case 'update':
        result = await service.updateSession(sessionId, gameData);
        break;

      case 'complete':
        result = await service.completeSession(sessionId, gameData);
        break;

      case 'cleanup':
        result = await service.cleanupOldSessions();
        break;

      default:
        return res.status(400).json({ success: false, error: 'Invalid action' });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
