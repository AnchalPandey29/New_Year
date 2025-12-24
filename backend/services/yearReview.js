// services/yearReview.service.js

const Memory = require("../models/Memory");
const Dream = require("../models/Dream");
const GameSession = require("../models/GameSession");
const YearReview = require("../models/YearReview");

exports.generateYearReview = async (year) => {
  if (!year) throw new Error("Year is required");

  const memories = await Memory.find({ year });
  const dreams = await Dream.find({ status: "achieved" });
  const games = await GameSession.find({ status: "completed" });

  const dreamsThisYear = dreams.filter(
    (d) => d.completed_date && new Date(d.completed_date).getFullYear() === year
  );

  const gamesThisYear = games.filter(
    (g) => g.completed_at && new Date(g.completed_at).getFullYear() === year
  );

  const love = memories.filter((m) => m.category === "love").length;
  const fun = memories.filter((m) => m.category === "fun").length;
  const fight = memories.filter((m) => m.category === "fight").length;
  const growth = memories.filter((m) => m.category === "growth").length;

  const topQuotes = memories
    .filter((m) => m.reflection && m.reflection.length > 10)
    .slice(0, 5)
    .map((m) => m.reflection);

  const highlights = memories
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
    .map((m) => ({
      memory_id: m._id.toString(),
      title: m.title,
      date: m.date,
    }));

  const coinsEarned = gamesThisYear.reduce(
    (sum, g) => sum + (g.coins_earned || 0),
    0
  );

  const reviewData = {
    year,
    love_memories_count: love,
    fun_memories_count: fun,
    fight_memories_count: fight,
    growth_memories_count: growth,
    top_quotes: topQuotes,
    dreams_achieved: dreamsThisYear.map((d) => d.title),
    games_played: gamesThisYear.length,
    coins_earned: coinsEarned,
    highlights,
    final_letter: generateFinalLetter({
      year,
      totalMemories: memories.length,
      dreams: dreamsThisYear.length,
      games: gamesThisYear.length,
    }),
    is_archived: false,
  };

  const review = await YearReview.findOneAndUpdate({ year }, reviewData, {
    upsert: true,
    new: true,
  });

  return {
    success: true,
    review,
  };
};

// ------------------------------
// HELPER FUNCTION - PLACE HERE
// ------------------------------
function generateFinalLetter({ year, totalMemories, dreams, games }) {
  return `
${year} was a year to remember ❤️

You created ${totalMemories} meaningful memories,
achieved ${dreams} shared dream${dreams !== 1 ? "s" : ""},
and played ${games} games together.

Through laughter, growth, and challenges,
you kept choosing each other — again and again.

Here’s to everything you were,
and everything you’re becoming together.
  `.trim();
}

function generateInsights(stats) {
  const insights = [];
  if (stats.totalMemories > 0) {
    const dominantCategory = ["love", "fun", "fight", "growth"].reduce(
      (max, cat) => (stats[`${cat}Count`] > stats[`${max}Count`] ? cat : max),
      "love"
    );
    insights.push({
      type: "dominant_emotion",
      message: `This year was filled with ${dominantCategory} moments`,
      category: dominantCategory,
    });
  }
  if (stats.growthCount > stats.totalMemories * 0.25)
    insights.push({
      type: "growth",
      message: "You grew together significantly this year",
      icon: "🌱",
    });
  if (stats.fightCount > 0)
    insights.push({
      type: "resilience",
      message: `You overcame ${stats.fightCount} challenge${
        stats.fightCount > 1 ? "s" : ""
      } together`,
      icon: "💪",
    });
  if (stats.dreamsAchieved > 0)
    insights.push({
      type: "achievement",
      message: `${stats.dreamsAchieved} dream${
        stats.dreamsAchieved > 1 ? "s" : ""
      } came true!`,
      icon: "⭐",
    });
  if (stats.gamesPlayed > 20)
    insights.push({
      type: "playful",
      message: "You kept the relationship playful and fun",
      icon: "🎮",
    });
  return insights;
}
