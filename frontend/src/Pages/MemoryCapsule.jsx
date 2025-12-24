import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { BackendAPI } from '@/components/BackendConnector';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Camera, Plus, Filter, Shuffle, Heart, Smile, 
  CloudRain, Sprout, Calendar, Lock, Unlock, X, Image, Video, Music
} from 'lucide-react';
import moment from 'moment';

const categoryConfig = {
  love: { icon: Heart, color: 'rose', label: 'Love' },
  fun: { icon: Smile, color: 'amber', label: 'Fun' },
  fight: { icon: CloudRain, color: 'purple', label: 'Fight' },
  growth: { icon: Sprout, color: 'teal', label: 'Growth' },
};

export default function MemoryCapsule() {
  const queryClient = useQueryClient();
  const [isAddingMemory, setIsAddingMemory] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [newMemory, setNewMemory] = useState({
    title: '',
    date: moment().format('YYYY-MM-DD'),
    category: 'love',
    description: '',
    reflection: '',
    media_type: 'none',
    media_url: '',
    year: new Date().getFullYear(),
    is_locked: false,
  });

  const { data: memories = [], isLoading } = useQuery({
    queryKey: ['memories'],
    queryFn: () => base44.entities.Memory.list('-date'),
  });

  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const memory = await base44.entities.Memory.create(data);
      // Award coins and check achievements
      if (user) {
        await BackendAPI.awardCoins(user.email, 5, 'memory_created');
        await BackendAPI.checkMilestones(user.email);
      }
      return memory;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['memories']);
      setIsAddingMemory(false);
      setNewMemory({
        title: '',
        date: moment().format('YYYY-MM-DD'),
        category: 'love',
        description: '',
        reflection: '',
        media_type: 'none',
        media_url: '',
        year: new Date().getFullYear(),
        is_locked: false,
      });
    },
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    const type = file.type.startsWith('video') ? 'video' : file.type.startsWith('audio') ? 'audio' : 'image';
    setNewMemory(prev => ({ ...prev, media_url: file_url, media_type: type }));
  };

  const filteredMemories = memories.filter(m => {
    if (filterCategory !== 'all' && m.category !== filterCategory) return false;
    if (filterYear !== 'all' && m.year !== parseInt(filterYear)) return false;
    return true;
  });

  const years = [...new Set(memories.map(m => m.year))].sort((a, b) => b - a);

  const randomMemory = () => {
    const unlocked = filteredMemories.filter(m => !m.is_locked);
    if (unlocked.length > 0) {
      setSelectedMemory(unlocked[Math.floor(Math.random() * unlocked.length)]);
    }
  };

  const CategoryIcon = ({ category }) => {
    const config = categoryConfig[category];
    const Icon = config?.icon || Heart;
    return <Icon className={`w-4 h-4 text-${config?.color || 'stone'}-500`} />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-stone-800">Memory Capsule</h1>
          <p className="text-stone-500 text-sm mt-1">Your shared moments, forever preserved</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={randomMemory}
            variant="outline"
            className="border-rose-200 text-rose-600 hover:bg-rose-50"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Random
          </Button>
          <Button
            onClick={() => setIsAddingMemory(true)}
            className="bg-gradient-to-r from-rose-400 to-rose-500 hover:from-rose-500 hover:to-rose-600 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Memory
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-white/80 rounded-xl p-4 border border-stone-100">
        <Filter className="w-4 h-4 text-stone-400" />
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-36 border-stone-200">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {Object.entries(categoryConfig).map(([key, config]) => (
              <SelectItem key={key} value={key}>{config.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterYear} onValueChange={setFilterYear}>
          <SelectTrigger className="w-28 border-stone-200">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {years.map(year => (
              <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Memory Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredMemories.map((memory, index) => (
            <motion.div
              key={memory.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => !memory.is_locked && setSelectedMemory(memory)}
              className={`group relative bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100 cursor-pointer hover:shadow-md transition-all ${memory.is_locked ? 'opacity-70' : ''}`}
            >
              {/* Media Preview */}
              {memory.media_url && memory.media_type === 'image' ? (
                <div className="h-40 overflow-hidden">
                  <img
                    src={memory.media_url}
                    alt={memory.title}
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${memory.is_locked ? 'blur-md' : ''}`}
                  />
                </div>
              ) : (
                <div className={`h-40 bg-gradient-to-br from-${categoryConfig[memory.category]?.color || 'rose'}-50 to-${categoryConfig[memory.category]?.color || 'rose'}-100 flex items-center justify-center`}>
                  <CategoryIcon category={memory.category} />
                </div>
              )}

              {memory.is_locked && (
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                  <Lock className="w-8 h-8 text-white" />
                </div>
              )}

              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium bg-${categoryConfig[memory.category]?.color || 'stone'}-100 text-${categoryConfig[memory.category]?.color || 'stone'}-600`}>
                    {categoryConfig[memory.category]?.label || memory.category}
                  </span>
                  {memory.from_dream && (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-purple-100 text-purple-600">Dream ✨</span>
                  )}
                </div>
                <h3 className="font-medium text-stone-800 truncate">{memory.title}</h3>
                <div className="flex items-center gap-1 mt-2 text-xs text-stone-400">
                  <Calendar className="w-3 h-3" />
                  <span>{moment(memory.date).format('MMM D, YYYY')}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredMemories.length === 0 && !isLoading && (
        <div className="text-center py-16">
          <Camera className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <p className="text-stone-500">No memories yet. Start capturing your moments!</p>
        </div>
      )}

      {/* Add Memory Modal */}
      <Dialog open={isAddingMemory} onOpenChange={setIsAddingMemory}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-rose-400" />
              Create a Memory
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <Input
              placeholder="What's this memory called?"
              value={newMemory.title}
              onChange={(e) => setNewMemory(prev => ({ ...prev, title: e.target.value }))}
              className="border-stone-200"
            />
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-stone-500 mb-1 block">Date</label>
                <Input
                  type="date"
                  value={newMemory.date}
                  onChange={(e) => setNewMemory(prev => ({ 
                    ...prev, 
                    date: e.target.value,
                    year: new Date(e.target.value).getFullYear()
                  }))}
                  className="border-stone-200"
                />
              </div>
              <div>
                <label className="text-sm text-stone-500 mb-1 block">Category</label>
                <Select value={newMemory.category} onValueChange={(v) => setNewMemory(prev => ({ ...prev, category: v }))}>
                  <SelectTrigger className="border-stone-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        <span className="flex items-center gap-2">
                          <config.icon className={`w-4 h-4 text-${config.color}-500`} />
                          {config.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Textarea
              placeholder="Describe this moment..."
              value={newMemory.description}
              onChange={(e) => setNewMemory(prev => ({ ...prev, description: e.target.value }))}
              className="border-stone-200 h-24"
            />

            <Textarea
              placeholder="What did this moment teach us? (Reflection)"
              value={newMemory.reflection}
              onChange={(e) => setNewMemory(prev => ({ ...prev, reflection: e.target.value }))}
              className="border-stone-200 h-20"
            />

            <div>
              <label className="text-sm text-stone-500 mb-2 block">Add Media (optional)</label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 px-4 py-2 border border-dashed border-stone-300 rounded-lg cursor-pointer hover:bg-stone-50 transition-colors">
                  <Image className="w-4 h-4 text-stone-400" />
                  <span className="text-sm text-stone-600">Upload</span>
                  <input type="file" accept="image/*,video/*,audio/*" onChange={handleFileUpload} className="hidden" />
                </label>
                {newMemory.media_url && (
                  <span className="text-sm text-green-600">✓ File uploaded</span>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsAddingMemory(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => createMutation.mutate(newMemory)}
                disabled={!newMemory.title || createMutation.isPending}
                className="bg-rose-500 hover:bg-rose-600 text-white"
              >
                {createMutation.isPending ? 'Saving...' : 'Save Memory'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Memory Modal */}
      <Dialog open={!!selectedMemory} onOpenChange={() => setSelectedMemory(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedMemory && (
            <>
              {selectedMemory.media_url && selectedMemory.media_type === 'image' && (
                <div className="rounded-xl overflow-hidden mb-4">
                  <img src={selectedMemory.media_url} alt={selectedMemory.title} className="w-full max-h-64 object-cover" />
                </div>
              )}
              
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium bg-${categoryConfig[selectedMemory.category]?.color || 'stone'}-100 text-${categoryConfig[selectedMemory.category]?.color || 'stone'}-600`}>
                  {categoryConfig[selectedMemory.category]?.label}
                </span>
                <span className="text-sm text-stone-400">{moment(selectedMemory.date).format('MMMM D, YYYY')}</span>
              </div>
              
              <h2 className="text-xl font-medium text-stone-800 mb-4">{selectedMemory.title}</h2>
              
              {selectedMemory.description && (
                <p className="text-stone-600 mb-4">{selectedMemory.description}</p>
              )}
              
              {selectedMemory.reflection && (
                <div className="bg-gradient-to-r from-rose-50 to-purple-50 rounded-xl p-4 border border-rose-100">
                  <h4 className="text-sm font-medium text-stone-600 mb-2">What this taught us</h4>
                  <p className="text-stone-700 italic">"{selectedMemory.reflection}"</p>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}