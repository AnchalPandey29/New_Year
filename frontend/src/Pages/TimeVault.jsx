import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Lock, Unlock, Plus, Calendar, Clock, Heart,
  Image, Video, Music, FileText, Sparkles, Mail
} from 'lucide-react';
import moment from 'moment';

export default function TimeVault() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [activeTab, setActiveTab] = useState('locked');
  const [user, setUser] = useState(null);

  const [newMessage, setNewMessage] = useState({
    title: '',
    content: '',
    content_type: 'text',
    media_url: '',
    unlock_date: '',
    unlock_trigger: 'date',
    sender: '',
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    setNewMessage(prev => ({ ...prev, sender: currentUser.email }));
  };

  const { data: messages = [] } = useQuery({
    queryKey: ['vault-messages'],
    queryFn: () => base44.entities.VaultMessage.list('unlock_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.VaultMessage.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['vault-messages']);
      setIsCreating(false);
      setNewMessage({
        title: '',
        content: '',
        content_type: 'text',
        media_url: '',
        unlock_date: '',
        unlock_trigger: 'date',
        sender: user?.email || '',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.VaultMessage.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['vault-messages']),
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    let type = 'text';
    if (file.type.startsWith('image')) type = 'image';
    else if (file.type.startsWith('video')) type = 'video';
    else if (file.type.startsWith('audio')) type = 'audio';
    
    setNewMessage(prev => ({ ...prev, media_url: file_url, content_type: type }));
  };

  // Check for messages to unlock
  useEffect(() => {
    const today = moment().format('YYYY-MM-DD');
    messages.forEach(msg => {
      if (!msg.is_unlocked && msg.unlock_date && moment(msg.unlock_date).isSameOrBefore(today)) {
        updateMutation.mutate({
          id: msg.id,
          data: { is_unlocked: true, unlocked_at: new Date().toISOString() },
        });
      }
    });
  }, [messages]);

  const lockedMessages = messages.filter(m => !m.is_unlocked);
  const unlockedMessages = messages.filter(m => m.is_unlocked);

  const getContentIcon = (type) => {
    switch (type) {
      case 'image': return Image;
      case 'video': return Video;
      case 'audio': return Music;
      default: return FileText;
    }
  };

  const getDaysUntil = (date) => {
    const days = moment(date).diff(moment(), 'days');
    if (days === 0) return 'Today!';
    if (days === 1) return 'Tomorrow';
    if (days < 0) return 'Ready to open!';
    return `${days} days`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-stone-800">Time-Locked Vault</h1>
          <p className="text-stone-500 text-sm mt-1">Messages from the past, gifts for the future</p>
        </div>
        <Button
          onClick={() => setIsCreating(true)}
          className="bg-gradient-to-r from-amber-400 to-rose-400 hover:from-amber-500 hover:to-rose-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Lock a Message
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white/80 border border-stone-100">
          <TabsTrigger value="locked" className="data-[state=active]:bg-amber-50">
            <Lock className="w-4 h-4 mr-2" />
            Locked ({lockedMessages.length})
          </TabsTrigger>
          <TabsTrigger value="unlocked" className="data-[state=active]:bg-green-50">
            <Unlock className="w-4 h-4 mr-2" />
            Unlocked ({unlockedMessages.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="locked" className="mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lockedMessages.map((message, index) => {
              const Icon = getContentIcon(message.content_type);
              
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200/50 relative overflow-hidden"
                >
                  <motion.div
                    className="absolute -top-10 -right-10 w-24 h-24 bg-amber-200/20 rounded-full blur-xl"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  />
                  
                  <div className="relative">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                        <Lock className="w-6 h-6 text-amber-600" />
                      </div>
                      <Icon className="w-5 h-5 text-amber-400" />
                    </div>
                    
                    <h3 className="font-medium text-stone-800 mb-2">{message.title}</h3>
                    
                    <div className="flex items-center gap-2 text-sm text-amber-700 mb-3">
                      <Calendar className="w-4 h-4" />
                      <span>{moment(message.unlock_date).format('MMM D, YYYY')}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                        {getDaysUntil(message.unlock_date)}
                      </span>
                      <span className="text-xs text-stone-400 capitalize">
                        {message.unlock_trigger.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            
            {lockedMessages.length === 0 && (
              <div className="col-span-full text-center py-12">
                <Lock className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                <p className="text-stone-500">No locked messages yet</p>
                <p className="text-sm text-stone-400 mt-1">Create a time capsule for your future selves</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="unlocked" className="mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {unlockedMessages.map((message, index) => {
              const Icon = getContentIcon(message.content_type);
              
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedMessage(message)}
                  className="bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl p-6 border border-green-200/50 cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                      <Unlock className="w-6 h-6 text-green-600" />
                    </div>
                    <Icon className="w-5 h-5 text-green-400" />
                  </div>
                  
                  <h3 className="font-medium text-stone-800 mb-2">{message.title}</h3>
                  
                  <div className="flex items-center gap-2 text-sm text-green-700 mb-2">
                    <Sparkles className="w-4 h-4" />
                    <span>Unlocked {moment(message.unlocked_at).fromNow()}</span>
                  </div>
                  
                  <p className="text-xs text-stone-400">
                    Sent on {moment(message.unlock_date).format('MMM D, YYYY')}
                  </p>
                </motion.div>
              );
            })}
            
            {unlockedMessages.length === 0 && (
              <div className="col-span-full text-center py-12">
                <Sparkles className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                <p className="text-stone-500">No unlocked messages yet</p>
                <p className="text-sm text-stone-400 mt-1">Your future surprises await!</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Modal */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-amber-500" />
              Lock a Message
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <Input
              placeholder="Title"
              value={newMessage.title}
              onChange={(e) => setNewMessage(prev => ({ ...prev, title: e.target.value }))}
              className="border-stone-200"
            />
            
            <Textarea
              placeholder="Write your message for the future..."
              value={newMessage.content}
              onChange={(e) => setNewMessage(prev => ({ ...prev, content: e.target.value }))}
              className="border-stone-200 min-h-32"
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-stone-500 mb-1 block">Unlock Date</label>
                <Input
                  type="date"
                  value={newMessage.unlock_date}
                  min={moment().add(1, 'day').format('YYYY-MM-DD')}
                  onChange={(e) => setNewMessage(prev => ({ ...prev, unlock_date: e.target.value }))}
                  className="border-stone-200"
                />
              </div>
              <div>
                <label className="text-sm text-stone-500 mb-1 block">Occasion</label>
                <Select value={newMessage.unlock_trigger} onValueChange={(v) => setNewMessage(prev => ({ ...prev, unlock_trigger: v }))}>
                  <SelectTrigger className="border-stone-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Specific Date</SelectItem>
                    <SelectItem value="anniversary">Anniversary</SelectItem>
                    <SelectItem value="new_year">New Year</SelectItem>
                    <SelectItem value="random">Random Surprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm text-stone-500 mb-2 block">Attach Media (optional)</label>
              <label className="flex items-center gap-2 px-4 py-3 border border-dashed border-stone-300 rounded-lg cursor-pointer hover:bg-stone-50 transition-colors">
                <Image className="w-4 h-4 text-stone-400" />
                <span className="text-sm text-stone-600">Upload image, video, or audio</span>
                <input type="file" accept="image/*,video/*,audio/*" onChange={handleFileUpload} className="hidden" />
              </label>
              {newMessage.media_url && (
                <p className="text-sm text-green-600 mt-2">✓ File attached</p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button
                onClick={() => createMutation.mutate(newMessage)}
                disabled={!newMessage.title || !newMessage.unlock_date || createMutation.isPending}
                className="bg-amber-500 hover:bg-amber-600 text-white"
              >
                {createMutation.isPending ? 'Locking...' : 'Lock Message'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Unlocked Message Modal */}
      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent className="max-w-lg">
          {selectedMessage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-16 h-16 bg-gradient-to-br from-rose-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <Heart className="w-8 h-8 text-rose-500" />
              </motion.div>
              
              <p className="text-sm text-stone-400 mb-2">
                This was sent by us in the past...
              </p>
              
              <h2 className="text-xl font-medium text-stone-800 mb-4">{selectedMessage.title}</h2>
              
              {selectedMessage.media_url && selectedMessage.content_type === 'image' && (
                <img src={selectedMessage.media_url} alt="" className="w-full rounded-xl mb-4" />
              )}
              
              {selectedMessage.media_url && selectedMessage.content_type === 'video' && (
                <video src={selectedMessage.media_url} controls className="w-full rounded-xl mb-4" />
              )}
              
              {selectedMessage.media_url && selectedMessage.content_type === 'audio' && (
                <audio src={selectedMessage.media_url} controls className="w-full mb-4" />
              )}
              
              {selectedMessage.content && (
                <div className="bg-stone-50 rounded-xl p-4 text-left">
                  <p className="text-stone-700 whitespace-pre-wrap">{selectedMessage.content}</p>
                </div>
              )}
              
              <p className="text-xs text-stone-400 mt-4">
                Written on {moment(selectedMessage.created_date).format('MMMM D, YYYY')}
              </p>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}