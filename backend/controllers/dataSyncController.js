const { runFullSync } = require('../services/dataSync');

exports.run = async (req, res) => {
  const result = await runFullSync();
  res.json(result);
};
