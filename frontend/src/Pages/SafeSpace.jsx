import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  MessageCircle, Plus, Heart, AlertCircle, Smile, Lock,
  Unlock, Calendar, Eye, EyeOff, Sparkles
} from 'lucide-react';
import moment from 'moment';

const typeConfig = {
  confession: { icon: MessageCircle, color: 'purple', label: 'Confession', emoji: '💭' },
  apology: { icon: AlertCircle, color: 'rose', label: 'Apology', emoji: '💝' },
  gratitude: { icon: Heart, color: 'pink', label: 'Gratitude', emoji: '🙏' },
  fear: { icon: Eye, color: 'slate', label: 'Fear', emoji: '🌙' },
};

export default function SafeSpace() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [user, setUser] = useState(null);
  const [filterType, setFilterType] = useState('all');

  const [newMessage, setNewMessage] = useState({
    content: '',
    type: 'confession',
    is_locked: true,
    reveal_date: '',
    is_revealed: false,
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: messages = [] } = useQuery({
    queryKey: ['unsaid-messages'],
    queryFn: () => base44.entities.UnsaidMessage.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.UnsaidMessage.create({ ...data, author: user?.email }),
    onSuccess: () => {
      queryClient.invalidateQueries(['unsaid-messages']);
      setIsCreating(false);
      setNewMessage({
        content: '',
        type: 'confession',
        is_locked: true,
        reveal_date: '',
        is_revealed: false,
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UnsaidMessage.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['unsaid-messages']),
  });

  // Check for messages to reveal
  useEffect(() => {
    const today = moment().format('YYYY-MM-DD');
    messages.forEach(msg => {
      if (!msg.is_revealed && msg.reveal_date && moment(msg.reveal_date).isSameOrBefore(today)) {
        updateMutation.mutate({
          id: msg.id,
          data: { is_revealed: true, is_locked: false },
        });
      }
    });
  }, [messages]);

  const filteredMessages = filterType === 'all'
    ? messages
    : messages.filter(m => m.type === filterType);

  const myMessages = filteredMessages.filter(m => m.author === user?.email);
  const partnerMessages = filteredMessages.filter(m => m.author !== user?.email);

  const canView = (message) => {
    if (message.author === user?.email) return true; // Own messages
    if (!message.is_locked) return true;
    if (message.is_revealed) return true;
    return false;
  };

  const toggleLock = async (message) => {
    await updateMutation.mutateAsync({
      id: message.id,
      data: { is_locked: !message.is_locked },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-100 via-rose-50 to-pink-100 rounded-3xl p-8">
        <motion.div 
          className="absolute -top-20 -right-20 w-64 h-64 bg-purple-200/30 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <MessageCircle className="w-8 h-8 text-purple-500" />
            </motion.div>
            <h1 className="text-2xl font-light text-stone-800">Safe Space</h1>
          </div>
          
          <p className="text-stone-600 max-w-md">
            A private corner for the things that are hard to say. 
            Share confessions, apologies, gratitude, and fears in a safe, judgment-free space.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filterType === 'all' ? 'bg-purple-500 text-white' : 'bg-white text-stone-600 border border-stone-200'
            }`}
          >
            All
          </button>
          {Object.entries(typeConfig).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setFilterType(key)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
                filterType === key ? `bg-${config.color}-500 text-white` : 'bg-white text-stone-600 border border-stone-200'
              }`}
            >
              <span>{config.emoji}</span>
              {config.label}
            </button>
          ))}
        </div>
        
        <Button
          onClick={() => setIsCreating(true)}
          className="bg-gradient-to-r from-purple-400 to-rose-400 hover:from-purple-500 hover:to-rose-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Share Something
        </Button>
      </div>

      {/* Messages Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Messages */}
        <div>
          <h3 className="text-lg font-medium text-stone-700 mb-4 flex items-center gap-2">
            <span>Your Words</span>
            <span className="text-sm text-stone-400">({myMessages.length})</span>
          </h3>
          
          <div className="space-y-4">
            {myMessages.map((message, index) => {
              const config = typeConfig[message.type];
              const Icon = config?.icon || MessageCircle;
              
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`bg-white rounded-2xl p-5 border border-stone-100 shadow-sm`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-8 h-8 rounded-lg bg-${config?.color || 'purple'}-100 flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 text-${config?.color || 'purple'}-500`} />
                      </span>
                      <span className={`text-sm font-medium text-${config?.color || 'purple'}-600`}>
                        {config?.label}
                      </span>
                    </div>
                    
                    <button
                      onClick={() => toggleLock(message)}
                      className={`p-2 rounded-lg transition-colors ${
                        message.is_locked ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'
                      }`}
                    >
                      {message.is_locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    </button>
                  </div>
                  
                  <p className="text-stone-700 whitespace-pre-wrap mb-3">{message.content}</p>
                  
                  <div className="flex items-center justify-between text-xs text-stone-400">
                    <span>{moment(message.created_date).format('MMM D, YYYY')}</span>
                    {message.reveal_date && !message.is_revealed && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Reveals {moment(message.reveal_date).format('MMM D')}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
            
            {myMessages.length === 0 && (
              <div className="text-center py-12 text-stone-400">
                <MessageCircle className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>Nothing shared yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Partner's Messages */}
        <div>
          <h3 className="text-lg font-medium text-stone-700 mb-4 flex items-center gap-2">
            <span>From Your Partner</span>
            <span className="text-sm text-stone-400">({partnerMessages.length})</span>
          </h3>
          
          <div className="space-y-4">
            {partnerMessages.map((message, index) => {
              const config = typeConfig[message.type];
              const Icon = config?.icon || MessageCircle;
              const viewable = canView(message);
              
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => viewable && setSelectedMessage(message)}
                  className={`bg-gradient-to-br from-${config?.color || 'purple'}-50 to-white rounded-2xl p-5 border border-${config?.color || 'purple'}-100 ${
                    viewable ? 'cursor-pointer hover:shadow-md transition-shadow' : 'opacity-70'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-8 h-8 rounded-lg bg-${config?.color || 'purple'}-100 flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 text-${config?.color || 'purple'}-500`} />
                      </span>
                      <span className={`text-sm font-medium text-${config?.color || 'purple'}-600`}>
                        {config?.label}
                      </span>
                    </div>
                    
                    {message.is_locked && !message.is_revealed && (
                      <Lock className="w-5 h-5 text-stone-300" />
                    )}
                  </div>
                  
                  {viewable ? (
                    <p className="text-stone-700 whitespace-pre-wrap line-clamp-3">{message.content}</p>
                  ) : (
                    <div className="text-center py-4">
                      <Lock className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                      <p className="text-sm text-stone-400">
                        {message.reveal_date 
                          ? `Opens ${moment(message.reveal_date).format('MMM D, YYYY')}`
                          : 'Still locked...'}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between text-xs text-stone-400 mt-3">
                    <span>{moment(message.created_date).format('MMM D, YYYY')}</span>
                  </div>
                </motion.div>
              );
            })}
            
            {partnerMessages.length === 0 && (
              <div className="text-center py-12 text-stone-400">
                <Heart className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No messages from your partner yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Modal */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Share Something
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <Select value={newMessage.type} onValueChange={(v) => setNewMessage(prev => ({ ...prev, type: v }))}>
              <SelectTrigger className="border-stone-200">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(typeConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    <span className="flex items-center gap-2">
                      <span>{config.emoji}</span>
                      {config.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Textarea
              placeholder="What's on your heart?"
              value={newMessage.content}
              onChange={(e) => setNewMessage(prev => ({ ...prev, content: e.target.value }))}
              className="border-stone-200 min-h-32"
            />

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-stone-700">Start Locked</p>
                <p className="text-xs text-stone-400">You can unlock it later</p>
              </div>
              <Switch
                checked={newMessage.is_locked}
                onCheckedChange={(checked) => setNewMessage(prev => ({ ...prev, is_locked: checked }))}
              />
            </div>

            {newMessage.is_locked && (
              <div>
                <label className="text-sm text-stone-500 mb-1 block">Auto-reveal date (optional)</label>
                <Input
                  type="date"
                  value={newMessage.reveal_date}
                  min={moment().add(1, 'day').format('YYYY-MM-DD')}
                  onChange={(e) => setNewMessage(prev => ({ ...prev, reveal_date: e.target.value }))}
                  className="border-stone-200"
                />
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button
                onClick={() => createMutation.mutate(newMessage)}
                disabled={!newMessage.content.trim() || createMutation.isPending}
                className="bg-purple-500 hover:bg-purple-600 text-white"
              >
                {createMutation.isPending ? 'Sharing...' : 'Share'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Message Modal */}
      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent className="max-w-lg">
          {selectedMessage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">{typeConfig[selectedMessage.type]?.emoji}</span>
                <span className="font-medium text-stone-700">{typeConfig[selectedMessage.type]?.label}</span>
              </div>
              
              <div className="bg-stone-50 rounded-xl p-4 mb-4">
                <p className="text-stone-700 whitespace-pre-wrap">{selectedMessage.content}</p>
              </div>
              
              <p className="text-sm text-stone-400 text-center">
                Shared {moment(selectedMessage.created_date).format('MMMM D, YYYY')}
              </p>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}