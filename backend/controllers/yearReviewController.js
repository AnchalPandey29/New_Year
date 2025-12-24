const { generateYearReview } = require('../services/yearReview');


exports.generate = async (req, res) => {
  try {
    const { year } = req.body;
    const result = await generateYearReview(Number(year));
    res.json(result);
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
