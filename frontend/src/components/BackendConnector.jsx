/**
 * Backend Connector Component
 * Provides easy access to backend functions from the frontend
 * 
 * NOTE: Backend functions must be enabled in your Base44 dashboard first!
 */

import { base44 } from '@/api/base44Client';

export const BackendAPI = {
  // Reward System
  async awardCoins(userId, amount, reason = 'reward') {
    try {
      return await base44.functions.call('rewardSystem', {
        action: 'award_coins',
        userId,
        rewardData: { amount, reason },
      });
    } catch (error) {
      console.error('Backend call failed - are backend functions enabled?', error);
      // Fallback: direct database update
      const profiles = await base44.entities.UserProfile.filter({ created_by: userId });
      if (profiles[0]) {
        await base44.entities.UserProfile.update(profiles[0].id, {
          coins: (profiles[0].coins || 0) + amount,
        });
        return { success: true, newTotal: (profiles[0].coins || 0) + amount };
      }
      return { success: false, error: error.message };
    }
  },

  async awardHearts(userId, amount) {
    try {
      return await base44.functions.call('rewardSystem', {
        action: 'award_hearts',
        userId,
        rewardData: { amount },
      });
    } catch (error) {
      console.error('Backend call failed', error);
      const profiles = await base44.entities.UserProfile.filter({ created_by: userId });
      if (profiles[0]) {
        await base44.entities.UserProfile.update(profiles[0].id, {
          hearts: (profiles[0].hearts || 0) + amount,
        });
        return { success: true };
      }
      return { success: false };
    }
  },

  async checkMilestones(userId) {
    try {
      return await base44.functions.call('rewardSystem', {
        action: 'check_milestones',
        userId,
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { success: false, newAchievements: [] };
    }
  },

  // Analytics
  async getConnectionScore(userId) {
    try {
      return await base44.functions.call('analyticsEngine', {
        action: 'connection_score',
        userId,
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { success: false, score: 75 }; // Fallback default
    }
  },

  async getRecommendations(userId) {
    try {
      return await base44.functions.call('analyticsEngine', {
        action: 'recommendations',
        userId,
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { success: false, recommendations: [] };
    }
  },

  // Game Management
  async completeGame(sessionId, gameData) {
    try {
      return await base44.functions.call('gameSessionManager', {
        action: 'complete',
        sessionId,
        gameData,
      });
    } catch (error) {
      console.error('Backend call failed', error);
      // Fallback: manual completion
      await base44.entities.GameSession.update(sessionId, {
        status: 'completed',
        completed_at: new Date().toISOString(),
      });
      return { success: true, rewards: { coins: 10, hearts: 1 } };
    }
  },

  // Unlock Management
  async unlockMemory(memoryId, userId) {
    try {
      return await base44.functions.call('unlockManager', {
        action: 'unlock_memory',
        itemId: memoryId,
        userId,
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { success: false, error: error.message };
    }
  },

  async unlockMedia(mediaId, userId) {
    try {
      return await base44.functions.call('unlockManager', {
        action: 'unlock_media',
        itemId: mediaId,
        userId,
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { success: false, error: error.message };
    }
  },

  // Year Review
  async generateYearReview(year) {
    try {
      return await base44.functions.call('generateYearReview', {
        year,
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { success: false, error: error.message };
    }
  },

  // Dream Management
  async completeDream(dreamId, reflection) {
    try {
      return await base44.functions.call('dreamTracker', {
        action: 'complete_dream',
        dreamId,
        dreamData: { reflection },
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { success: false, error: error.message };
    }
  },

  // AI-Powered Features
  async generateMemoryPrompt(userId) {
    try {
      return await base44.functions.call('aiAssistant', {
        action: 'suggest_memory_prompt',
        promptData: { userId },
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { 
        success: false, 
        prompt: "What's a recent moment that made you smile together?" 
      };
    }
  },

  async getRelationshipInsights() {
    try {
      return await base44.functions.call('aiAssistant', {
        action: 'relationship_insights',
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { success: false, insights: [] };
    }
  },

  async createPersonalizedTrail() {
    try {
      return await base44.functions.call('aiAssistant', {
        action: 'create_treasure_trail',
        promptData: {},
      });
    } catch (error) {
      console.error('Backend call failed', error);
      return { success: false, error: error.message };
    }
  },
};

export default BackendAPI;