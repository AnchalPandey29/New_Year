const API_BASE = '/api';

const request = async (endpoint, method, data) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  const config = {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const result = await response.json();
  // Backend returns { success: false, error: ... } on error, or just throws.
  // Sometimes it returns { success: true, ... }
  if (response.ok && result.success === false) {
     throw new Error(result.error || 'API request failed');
  }
  if (!response.ok) {
    throw new Error(result.error || response.statusText);
  }
  return result;
};

// Entity map to endpoints
const ENTITY_MAP = {
  Dream: 'dreams',
  GameSession: 'game-sessions',
  Memory: 'memories',
  UserProfile: 'user-profiles',
  TreasureTrail: 'treasure-trails',
};

// Function map to endpoints and handling strategies
const FUNCTION_MAP = {
  dreamTracker: { endpoint: 'dreams', strategy: 'action_body' }, // POST /api/dreams { action: '...', ... }
  aiAssistant: { endpoint: 'ai', strategy: 'action_path' },      // POST /api/ai/<action> { ... }
  analyticsEngine: { endpoint: 'analytics', strategy: 'action_path' }, // POST /api/analytics/<action>
  rewardSystem: { endpoint: 'rewards', strategy: 'action_body' }, // POST /api/rewards { action: '...' } - Note: rewards route might not exist, need to check
  gameSessionManager: { endpoint: 'game-sessions', strategy: 'action_body' },
  unlockManager: { endpoint: 'unlocks', strategy: 'action_body' }, // Need to check if route exists
  generateYearReview: { endpoint: 'year-review/generate', strategy: 'direct' }, // POST /api/year-review/generate
};

export const base44 = {
  // Auth (Mock)
  auth: {
    me: async () => {
      // Mock user
      return {
        id: 'user_123',
        email: 'test@example.com',
        name: 'Test User',
      };
    },
  },

  // Entities CRUD
  entities: new Proxy({}, {
    get: (target, entityName) => {
      const endpoint = ENTITY_MAP[entityName] || entityName.toLowerCase() + 's';
      const basePath = `/${endpoint}`;

      return {
        list: async (sort) => {
          // Send action 'list' to support action-based controllers,
          // but also support standard GET if backend changes.
          // Currently backend controllers (dreamTracker) expect POST with action='list'.
          return request(basePath, 'POST', { action: 'list', sort });
        },
        filter: async (filters) => {
           return request(basePath, 'POST', { action: 'list', filters });
        },
        create: async (data) => {
          return request(basePath, 'POST', { action: 'create', dreamData: data, gameData: data, data });
          // Note: dreamTrackerController expects dreamData, gameSessionController expects gameData.
          // This is messy. I should standardize to 'data'.
          // For now, I'll send multiple keys to be safe.
        },
        update: async (id, data) => {
          return request(basePath, 'POST', { action: 'update', dreamId: id, sessionId: id, id, dreamData: data, gameData: data, data });
        },
        delete: async (id) => {
          return request(basePath, 'POST', { action: 'delete', dreamId: id, sessionId: id, id });
        },
        get: async (id) => {
           return request(basePath, 'POST', { action: 'get', dreamId: id, sessionId: id, id });
        }
      };
    }
  }),

  // Functions Call
  functions: {
    call: async (serviceName, data) => {
      const config = FUNCTION_MAP[serviceName];
      if (!config) {
        throw new Error(`Service ${serviceName} not mapped in client.`);
      }

      const { action, ...restData } = data;

      if (config.strategy === 'action_body') {
        // Endpoint: /api/<endpoint>
        // Body: { action, ... }
        return request(`/${config.endpoint}`, 'POST', data);
      } else if (config.strategy === 'action_path') {
        // Endpoint: /api/<endpoint>/<action>
        // Body: { ... } (restData)
        // Note: aiAssistant expects 'promptData' wrapped sometimes?
        // BackendConnector passes { action: 'suggest_memory_prompt', promptData: { userId } }
        // aiController.suggestMemoryPrompt expects req.body.userId.
        // So restData.promptData should be unwrapped?
        // Let's look at BackendConnector again.
        // call('aiAssistant', { action: 'suggest_memory_prompt', promptData: { userId } })
        // If I send restData, it is { promptData: { userId } }.
        // Controller expects { userId }.
        // So I should unwrap promptData if present?

        let body = restData;
        if (body.promptData) {
            body = { ...body, ...body.promptData };
            delete body.promptData;
        }

        return request(`/${config.endpoint}/${action}`, 'POST', body);
      } else if (config.strategy === 'direct') {
         return request(`/${config.endpoint}`, 'POST', restData);
      }
    }
  }
};
