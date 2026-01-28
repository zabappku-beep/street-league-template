import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar, Plus, Clock, MapPin, User, ChevronLeft, ChevronRight, Trash2, Edit2 } from 'lucide-react';
import { format, addDays, startOfWeek, addWeeks, subWeeks, isSameDay, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const cities = [
  'london', 'birmingham', 'manchester', 'leeds', 'glasgow', 
  'edinburgh', 'liverpool', 'newcastle', 'bristol', 'nottingham'
];

export default function Schedule() {
  const queryClient = useQueryClient();
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [cityFilter, setCityFilter] = useState('all');

  const urlParams = new URLSearchParams(window.location.search);
  const preselectedWorkshop = urlParams.get('workshop');

  const [newSession, setNewSession] = useState({
    workshop_id: preselectedWorkshop || '',
    title: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    start_time: '09:00',
    end_time: '10:00',
    location: '',
    city: 'london',
    facilitator: '',
    max_participants: 20,
    notes: '',
    week_number: 1,
    status: 'scheduled'
  });

  const { data: sessions = [], refetch } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.ScheduledSession.list('-date', 200),
  });

  const { data: workshops = [] } = useQuery({
    queryKey: ['workshops'],
    queryFn: () => base44.entities.Workshop.list('-created_date', 100),
  });

  useEffect(() => {
    if (preselectedWorkshop && workshops.length > 0) {
      const workshop = workshops.find(w => w.id === preselectedWorkshop);
      if (workshop) {
        setNewSession(prev => ({
          ...prev,
          workshop_id: workshop.id,
          title: workshop.title,
        }));
        setShowAddModal(true);
      }
    }
  }, [preselectedWorkshop, workshops]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ScheduledSession.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['sessions']);
      setShowAddModal(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ScheduledSession.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['sessions']);
      setSelectedSession(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ScheduledSession.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['sessions']);
      setSelectedSession(null);
    }
  });

  const resetForm = () => {
    setNewSession({
      workshop_id: '',
      title: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      start_time: '09:00',
      end_time: '10:00',
      location: '',
      city: 'london',
      facilitator: '',
      max_participants: 20,
      notes: '',
      week_number: 1,
      status: 'scheduled'
    });
  };

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeek, i));
  
  const getSessionsForDay = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return sessions.filter(s => {
      const matchesDate = s.date === dateStr;
      const matchesCity = cityFilter === 'all' || s.city === cityFilter;
      return matchesDate && matchesCity;
    }).sort((a, b) => a.start_time?.localeCompare(b.start_time));
  };

  const handleWorkshopSelect = (workshopId) => {
    const workshop = workshops.find(w => w.id === workshopId);
    setNewSession({
      ...newSession,
      workshop_id: workshopId,
      title: workshop?.title || '',
    });
  };

  const handleSaveSession = () => {
    if (selectedSession) {
      updateMutation.mutate({ id: selectedSession.id, data: newSession });
    } else {
      createMutation.mutate(newSession);
    }
  };

  const openEditModal = (session) => {
    setNewSession({
      workshop_id: session.workshop_id || '',
      title: session.title || '',
      date: session.date || '',
      start_time: session.start_time || '09:00',
      end_time: session.end_time || '10:00',
      location: session.location || '',
      city: session.city || 'london',
      facilitator: session.facilitator || '',
      max_participants: session.max_participants || 20,
      notes: session.notes || '',
      week_number: session.week_number || 1,
      status: session.status || 'scheduled'
    });
    setSelectedSession(session);
    setShowAddModal(true);
  };

  const statusColors = {
    scheduled: 'bg-[#C9A227]/20 border-[#C9A227] text-[#9A7B1A]',
    in_progress: 'bg-blue-50 border-blue-300 text-blue-700',
    completed: 'bg-emerald-50 border-emerald-300 text-emerald-700',
    cancelled: 'bg-slate-100 border-slate-300 text-slate-500'
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Schedule</h1>
          <p className="text-slate-500 mt-1">Plan and manage your workshop sessions</p>
        </div>
        <Button 
          onClick={() => { resetForm(); setSelectedSession(null); setShowAddModal(true); }}
          className="bg-[#C9A227] hover:bg-[#9A7B1A] text-[#1A1A1A]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Schedule Session
        </Button>
      </div>

      {/* Week Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 bg-white p-4 rounded-2xl border border-slate-100">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="font-semibold text-slate-900 min-w-[200px] text-center">
            {format(currentWeek, 'MMM d')} - {format(addDays(currentWeek, 6), 'MMM d, yyyy')}
          </span>
          <Button variant="outline" size="icon" onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            onClick={() => setCurrentWeek(startOfWeek(new Date(), { weekStartsOn: 1 }))}
            className="text-[#C9A227] hover:text-[#9A7B1A]"
          >
            Today
          </Button>
        </div>
        <Select value={cityFilter} onValueChange={setCityFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by city" />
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
      </div>

      {/* Week Grid */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {weekDays.map((day, index) => {
          const daySessions = getSessionsForDay(day);
          const isToday = isSameDay(day, new Date());
          
          return (
            <motion.div
              key={day.toISOString()}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`
                bg-white rounded-2xl border overflow-hidden min-h-[200px]
                ${isToday ? 'border-[#C9A227] ring-2 ring-[#C9A227]/20' : 'border-slate-100'}
              `}
            >
              <div className={`
                p-3 text-center border-b
                ${isToday ? 'bg-[#C9A227] text-[#1A1A1A]' : 'bg-slate-50'}
              `}>
                <p className="text-xs font-medium uppercase tracking-wider opacity-70">
                  {format(day, 'EEE')}
                </p>
                <p className="text-lg font-bold">{format(day, 'd')}</p>
              </div>
              <div className="p-2 space-y-2 max-h-[300px] overflow-y-auto">
                <AnimatePresence>
                  {daySessions.map((session) => (
                    <motion.div
                      key={session.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      onClick={() => openEditModal(session)}
                      className={`
                        p-2 rounded-lg border cursor-pointer hover:shadow-md transition-all text-xs
                        ${statusColors[session.status] || statusColors.scheduled}
                      `}
                    >
                      <p className="font-semibold truncate">{session.title}</p>
                      <div className="flex items-center gap-1 mt-1 text-[10px] opacity-70">
                        <Clock className="w-3 h-3" />
                        {session.start_time}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 text-[10px] opacity-70">
                        <MapPin className="w-3 h-3" />
                        {session.city?.charAt(0).toUpperCase() + session.city?.slice(1)}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {daySessions.length === 0 && (
                  <p className="text-center text-slate-300 text-xs py-4">No sessions</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Add/Edit Session Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedSession ? 'Edit Session' : 'Schedule New Session'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Workshop</Label>
              <Select value={newSession.workshop_id} onValueChange={handleWorkshopSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a workshop" />
                </SelectTrigger>
                <SelectContent>
                  {workshops.map(w => (
                    <SelectItem key={w.id} value={w.id}>{w.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Session Title</Label>
              <Input
                value={newSession.title}
                onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                placeholder="Session title"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={newSession.date}
                  onChange={(e) => setNewSession({ ...newSession, date: e.target.value })}
                />
              </div>
              <div>
                <Label>Week #</Label>
                <Input
                  type="number"
                  value={newSession.week_number}
                  onChange={(e) => setNewSession({ ...newSession, week_number: parseInt(e.target.value) || 1 })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start Time</Label>
                <Input
                  type="time"
                  value={newSession.start_time}
                  onChange={(e) => setNewSession({ ...newSession, start_time: e.target.value })}
                />
              </div>
              <div>
                <Label>End Time</Label>
                <Input
                  type="time"
                  value={newSession.end_time}
                  onChange={(e) => setNewSession({ ...newSession, end_time: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>City</Label>
                <Select value={newSession.city} onValueChange={(v) => setNewSession({ ...newSession, city: v })}>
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
              <div>
                <Label>Max Participants</Label>
                <Input
                  type="number"
                  value={newSession.max_participants}
                  onChange={(e) => setNewSession({ ...newSession, max_participants: parseInt(e.target.value) || 20 })}
                />
              </div>
            </div>
            <div>
              <Label>Location / Venue</Label>
              <Input
                value={newSession.location}
                onChange={(e) => setNewSession({ ...newSession, location: e.target.value })}
                placeholder="e.g. Community Centre, Room A"
              />
            </div>
            <div>
              <Label>Facilitator</Label>
              <Input
                value={newSession.facilitator}
                onChange={(e) => setNewSession({ ...newSession, facilitator: e.target.value })}
                placeholder="Staff member name"
              />
            </div>
            {selectedSession && (
              <div>
                <Label>Status</Label>
                <Select value={newSession.status} onValueChange={(v) => setNewSession({ ...newSession, status: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label>Notes</Label>
              <Textarea
                value={newSession.notes}
                onChange={(e) => setNewSession({ ...newSession, notes: e.target.value })}
                placeholder="Any additional notes..."
                rows={2}
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4 border-t">
            {selectedSession && (
              <Button 
                variant="destructive" 
                onClick={() => deleteMutation.mutate(selectedSession.id)}
                className="mr-auto"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveSession}
              disabled={!newSession.title || !newSession.date}
              className="bg-[#C9A227] hover:bg-[#9A7B1A] text-[#1A1A1A]"
            >
              {selectedSession ? 'Save Changes' : 'Schedule Session'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}