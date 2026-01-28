import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, UserPlus, Mail, Phone, MapPin, Edit2, Trash2, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const cities = [
  'london', 'birmingham', 'manchester', 'leeds', 'glasgow', 
  'edinburgh', 'liverpool', 'newcastle', 'bristol', 'nottingham'
];

const statusColors = {
  active: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-blue-100 text-blue-700',
  withdrawn: 'bg-red-100 text-red-700',
  on_hold: 'bg-amber-100 text-amber-700'
};

const outcomeColors = {
  employment: 'bg-emerald-100 text-emerald-700',
  education: 'bg-blue-100 text-blue-700',
  training: 'bg-purple-100 text-purple-700',
  apprenticeship: 'bg-cyan-100 text-cyan-700',
  pending: 'bg-slate-100 text-slate-600',
  none: 'bg-slate-100 text-slate-500'
};

export default function Participants() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState(null);

  const emptyForm = {
    full_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    city: 'london',
    status: 'active',
    start_date: format(new Date(), 'yyyy-MM-dd'),
    end_date: '',
    outcome: 'pending',
    employer_name: '',
    notes: '',
    referral_source: ''
  };

  const [formData, setFormData] = useState(emptyForm);

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => base44.entities.Participant.list('-created_date', 500),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Participant.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['participants']);
      setShowModal(false);
      setFormData(emptyForm);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Participant.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['participants']);
      setShowModal(false);
      setEditingParticipant(null);
      setFormData(emptyForm);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Participant.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['participants']);
      setShowModal(false);
      setEditingParticipant(null);
    }
  });

  const filtered = participants.filter(p => {
    const matchesSearch = 
      p.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.email?.toLowerCase().includes(search.toLowerCase());
    const matchesCity = cityFilter === 'all' || p.city === cityFilter;
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesCity && matchesStatus;
  });

  const openEditModal = (participant) => {
    setEditingParticipant(participant);
    setFormData({
      full_name: participant.full_name || '',
      email: participant.email || '',
      phone: participant.phone || '',
      date_of_birth: participant.date_of_birth || '',
      city: participant.city || 'london',
      status: participant.status || 'active',
      start_date: participant.start_date || '',
      end_date: participant.end_date || '',
      outcome: participant.outcome || 'pending',
      employer_name: participant.employer_name || '',
      notes: participant.notes || '',
      referral_source: participant.referral_source || ''
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingParticipant) {
      updateMutation.mutate({ id: editingParticipant.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const openAddModal = () => {
    setEditingParticipant(null);
    setFormData(emptyForm);
    setShowModal(true);
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Participants</h1>
          <p className="text-slate-500 mt-1">Manage and track participant progress</p>
        </div>
        <Button 
          onClick={openAddModal}
          className="bg-[#C9A227] hover:bg-[#9A7B1A] text-[#1A1A1A]"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add Participant
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={cityFilter} onValueChange={setCityFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="City" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cities</SelectItem>
            {cities.map(city => (
              <SelectItem key={city} value={city}>
                {city.charAt(0).toUpperCase() + city.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="withdrawn">Withdrawn</SelectItem>
            <SelectItem value="on_hold">On Hold</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-slate-400">
                    No participants found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((p, index) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-slate-50 cursor-pointer"
                    onClick={() => openEditModal(p)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#C9A227]/10 flex items-center justify-center">
                          <span className="text-[#9A7B1A] font-semibold">
                            {p.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </span>
                        </div>
                        <span className="font-medium text-slate-900">{p.full_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {p.email && (
                          <div className="flex items-center gap-1 text-slate-600">
                            <Mail className="w-3 h-3" /> {p.email}
                          </div>
                        )}
                        {p.phone && (
                          <div className="flex items-center gap-1 text-slate-500 mt-0.5">
                            <Phone className="w-3 h-3" /> {p.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-slate-600">
                        <MapPin className="w-3 h-3" />
                        {p.city?.charAt(0).toUpperCase() + p.city?.slice(1)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[p.status] || statusColors.active}>
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={outcomeColors[p.outcome] || outcomeColors.pending}>
                        {p.outcome?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-500">
                      {p.start_date && format(new Date(p.start_date), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); openEditModal(p); }}>
                        <Edit2 className="w-4 h-4 text-slate-400" />
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingParticipant ? 'Edit Participant' : 'Add New Participant'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Full Name *</Label>
              <Input
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="John Smith"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <Label>Phone</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="07..."
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date of Birth</Label>
                <Input
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                />
              </div>
              <div>
                <Label>City *</Label>
                <Select value={formData.city} onValueChange={(v) => setFormData({ ...formData, city: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map(city => (
                      <SelectItem key={city} value={city}>
                        {city.charAt(0).toUpperCase() + city.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              <div>
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="withdrawn">Withdrawn</SelectItem>
                    <SelectItem value="on_hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Outcome</Label>
                <Select value={formData.outcome} onValueChange={(v) => setFormData({ ...formData, outcome: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="employment">Employment</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="training">Training</SelectItem>
                    <SelectItem value="apprenticeship">Apprenticeship</SelectItem>
                    <SelectItem value="none">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {formData.outcome === 'employment' && (
              <div>
                <Label>Employer Name</Label>
                <Input
                  value={formData.employer_name}
                  onChange={(e) => setFormData({ ...formData, employer_name: e.target.value })}
                  placeholder="Company name"
                />
              </div>
            )}
            <div>
              <Label>Referral Source</Label>
              <Input
                value={formData.referral_source}
                onChange={(e) => setFormData({ ...formData, referral_source: e.target.value })}
                placeholder="e.g. Job Centre, Self-referral"
              />
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t">
            {editingParticipant && (
              <Button 
                variant="destructive" 
                onClick={() => deleteMutation.mutate(editingParticipant.id)}
                className="mr-auto"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              disabled={!formData.full_name || !formData.city}
              className="bg-[#C9A227] hover:bg-[#9A7B1A] text-[#1A1A1A]"
            >
              {editingParticipant ? 'Save Changes' : 'Add Participant'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}