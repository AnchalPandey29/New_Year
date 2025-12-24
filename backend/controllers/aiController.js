const Memory = require('../models/Memory');
const Dream = require('../models/Dream');
const GameSession = require('../models/GameSession');
const TreasureTrail = require('../models/TreasureTrail');

// Placeholder LLM function
async function invokeLLM({ prompt }) {
  return `LLM response: ${prompt}`;
}

module.exports = {

  generateSurprise: async (req, res) => {
    try {
      const memories = await Memory.find().sort({ date: -1 }).limit(10);
      const memoryContext = memories.slice(0,5).map(m => `${m.category}: ${m.title}`).join(', ');
      const prompt = `Create a warm personalized daily surprise. Recent memories: ${memoryContext}. Text <150 chars.`;
      const response = await invokeLLM({ prompt });
      res.json({ success:true, surprise_content: response });
    } catch(err) {
      res.status(500).json({ success:false, error: err.message });
    }
  },

  suggestMemoryPrompt: async (req, res) => {
    try {
      const { userId } = req.body;
      const memories = await Memory.find({ created_by: userId });
      const categoryCount = {
        love: memories.filter(m=>m.category==='love').length,
        fun: memories.filter(m=>m.category==='fun').length,
        fight: memories.filter(m=>m.category==='fight').length,
        growth: memories.filter(m=>m.category==='growth').length
      };
      const leastCategory = Object.entries(categoryCount).sort((a,b)=>a[1]-b[1])[0][0];
      const prompts = {
        love: ["When did you last feel deeply loved?","Small gestures that mattered?","Time stood still moments?"],
        fun: ["What made you laugh recently?","Silly adventure to try?","When did you feel carefree?"],
        fight: ["Challenge you overcame?","Growth from last disagreement?","Difficult conversation that helped?"],
        growth: ["What have you learned?","How did partner help you grow?","Skill/habit developed together?"]
      };
      const selectedPrompt = prompts[leastCategory][Math.floor(Math.random()*prompts[leastCategory].length)];
      res.json({ success:true, prompt:selectedPrompt, suggested_category:leastCategory, reason:`You have fewer ${leastCategory} memories` });
    } catch(err) {
      res.status(500).json({ success:false, error: err.message });
    }
  },

  createTreasureTrail: async (req, res) => {
    try {
      const memories = await Memory.find({ is_locked: false });
      if(memories.length < 3) return res.status(400).json({ success:false, error:'Need at least 3 memories' });

      const selected = memories.sort(()=>0.5-Math.random()).slice(0,3);
      const steps = [
        { type:'riddle', content:`Memory on ${selected[0].date.toDateString()}: What is it?`, answer:selected[0].title.toLowerCase(), hint:`A ${selected[0].category} moment`, is_completed:false },
        { type:'question', content:`Emotion for: "${selected[1].title}"?`, answer:selected[1].category, hint:'Think about feelings', is_completed:false },
        { type:'reflection', content:'Write one sentence about what makes your relationship special', answer:'anything', hint:'Be honest', is_completed:false }
      ];

      const trail = await TreasureTrail.create({
        title:'Memory Lane Adventure',
        description:'Journey through special moments',
        steps,
        reward_type:'coins',
        reward_amount:40,
        is_completed:false,
        completed_by:[],
        year:new Date().getFullYear(),
        difficulty:'medium'
      });

      res.json({ success:true, trail });
    } catch(err) {
      res.status(500).json({ success:false, error: err.message });
    }
  },

  generateReflection: async (req, res) => {
    try {
      const { memoryTitle, memoryDescription, category } = req.body;
      const prompt = `Reflect on memory: "${memoryTitle}" (${category}): ${memoryDescription}. Generate 1-sentence reflection.`;
      const reflection = await invokeLLM({ prompt });
      res.json({ success:true, reflection });
    } catch(err) {
      res.status(500).json({ success:false, error: err.message });
    }
  },

  relationshipInsights: async (req, res) => {
    try {
      const memories = await Memory.find();
      const dreams = await Dream.find();
      const games = await GameSession.find({ status:'completed' });
      const stats = {
        total_memories: memories.length,
        love_memories: memories.filter(m=>m.category==='love').length,
        fun_memories: memories.filter(m=>m.category==='fun').length,
        growth_memories: memories.filter(m=>m.category==='growth').length,
        fights_overcome: memories.filter(m=>m.category==='fight').length,
        dreams_achieved: dreams.filter(d=>d.status==='achieved').length,
        games_played: games.length
      };
      const prompt = `Based on stats: ${JSON.stringify(stats)}, generate 3 warm relationship insights.`;
      const insights = await invokeLLM({ prompt });
      res.json({ success:true, insights:[insights], stats });
    } catch(err) {
      res.status(500).json({ success:false, error: err.message });
    }
  }

};
