const Memory = require("../models/Memory");
const Dream = require("../models/Dream");
const GameSession = require("../models/GameSession");
const UserProfile = require("../models/UserProfile");

module.exports = {
  connectionScore: async (req, res) => {
    try {
      const { userId } = req.body;
      const profile = await UserProfile.findOne({ created_by: userId });
      if (!profile)
        return res
          .status(404)
          .json({ success: false, error: "Profile not found" });

      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const recentMemories = await Memory.find({
        date: { $gte: thirtyDaysAgo },
      });
      const recentGames = await GameSession.find({
        completed_at: { $gte: thirtyDaysAgo },
        status: "completed",
      });

      const streakScore = Math.min((profile.streaks?.daily_visit || 0) * 2, 30);
      const memoryScore = Math.min(recentMemories.length * 3, 25);
      const gameScore = Math.min(recentGames.length * 2, 20);
      const achievementScore = Math.min(
        (profile.achievements?.length || 0) * 2,
        15
      );
      const baseScore = 10;

      const totalScore = Math.min(
        baseScore + streakScore + memoryScore + gameScore + achievementScore,
        100
      );

      res.json({
        success: true,
        score: totalScore,
        breakdown: {
          base: baseScore,
          streak: streakScore,
          memories: memoryScore,
          games: gameScore,
          achievements: achievementScore,
        },
        level: getConnectionLevel(totalScore),
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  activitySummary: async (req, res) => {
    try {
      const { timeframe = "week" } = req.body;
      const days = timeframe === "week" ? 7 : timeframe === "month" ? 30 : 365;
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const memories = await Memory.find({ date: { $gte: startDate } });
      const games = await GameSession.find({
        completed_at: { $gte: startDate },
        status: "completed",
      });
      const dreams = await Dream.find({
        completed_date: { $gte: startDate },
        status: "achieved",
      });

      res.json({
        success: true,
        timeframe,
        summary: {
          memories_created: memories.length,
          games_played: games.length,
          dreams_achieved: dreams.length,
          total_activities: memories.length + games.length + dreams.length,
        },
        breakdown: {
          by_category: {
            love: memories.filter((m) => m.category === "love").length,
            fun: memories.filter((m) => m.category === "fun").length,
            fight: memories.filter((m) => m.category === "fight").length,
            growth: memories.filter((m) => m.category === "growth").length,
          },
          favorite_game: getMostPlayedGame(games),
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  relationshipHealth: async (req, res) => {
    try {
      const memories = await Memory.find();
      const dreams = await Dream.find();
      const games = await GameSession.find({ status: "completed" });

      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const recentMemories = memories.filter(
        (m) => new Date(m.date) >= thirtyDaysAgo
      );

      const activityScore = Math.min(recentMemories.length * 10, 40);
      const categoryBalance = calculateCategoryBalance(recentMemories);
      const balanceScore = categoryBalance.isBalanced ? 30 : 15;
      const growthScore =
        memories.filter((m) => m.category === "growth").length > 0 ? 15 : 0;
      const resilienceScore =
        memories.filter((m) => m.category === "fight").length > 0 ? 15 : 5;
      const totalHealth =
        activityScore + balanceScore + growthScore + resilienceScore;

      res.json({
        success: true,
        health_score: Math.min(totalHealth, 100),
        metrics: {
          activity_level: activityScore,
          emotional_balance: balanceScore,
          growth_mindset: growthScore,
          resilience: resilienceScore,
        },
        insights: generateHealthInsights({
          totalHealth,
          activityScore,
          categoryBalance,
          memories,
          dreams,
          games,
        }),
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  trends: async (req, res) => {
    try {
      const { timeframe = "month" } = req.body;
      const days = timeframe === "month" ? 30 : 90;
      const memories = await Memory.find();
      const trends = [];

      for (let i = 0; i < days / 7; i++) {
        const weekStart = new Date(
          Date.now() - (i + 1) * 7 * 24 * 60 * 60 * 1000
        );
        const weekEnd = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000);
        const weekMemories = memories.filter(
          (m) => new Date(m.date) >= weekStart && new Date(m.date) < weekEnd
        );
        trends.unshift({
          week: i + 1,
          count: weekMemories.length,
          dominant_emotion: getDominantEmotion(weekMemories),
        });
      }

      res.json({
        success: true,
        trends,
        overall_trend: calculateTrendDirection(trends),
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  recommendations: async (req, res) => {
    try {
      const { userId } = req.body;
      const profile = await UserProfile.findOne({ created_by: userId });
      if (!profile)
        return res
          .status(404)
          .json({ success: false, error: "Profile not found" });

      const memories = await Memory.find();
      const games = await GameSession.find({ status: "completed" });

      const recommendations = [];

      const recentMemories = memories.filter(
        (m) =>
          new Date(m.date) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      );
      if (recentMemories.length === 0)
        recommendations.push({
          type: "memory",
          priority: "high",
          message: "Create a new memory! It has been a while.",
          action: "create_memory",
        });

      const recentGames = games.filter(
        (g) =>
          g.completed_at &&
          new Date(g.completed_at) >=
            new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      );
      if (recentGames.length === 0)
        recommendations.push({
          type: "game",
          priority: "medium",
          message: "Play a game together!",
          action: "play_game",
        });

      if ((profile.streaks?.daily_visit || 0) < 3)
        recommendations.push({
          type: "engagement",
          priority: "medium",
          message: "Visit daily to build streak!",
          action: "visit_daily",
        });

      const categoryBalance = calculateCategoryBalance(memories);
      if (!categoryBalance.isBalanced)
        recommendations.push({
          type: "balance",
          priority: "low",
          message: `Try creating more ${categoryBalance.lacking} memories.`,
          action: "create_balanced_memory",
        });

      res.json({
        success: true,
        recommendations: recommendations.sort((a, b) => {
          const p = { high: 3, medium: 2, low: 1 };
          return p[b.priority] - p[a.priority];
        }),
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },
};

// Helper functions (same as previous version)
function getConnectionLevel(score) {
  if (score >= 90) return { level: "Inseparable", emoji: "💕" };
  if (score >= 75) return { level: "Deeply Connected", emoji: "❤️" };
  if (score >= 60) return { level: "Growing Together", emoji: "🌱" };
  if (score >= 40) return { level: "Building Bond", emoji: "🤝" };
  return { level: "Getting Started", emoji: "🌟" };
}
function getMostPlayedGame(games) {
  const gameCounts = {};
  games.forEach((g) => {
    gameCounts[g.game_type] = (gameCounts[g.game_type] || 0) + 1;
  });
  const mostPlayed = Object.entries(gameCounts).sort((a, b) => b[1] - a[1])[0];
  return mostPlayed ? { type: mostPlayed[0], count: mostPlayed[1] } : null;
}
function calculateCategoryBalance(memories) {
  const counts = {
    love: memories.filter((m) => m.category === "love").length,
    fun: memories.filter((m) => m.category === "fun").length,
    fight: memories.filter((m) => m.category === "fight").length,
    growth: memories.filter((m) => m.category === "growth").length,
  };
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return { isBalanced: true, lacking: null };
  const percentages = Object.entries(counts).map(([key, val]) => ({
    category: key,
    percentage: (val / total) * 100,
  }));
  const lacking = percentages.find((p) => p.percentage < 10)?.category;
  return { isBalanced: !lacking, lacking, distribution: counts };
}
function getDominantEmotion(memories) {
  const counts = { love: 0, fun: 0, fight: 0, growth: 0 };
  memories.forEach((m) => {
    if (counts[m.category] !== undefined) counts[m.category]++;
  });
  return (
    Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "neutral"
  );
}
function calculateTrendDirection(trends) {
  if (trends.length < 2) return "stable";
  const recent = trends.slice(-3).reduce((sum, t) => sum + t.count, 0) / 3;
  const older = trends.slice(0, 3).reduce((sum, t) => sum + t.count, 0) / 3;
  if (recent > older * 1.2) return "increasing";
  if (recent < older * 0.8) return "decreasing";
  return "stable";
}
function generateHealthInsights(data) {
  const insights = [];
  if (data.activityScore < 20)
    insights.push(
      "💡 Consider creating more shared experiences to strengthen your bond"
    );
  if (data.categoryBalance.isBalanced)
    insights.push(
      "✨ You maintain a healthy emotional balance in your relationship"
    );
  else
    insights.push(
      `🌈 Try adding more ${data.categoryBalance.lacking} moments for better balance`
    );
  if (data.memories.filter((m) => m.category === "growth").length > 5)
    insights.push("🌱 You're growing beautifully together!");
  if (data.games.length > 20)
    insights.push("🎮 Play keeps your relationship fun and vibrant");
  return insights;
}
