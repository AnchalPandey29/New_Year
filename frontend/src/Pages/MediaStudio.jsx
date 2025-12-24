import React, { useState, useRef, useEffect } from 'react';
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
  Music, Video, Heart, Brain, Lightbulb, Clock,
  Play, Pause, Lock, Plus, MessageCircle, Coins
} from 'lucide-react';
import moment from 'moment';

const categoryConfig = {
  comfort: { icon: Heart, color: 'rose', label: 'Comfort' },
  love: { icon: Heart, color: 'pink', label: 'Love' },
  random_thoughts: { icon: Brain, color: 'purple', label: 'Random Thoughts' },
  future_messages: { icon: Clock, color: 'amber', label: 'Future Messages' },
};

export default function MediaStudio() {
  const queryClient = useQueryClient();
  const [activeCategory, setActiveCategory] = useState('all');
  const [isUploading, setIsUploading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isPlaying, setIsPlaying] = useState(null);
  const [userNote, setUserNote] = useState('');
  const audioRef = useRef(null);
  const videoRef = useRef(null);

  const [newMedia, setNewMedia] = useState({
    title: '',
    category: 'comfort',
    media_type: 'audio',
    media_url: '',
    unlock_condition: 'always',
    unlock_cost: 0,
  });

  const { data: mediaItems = [] } = useQuery({
    queryKey: ['media-items'],
    queryFn: () => base44.entities.MediaItem.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.MediaItem.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['media-items']);
      setIsUploading(false);
      setNewMedia({
        title: '',
        category: 'comfort',
        media_type: 'audio',
        media_url: '',
        unlock_condition: 'always',
        unlock_cost: 0,
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MediaItem.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['media-items']),
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    const type = file.type.startsWith('video') ? 'video' : 'audio';
    setNewMedia(prev => ({ ...prev, media_url: file_url, media_type: type }));
  };

  const isItemLocked = (item) => {
    if (item.unlock_condition === 'always') return false;
    if (item.unlock_condition === 'night_only') {
      const hour = new Date().getHours();
      return hour < 20 && hour >= 6;
    }
    if (item.unlock_condition === 'coins') return true; // Would need coin check
    return false;
  };

  const filteredItems = activeCategory === 'all' 
    ? mediaItems 
    : mediaItems.filter(i => i.category === activeCategory);

  const handlePlay = (item) => {
    if (isPlaying === item.id) {
      setIsPlaying(null);
      if (audioRef.current) audioRef.current.pause();
      if (videoRef.current) videoRef.current.pause();
    } else {
      setIsPlaying(item.id);
    }
  };

  const addNote = async () => {
    if (!userNote.trim() || !selectedItem) return;
    const user = await base44.auth.me();
    const notes = [...(selectedItem.personal_notes || []), {
      note: userNote,
      user: user.email,
      timestamp: new Date().toISOString(),
    }];
    await updateMutation.mutateAsync({ id: selectedItem.id, data: { personal_notes: notes } });
    setUserNote('');
    setSelectedItem(prev => ({ ...prev, personal_notes: notes }));
  };

  const addReaction = async (emoji) => {
    if (!selectedItem) return;
    const user = await base44.auth.me();
    const reactions = [...(selectedItem.reactions || []), {
      emoji,
      user: user.email,
      timestamp: new Date().toISOString(),
    }];
    await updateMutation.mutateAsync({ id: selectedItem.id, data: { reactions } });
    setSelectedItem(prev => ({ ...prev, reactions }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-stone-800">Audio & Video Studio</h1>
          <p className="text-stone-500 text-sm mt-1">Your intimate media library</p>
        </div>
        <Button
          onClick={() => setIsUploading(true)}
          className="bg-gradient-to-r from-purple-400 to-rose-400 hover:from-purple-500 hover:to-rose-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Media
        </Button>
      </div>

      {/* Category Tabs */}
      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
        <TabsList className="bg-white/80 border border-stone-100 p-1">
          <TabsTrigger value="all" className="data-[state=active]:bg-rose-50 data-[state=active]:text-rose-600">
            All
          </TabsTrigger>
          {Object.entries(categoryConfig).map(([key, config]) => (
            <TabsTrigger 
              key={key} 
              value={key}
              className="data-[state=active]:bg-rose-50 data-[state=active]:text-rose-600"
            >
              <config.icon className="w-4 h-4 mr-1" />
              {config.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Media Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item, index) => {
            const locked = isItemLocked(item);
            const config = categoryConfig[item.category];
            const Icon = config?.icon || Music;
            
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                className={`group bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100 ${locked ? 'opacity-70' : ''}`}
              >
                <div className={`h-32 bg-gradient-to-br from-${config?.color || 'purple'}-50 to-${config?.color || 'purple'}-100 relative flex items-center justify-center`}>
                  {locked ? (
                    <div className="text-center">
                      <Lock className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                      <span className="text-xs text-stone-500">
                        {item.unlock_condition === 'night_only' ? 'Available at night' : `${item.unlock_cost} coins`}
                      </span>
                    </div>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handlePlay(item)}
                      className={`w-14 h-14 rounded-full bg-white/90 shadow-lg flex items-center justify-center ${isPlaying === item.id ? 'bg-rose-100' : ''}`}
                    >
                      {isPlaying === item.id ? (
                        <Pause className="w-6 h-6 text-rose-500" />
                      ) : (
                        <Play className="w-6 h-6 text-rose-500 ml-1" />
                      )}
                    </motion.button>
                  )}
                  
                  <div className="absolute top-3 right-3">
                    {item.media_type === 'video' ? (
                      <Video className="w-5 h-5 text-white/80" />
                    ) : (
                      <Music className="w-5 h-5 text-white/80" />
                    )}
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium bg-${config?.color || 'stone'}-100 text-${config?.color || 'stone'}-600`}>
                      {config?.label || item.category}
                    </span>
                  </div>
                  <h3 className="font-medium text-stone-800">{item.title}</h3>
                  
                  {!locked && (
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="text-xs text-rose-500 mt-2 hover:underline"
                    >
                      View details →
                    </button>
                  )}
                  
                  {item.reactions?.length > 0 && (
                    <div className="flex items-center gap-1 mt-2">
                      {[...new Set(item.reactions.map(r => r.emoji))].map(emoji => (
                        <span key={emoji} className="text-sm">{emoji}</span>
                      ))}
                    </div>
                  )}
                </div>

                {isPlaying === item.id && !locked && (
                  <div className="px-4 pb-4">
                    {item.media_type === 'audio' ? (
                      <audio 
                        ref={audioRef} 
                        src={item.media_url} 
                        autoPlay 
                        controls 
                        className="w-full h-10"
                        onEnded={() => setIsPlaying(null)}
                      />
                    ) : (
                      <video 
                        ref={videoRef} 
                        src={item.media_url} 
                        autoPlay 
                        controls 
                        className="w-full rounded-lg"
                        onEnded={() => setIsPlaying(null)}
                      />
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-16">
          <Music className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <p className="text-stone-500">No media in this category yet.</p>
        </div>
      )}

      {/* Upload Modal */}
      <Dialog open={isUploading} onOpenChange={setIsUploading}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Music className="w-5 h-5 text-purple-400" />
              Add Media
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <Input
              placeholder="Title"
              value={newMedia.title}
              onChange={(e) => setNewMedia(prev => ({ ...prev, title: e.target.value }))}
              className="border-stone-200"
            />
            
            <Select value={newMedia.category} onValueChange={(v) => setNewMedia(prev => ({ ...prev, category: v }))}>
              <SelectTrigger className="border-stone-200">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(categoryConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>{config.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div>
              <label className="text-sm text-stone-500 mb-2 block">Upload Audio/Video</label>
              <label className="flex items-center justify-center gap-2 p-8 border border-dashed border-stone-300 rounded-xl cursor-pointer hover:bg-stone-50 transition-colors">
                <Music className="w-6 h-6 text-stone-400" />
                <span className="text-stone-600">Choose file</span>
                <input type="file" accept="audio/*,video/*" onChange={handleFileUpload} className="hidden" />
              </label>
              {newMedia.media_url && (
                <p className="text-sm text-green-600 mt-2">✓ File uploaded</p>
              )}
            </div>

            <Select value={newMedia.unlock_condition} onValueChange={(v) => setNewMedia(prev => ({ ...prev, unlock_condition: v }))}>
              <SelectTrigger className="border-stone-200">
                <SelectValue placeholder="Unlock Condition" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="always">Always Available</SelectItem>
                <SelectItem value="night_only">Night Only (8PM+)</SelectItem>
                <SelectItem value="coins">Unlock with Coins</SelectItem>
              </SelectContent>
            </Select>

            {newMedia.unlock_condition === 'coins' && (
              <Input
                type="number"
                placeholder="Coin cost"
                value={newMedia.unlock_cost}
                onChange={(e) => setNewMedia(prev => ({ ...prev, unlock_cost: parseInt(e.target.value) || 0 }))}
                className="border-stone-200"
              />
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsUploading(false)}>Cancel</Button>
              <Button
                onClick={() => createMutation.mutate(newMedia)}
                disabled={!newMedia.title || !newMedia.media_url || createMutation.isPending}
                className="bg-purple-500 hover:bg-purple-600 text-white"
              >
                {createMutation.isPending ? 'Uploading...' : 'Add Media'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Item Modal */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-lg">
          {selectedItem && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedItem.title}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4 mt-4">
                {selectedItem.media_type === 'audio' ? (
                  <audio src={selectedItem.media_url} controls className="w-full" />
                ) : (
                  <video src={selectedItem.media_url} controls className="w-full rounded-lg" />
                )}
                
                {/* Reactions */}
                <div>
                  <p className="text-sm text-stone-500 mb-2">React</p>
                  <div className="flex gap-2">
                    {['❤️', '😊', '🥺', '✨', '🎵'].map(emoji => (
                      <button
                        key={emoji}
                        onClick={() => addReaction(emoji)}
                        className="text-2xl hover:scale-110 transition-transform"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <p className="text-sm text-stone-500 mb-2">Personal Notes</p>
                  <div className="space-y-2 mb-3">
                    {selectedItem.personal_notes?.map((note, i) => (
                      <div key={i} className="bg-rose-50 rounded-lg p-3 text-sm">
                        <p className="text-stone-700">{note.note}</p>
                        <p className="text-xs text-stone-400 mt-1">{moment(note.timestamp).fromNow()}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a note..."
                      value={userNote}
                      onChange={(e) => setUserNote(e.target.value)}
                      className="border-stone-200"
                    />
                    <Button onClick={addNote} size="sm" className="bg-rose-500 hover:bg-rose-600 text-white">
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}