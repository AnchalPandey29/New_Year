import React, { useState } from 'react';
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
  Heart, Plus, Star, Plane, Home, Mountain, Users, User,
  Calendar, CheckCircle, Circle, ArrowRight, Sparkles, Trophy
} from 'lucide-react';
import moment from 'moment';

const categoryConfig = {
  travel: { icon: Plane, color: 'blue', label: 'Travel' },
  milestone: { icon: Star, color: 'amber', label: 'Milestone' },
  adventure: { icon: Mountain, color: 'green', label: 'Adventure' },
  home: { icon: Home, color: 'rose', label: 'Home' },
  personal: { icon: User, color: 'purple', label: 'Personal' },
  together: { icon: Users, color: 'pink', label: 'Together' },
};

const statusConfig = {
  planned: { color: 'stone', label: 'Planned' },
  in_progress: { color: 'blue', label: 'In Progress' },
  achieved: { color: 'green', label: 'Achieved' },
};

export default function Dreams() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [selectedDream, setSelectedDream] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [newNote, setNewNote] = useState('');

  const [newDream, setNewDream] = useState({
    title: '',
    description: '',
    category: 'together',
    status: 'planned',
    target_date: '',
    notes: [],
  });

  const { data: dreams = [] } = useQuery({
    queryKey: ['dreams'],
    queryFn: () => base44.entities.Dream.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Dream.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['dreams']);
      setIsCreating(false);
      setNewDream({
        title: '',
        description: '',
        category: 'together',
        status: 'planned',
        target_date: '',
        notes: [],
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Dream.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['dreams']),
  });

  const markAsAchieved = async (dream) => {
    // Use backend to properly complete dream and award rewards
    const user = await base44.auth.me();
    const result = await BackendAPI.completeDream(dream.id, dream.completion_reflection);
    
    if (result.success) {
      queryClient.invalidateQueries(['memories']);
      queryClient.invalidateQueries(['dreams']);
      setSelectedDream(null);
    }
  };

  const addNote = async () => {
    if (!newNote.trim() || !selectedDream) return;
    const user = await base44.auth.me();
    const notes = [...(selectedDream.notes || []), {
      text: newNote,
      date: new Date().toISOString(),
      user: user.email,
    }];
    await updateMutation.mutateAsync({ id: selectedDream.id, data: { notes } });
    setSelectedDream(prev => ({ ...prev, notes }));
    setNewNote('');
  };

  const filteredDreams = filterStatus === 'all' 
    ? dreams 
    : dreams.filter(d => d.status === filterStatus);

  const achievedCount = dreams.filter(d => d.status === 'achieved').length;
  const inProgressCount = dreams.filter(d => d.status === 'in_progress').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-stone-800">Dreams & Future</h1>
          <p className="text-stone-500 text-sm mt-1">Your shared goals and aspirations</p>
        </div>
        <Button
          onClick={() => setIsCreating(true)}
          className="bg-gradient-to-r from-rose-400 to-purple-400 hover:from-rose-500 hover:to-purple-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Dream
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-50 to-teal-50 rounded-2xl p-4 border border-green-100"
        >
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="w-5 h-5 text-green-500" />
            <span className="text-sm text-stone-500">Achieved</span>
          </div>
          <p className="text-3xl font-light text-green-600">{achievedCount}</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-100"
        >
          <div className="flex items-center gap-2 mb-2">
            <ArrowRight className="w-5 h-5 text-blue-500" />
            <span className="text-sm text-stone-500">In Progress</span>
          </div>
          <p className="text-3xl font-light text-blue-600">{inProgressCount}</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl p-4 border border-rose-100"
        >
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-5 h-5 text-rose-500" />
            <span className="text-sm text-stone-500">Total Dreams</span>
          </div>
          <p className="text-3xl font-light text-rose-600">{dreams.length}</p>
        </motion.div>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['all', 'planned', 'in_progress', 'achieved'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all capitalize ${
              filterStatus === status
                ? 'bg-rose-500 text-white'
                : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            {status === 'all' ? 'All' : status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Dreams Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredDreams.map((dream, index) => {
            const catConfig = categoryConfig[dream.category] || categoryConfig.together;
            const statConfig = statusConfig[dream.status];
            const CatIcon = catConfig.icon;
            
            return (
              <motion.div
                key={dream.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedDream(dream)}
                className={`bg-white rounded-2xl p-6 border border-stone-100 cursor-pointer hover:shadow-md transition-all ${
                  dream.status === 'achieved' ? 'bg-gradient-to-br from-green-50/50 to-teal-50/50' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-${catConfig.color}-100 flex items-center justify-center`}>
                    <CatIcon className={`w-6 h-6 text-${catConfig.color}-500`} />
                  </div>
                  {dream.status === 'achieved' ? (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  ) : dream.status === 'in_progress' ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    >
                      <Circle className="w-6 h-6 text-blue-500" />
                    </motion.div>
                  ) : (
                    <Circle className="w-6 h-6 text-stone-300" />
                  )}
                </div>
                
                <h3 className="font-medium text-stone-800 mb-2">{dream.title}</h3>
                <p className="text-sm text-stone-500 line-clamp-2 mb-3">{dream.description}</p>
                
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium bg-${catConfig.color}-100 text-${catConfig.color}-600`}>
                    {catConfig.label}
                  </span>
                  {dream.target_date && (
                    <span className="text-xs text-stone-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {moment(dream.target_date).format('MMM YYYY')}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {filteredDreams.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Star className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <p className="text-stone-500">No dreams yet</p>
            <p className="text-sm text-stone-400 mt-1">Start dreaming together!</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-rose-400" />
              Add a Dream
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <Input
              placeholder="What's your dream?"
              value={newDream.title}
              onChange={(e) => setNewDream(prev => ({ ...prev, title: e.target.value }))}
              className="border-stone-200"
            />
            
            <Textarea
              placeholder="Describe this dream..."
              value={newDream.description}
              onChange={(e) => setNewDream(prev => ({ ...prev, description: e.target.value }))}
              className="border-stone-200 min-h-24"
            />

            <div className="grid grid-cols-2 gap-4">
              <Select value={newDream.category} onValueChange={(v) => setNewDream(prev => ({ ...prev, category: v }))}>
                <SelectTrigger className="border-stone-200">
                  <SelectValue placeholder="Category" />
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
              
              <Input
                type="month"
                value={newDream.target_date}
                onChange={(e) => setNewDream(prev => ({ ...prev, target_date: e.target.value }))}
                className="border-stone-200"
                placeholder="Target date"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button
                onClick={() => createMutation.mutate(newDream)}
                disabled={!newDream.title || createMutation.isPending}
                className="bg-rose-500 hover:bg-rose-600 text-white"
              >
                {createMutation.isPending ? 'Adding...' : 'Add Dream'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dream Detail Modal */}
      <Dialog open={!!selectedDream} onOpenChange={() => setSelectedDream(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {selectedDream && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedDream.title}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4 mt-4">
                <p className="text-stone-600">{selectedDream.description}</p>
                
                {/* Status Actions */}
                {selectedDream.status !== 'achieved' && (
                  <div className="flex gap-2">
                    {selectedDream.status === 'planned' && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          updateMutation.mutate({ id: selectedDream.id, data: { status: 'in_progress' } });
                          setSelectedDream(prev => ({ ...prev, status: 'in_progress' }));
                        }}
                        className="flex-1"
                      >
                        Start Working On It
                      </Button>
                    )}
                    <Button
                      onClick={() => markAsAchieved(selectedDream)}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Achieved
                    </Button>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <h4 className="text-sm font-medium text-stone-700 mb-3">Progress Notes</h4>
                  <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                    {selectedDream.notes?.map((note, i) => (
                      <div key={i} className="bg-rose-50 rounded-lg p-3 text-sm">
                        <p className="text-stone-700">{note.text}</p>
                        <p className="text-xs text-stone-400 mt-1">{moment(note.date).fromNow()}</p>
                      </div>
                    ))}
                    {(!selectedDream.notes || selectedDream.notes.length === 0) && (
                      <p className="text-sm text-stone-400">No notes yet</p>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a note..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="border-stone-200"
                    />
                    <Button onClick={addNote} size="sm" className="bg-rose-500 hover:bg-rose-600 text-white">
                      Add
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