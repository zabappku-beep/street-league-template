import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter, Plus, BookOpen } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import WorkshopCard from '../components/curriculum/WorkshopCard';
import WorkshopModal from '../components/curriculum/WorkshopModal';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const categories = [
  { value: 'all', label: 'All Categories' },
  { value: 'employability', label: 'Employability' },
  { value: 'sports', label: 'Sports' },
  { value: 'wellbeing', label: 'Wellbeing' },
  { value: 'life_skills', label: 'Life Skills' },
  { value: 'digital_skills', label: 'Digital Skills' },
  { value: 'interview_prep', label: 'Interview Prep' },
  { value: 'cv_building', label: 'CV Building' },
];

export default function Curriculum() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedWorkshop, setSelectedWorkshop] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newWorkshop, setNewWorkshop] = useState({
    title: '',
    description: '',
    category: 'employability',
    duration_minutes: 60,
    difficulty_level: 'beginner',
    target_group: '',
    learning_outcomes: [],
    materials: [],
  });

  const { data: workshops = [], refetch } = useQuery({
    queryKey: ['workshops'],
    queryFn: () => base44.entities.Workshop.list('-created_date', 100),
  });

  const filteredWorkshops = workshops.filter(w => {
    const matchesSearch = w.title?.toLowerCase().includes(search.toLowerCase()) ||
                          w.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || w.category === category;
    return matchesSearch && matchesCategory && w.is_active !== false;
  });

  const handleAddWorkshop = async () => {
    await base44.entities.Workshop.create(newWorkshop);
    refetch();
    setShowAddModal(false);
    setNewWorkshop({
      title: '',
      description: '',
      category: 'employability',
      duration_minutes: 60,
      difficulty_level: 'beginner',
      target_group: '',
      learning_outcomes: [],
      materials: [],
    });
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Curriculum Library</h1>
          <p className="text-slate-500 mt-1">Browse and select workshops for your sessions</p>
        </div>
        <Button 
          onClick={() => setShowAddModal(true)}
          className="bg-[#C9A227] hover:bg-[#9A7B1A] text-[#1A1A1A]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Workshop
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Search workshops..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map(cat => (
              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Workshop Grid */}
      {filteredWorkshops.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No workshops found</h3>
          <p className="text-slate-500 mb-4">
            {search || category !== 'all' 
              ? 'Try adjusting your search or filters' 
              : 'Get started by adding your first workshop'}
          </p>
          <Button 
            onClick={() => setShowAddModal(true)}
            className="bg-[#C9A227] hover:bg-[#9A7B1A] text-[#1A1A1A]"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Workshop
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorkshops.map((workshop, i) => (
            <WorkshopCard 
              key={workshop.id} 
              workshop={workshop} 
              onSelect={setSelectedWorkshop}
              index={i}
            />
          ))}
        </div>
      )}

      {/* Workshop Detail Modal */}
      <WorkshopModal 
        workshop={selectedWorkshop}
        open={!!selectedWorkshop}
        onClose={() => setSelectedWorkshop(null)}
      />

      {/* Add Workshop Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Workshop</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Title *</Label>
              <Input
                value={newWorkshop.title}
                onChange={(e) => setNewWorkshop({ ...newWorkshop, title: e.target.value })}
                placeholder="Workshop title"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={newWorkshop.description}
                onChange={(e) => setNewWorkshop({ ...newWorkshop, description: e.target.value })}
                placeholder="What will participants learn?"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Category *</Label>
                <Select 
                  value={newWorkshop.category}
                  onValueChange={(v) => setNewWorkshop({ ...newWorkshop, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.slice(1).map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Duration (min) *</Label>
                <Input
                  type="number"
                  value={newWorkshop.duration_minutes}
                  onChange={(e) => setNewWorkshop({ ...newWorkshop, duration_minutes: parseInt(e.target.value) || 60 })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Difficulty</Label>
                <Select 
                  value={newWorkshop.difficulty_level}
                  onValueChange={(v) => setNewWorkshop({ ...newWorkshop, difficulty_level: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Target Group</Label>
                <Input
                  value={newWorkshop.target_group}
                  onChange={(e) => setNewWorkshop({ ...newWorkshop, target_group: e.target.value })}
                  placeholder="e.g. 16-25"
                />
              </div>
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => setShowAddModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleAddWorkshop}
              disabled={!newWorkshop.title || !newWorkshop.category}
              className="flex-1 bg-[#C9A227] hover:bg-[#9A7B1A] text-[#1A1A1A]"
            >
              Add Workshop
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}