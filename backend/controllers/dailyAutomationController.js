const { runDailyAutomation } = require('../services/dailyAutomation');

exports.run = async (req, res) => {
  const result = await runDailyAutomation();
  res.json(result);
};
