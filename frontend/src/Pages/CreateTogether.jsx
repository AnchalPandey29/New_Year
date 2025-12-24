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
  PenTool, Plus, BookOpen, Mail, Feather,
  Save, Clock, User, Users, ChevronDown, ChevronUp, History
} from 'lucide-react';
import moment from 'moment';
import ReactQuill from 'react-quill';

const typeConfig = {
  journal: { icon: BookOpen, color: 'purple', label: 'Journal Entry' },
  letter: { icon: Mail, color: 'rose', label: 'Letter' },
  story: { icon: Feather, color: 'amber', label: 'Story' },
};

const moodOptions = ['happy', 'reflective', 'romantic', 'playful', 'deep'];

export default function CreateTogether() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const [newEntry, setNewEntry] = useState({
    title: '',
    content: '',
    type: 'journal',
    is_collaborative: true,
    mood: 'happy',
    contributors: [],
    versions: [],
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: entries = [] } = useQuery({
    queryKey: ['shared-journals'],
    queryFn: () => base44.entities.SharedJournal.list('-updated_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.SharedJournal.create({
      ...data,
      contributors: [user?.email],
      versions: [{
        content: data.content,
        editor: user?.email,
        timestamp: new Date().toISOString(),
      }],
    }),
    onSuccess: () => {
      queryClient.invalidateQueries(['shared-journals']);
      setIsCreating(false);
      setNewEntry({
        title: '',
        content: '',
        type: 'journal',
        is_collaborative: true,
        mood: 'happy',
        contributors: [],
        versions: [],
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SharedJournal.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['shared-journals']);
    },
  });

  const saveEdit = async () => {
    if (!selectedEntry || !editContent.trim()) return;
    
    const contributors = new Set([...(selectedEntry.contributors || []), user?.email]);
    const versions = [
      ...(selectedEntry.versions || []),
      {
        content: editContent,
        editor: user?.email,
        timestamp: new Date().toISOString(),
      },
    ];

    await updateMutation.mutateAsync({
      id: selectedEntry.id,
      data: {
        content: editContent,
        contributors: Array.from(contributors),
        versions,
      },
    });

    setSelectedEntry(prev => ({ ...prev, content: editContent, contributors: Array.from(contributors), versions }));
  };

  const openEntry = (entry) => {
    setSelectedEntry(entry);
    setEditContent(entry.content || '');
    setShowHistory(false);
  };

  const filteredEntries = activeTab === 'all'
    ? entries
    : entries.filter(e => e.type === activeTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-stone-800">Create Together</h1>
          <p className="text-stone-500 text-sm mt-1">Write, share, and build your story together</p>
        </div>
        <Button
          onClick={() => setIsCreating(true)}
          className="bg-gradient-to-r from-purple-400 to-rose-400 hover:from-purple-500 hover:to-rose-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Entry
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white/80 border border-stone-100">
          <TabsTrigger value="all" className="data-[state=active]:bg-purple-50">
            All
          </TabsTrigger>
          {Object.entries(typeConfig).map(([key, config]) => (
            <TabsTrigger key={key} value={key} className="data-[state=active]:bg-purple-50">
              <config.icon className="w-4 h-4 mr-1" />
              {config.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Entries Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredEntries.map((entry, index) => {
            const config = typeConfig[entry.type];
            const Icon = config?.icon || BookOpen;
            
            return (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => openEntry(entry)}
                className="bg-white rounded-2xl p-6 border border-stone-100 cursor-pointer hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl bg-${config?.color || 'purple'}-100 flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 text-${config?.color || 'purple'}-500`} />
                  </div>
                  
                  {entry.is_collaborative && (
                    <div className="flex items-center gap-1 text-xs text-stone-400">
                      <Users className="w-3 h-3" />
                      <span>{entry.contributors?.length || 1}</span>
                    </div>
                  )}
                </div>
                
                <h3 className="font-medium text-stone-800 mb-2 group-hover:text-purple-600 transition-colors">
                  {entry.title}
                </h3>
                
                <p className="text-sm text-stone-500 line-clamp-3 mb-4">
                  {entry.content?.replace(/<[^>]*>/g, '').substring(0, 120)}...
                </p>
                
                <div className="flex items-center justify-between text-xs text-stone-400">
                  <span className="capitalize">{entry.mood}</span>
                  <span>{moment(entry.updated_date).fromNow()}</span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {filteredEntries.length === 0 && (
          <div className="col-span-full text-center py-12">
            <PenTool className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <p className="text-stone-500">No entries yet</p>
            <p className="text-sm text-stone-400 mt-1">Start writing together!</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PenTool className="w-5 h-5 text-purple-400" />
              Create New Entry
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <Input
              placeholder="Title"
              value={newEntry.title}
              onChange={(e) => setNewEntry(prev => ({ ...prev, title: e.target.value }))}
              className="border-stone-200"
            />
            
            <div className="grid grid-cols-2 gap-4">
              <Select value={newEntry.type} onValueChange={(v) => setNewEntry(prev => ({ ...prev, type: v }))}>
                <SelectTrigger className="border-stone-200">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(typeConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      <span className="flex items-center gap-2">
                        <config.icon className="w-4 h-4" />
                        {config.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={newEntry.mood} onValueChange={(v) => setNewEntry(prev => ({ ...prev, mood: v }))}>
                <SelectTrigger className="border-stone-200">
                  <SelectValue placeholder="Mood" />
                </SelectTrigger>
                <SelectContent>
                  {moodOptions.map(mood => (
                    <SelectItem key={mood} value={mood} className="capitalize">{mood}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="min-h-64">
              <ReactQuill
                value={newEntry.content}
                onChange={(content) => setNewEntry(prev => ({ ...prev, content }))}
                placeholder="Start writing..."
                className="h-48"
              />
            </div>

            <div className="flex justify-end gap-3 pt-12">
              <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button
                onClick={() => createMutation.mutate(newEntry)}
                disabled={!newEntry.title || !newEntry.content || createMutation.isPending}
                className="bg-purple-500 hover:bg-purple-600 text-white"
              >
                {createMutation.isPending ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View/Edit Modal */}
      <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedEntry && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <DialogTitle className="flex items-center gap-2">
                    {React.createElement(typeConfig[selectedEntry.type]?.icon || BookOpen, {
                      className: `w-5 h-5 text-${typeConfig[selectedEntry.type]?.color || 'purple'}-500`
                    })}
                    {selectedEntry.title}
                  </DialogTitle>
                  
                  <button
                    onClick={() => setShowHistory(!showHistory)}
                    className="flex items-center gap-1 text-sm text-stone-500 hover:text-stone-700"
                  >
                    <History className="w-4 h-4" />
                    History
                    {showHistory ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>
                </div>
              </DialogHeader>

              {/* Version History */}
              <AnimatePresence>
                {showHistory && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-stone-50 rounded-lg p-4 mb-4 max-h-40 overflow-y-auto">
                      <h4 className="text-sm font-medium text-stone-600 mb-2">Edit History</h4>
                      <div className="space-y-2">
                        {selectedEntry.versions?.slice().reverse().map((version, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-stone-500">
                            <User className="w-3 h-3" />
                            <span>{version.editor}</span>
                            <span>•</span>
                            <span>{moment(version.timestamp).fromNow()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Editor */}
              <div className="min-h-96">
                <ReactQuill
                  value={editContent}
                  onChange={setEditContent}
                  className="h-80"
                />
              </div>

              <div className="flex items-center justify-between pt-12">
                <div className="flex items-center gap-2 text-sm text-stone-400">
                  <Clock className="w-4 h-4" />
                  <span>Last edited {moment(selectedEntry.updated_date).fromNow()}</span>
                </div>
                
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setSelectedEntry(null)}>Close</Button>
                  <Button
                    onClick={saveEdit}
                    disabled={updateMutation.isPending}
                    className="bg-purple-500 hover:bg-purple-600 text-white"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {updateMutation.isPending ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}