import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Clock, MapPin, Users, CheckCircle2, XCircle, Clock4, AlertCircle, Save } from 'lucide-react';
import { format, isToday, parseISO, isBefore, startOfDay } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { Slider } from '@/components/ui/slider';

const statusOptions = [
  { value: 'present', label: 'Present', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
  { value: 'absent', label: 'Absent', icon: XCircle, color: 'text-red-600 bg-red-50' },
  { value: 'late', label: 'Late', icon: Clock4, color: 'text-amber-600 bg-amber-50' },
  { value: 'excused', label: 'Excused', icon: AlertCircle, color: 'text-blue-600 bg-blue-50' },
];

export default function Attendance() {
  const queryClient = useQueryClient();
  const [selectedSession, setSelectedSession] = useState(null);
  const [attendanceData, setAttendanceData] = useState({});
  const [saving, setSaving] = useState(false);

  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.ScheduledSession.list('-date', 100),
  });

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => base44.entities.Participant.list('-created_date', 500),
  });

  const { data: existingAttendance = [], refetch: refetchAttendance } = useQuery({
    queryKey: ['attendance', selectedSession?.id],
    queryFn: () => selectedSession 
      ? base44.entities.Attendance.filter({ session_id: selectedSession.id })
      : [],
    enabled: !!selectedSession,
  });

  // Filter sessions that are today or in the past
  const availableSessions = sessions.filter(s => {
    const sessionDate = parseISO(s.date);
    return isBefore(sessionDate, startOfDay(new Date())) || isToday(sessionDate);
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  // Get participants for the selected session's city
  const sessionParticipants = selectedSession 
    ? participants.filter(p => p.city === selectedSession.city && p.status === 'active')
    : [];

  // Initialize attendance data when session changes
  React.useEffect(() => {
    if (selectedSession && sessionParticipants.length > 0) {
      const initial = {};
      sessionParticipants.forEach(p => {
        const existing = existingAttendance.find(a => a.participant_id === p.id);
        initial[p.id] = {
          status: existing?.status || 'present',
          engagement_score: existing?.engagement_score || 3,
          notes: existing?.notes || '',
          existing_id: existing?.id || null
        };
      });
      setAttendanceData(initial);
    }
  }, [selectedSession, sessionParticipants.length, existingAttendance]);

  const handleStatusChange = (participantId, status) => {
    setAttendanceData(prev => ({
      ...prev,
      [participantId]: { ...prev[participantId], status }
    }));
  };

  const handleEngagementChange = (participantId, score) => {
    setAttendanceData(prev => ({
      ...prev,
      [participantId]: { ...prev[participantId], engagement_score: score[0] }
    }));
  };

  const saveAttendance = async () => {
    setSaving(true);
    
    for (const participantId of Object.keys(attendanceData)) {
      const data = attendanceData[participantId];
      const participant = sessionParticipants.find(p => p.id === participantId);
      
      const record = {
        session_id: selectedSession.id,
        participant_id: participantId,
        participant_name: participant?.full_name || '',
        status: data.status,
        engagement_score: data.status === 'present' || data.status === 'late' ? data.engagement_score : null,
        notes: data.notes
      };

      if (data.existing_id) {
        await base44.entities.Attendance.update(data.existing_id, record);
      } else {
        await base44.entities.Attendance.create(record);
      }
    }

    refetchAttendance();
    queryClient.invalidateQueries(['attendance']);
    setSaving(false);
  };

  const getAttendanceStats = () => {
    const values = Object.values(attendanceData);
    return {
      present: values.filter(v => v.status === 'present').length,
      late: values.filter(v => v.status === 'late').length,
      absent: values.filter(v => v.status === 'absent').length,
      excused: values.filter(v => v.status === 'excused').length,
      total: values.length
    };
  };

  const stats = getAttendanceStats();

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Attendance</h1>
        <p className="text-slate-500 mt-1">Record and track session attendance</p>
      </div>

      {/* Session Selector */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Select Session</CardTitle>
        </CardHeader>
        <CardContent>
          <Select 
            value={selectedSession?.id || ''} 
            onValueChange={(id) => setSelectedSession(sessions.find(s => s.id === id))}
          >
            <SelectTrigger className="w-full max-w-md">
              <SelectValue placeholder="Choose a session to record attendance" />
            </SelectTrigger>
            <SelectContent>
              {availableSessions.map(session => (
                <SelectItem key={session.id} value={session.id}>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{session.title}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-500">
                      {format(new Date(session.date), 'MMM d, yyyy')}
                    </span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-500 capitalize">{session.city}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Selected Session Info & Attendance */}
      {selectedSession && (
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedSession.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Session Details */}
            <Card className="mb-6">
              <CardContent className="py-4">
                <div className="flex flex-wrap items-center gap-6">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Calendar className="w-5 h-5 text-[#C9A227]" />
                    {format(new Date(selectedSession.date), 'EEEE, MMMM d, yyyy')}
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Clock className="w-5 h-5 text-[#C9A227]" />
                    {selectedSession.start_time} - {selectedSession.end_time}
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <MapPin className="w-5 h-5 text-[#C9A227]" />
                    {selectedSession.city?.charAt(0).toUpperCase() + selectedSession.city?.slice(1)}
                    {selectedSession.location && ` • ${selectedSession.location}`}
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Users className="w-5 h-5 text-[#C9A227]" />
                    {sessionParticipants.length} participants
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-emerald-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-emerald-600">{stats.present}</p>
                <p className="text-sm text-emerald-600">Present</p>
              </div>
              <div className="bg-amber-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-amber-600">{stats.late}</p>
                <p className="text-sm text-amber-600">Late</p>
              </div>
              <div className="bg-red-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
                <p className="text-sm text-red-600">Absent</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-blue-600">{stats.excused}</p>
                <p className="text-sm text-blue-600">Excused</p>
              </div>
            </div>

            {/* Attendance List */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Participant Attendance</CardTitle>
                <Button 
                  onClick={saveAttendance}
                  disabled={saving || sessionParticipants.length === 0}
                  className="bg-[#C9A227] hover:bg-[#9A7B1A] text-[#1A1A1A]"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? 'Saving...' : 'Save Attendance'}
                </Button>
              </CardHeader>
              <CardContent>
                {sessionParticipants.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No active participants in {selectedSession.city}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sessionParticipants.map((participant, index) => {
                      const data = attendanceData[participant.id] || { status: 'present', engagement_score: 3 };
                      return (
                        <motion.div
                          key={participant.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-slate-50"
                        >
                          <div className="flex items-center gap-3 min-w-[200px]">
                            <div className="w-10 h-10 rounded-full bg-[#C9A227]/10 flex items-center justify-center">
                              <span className="text-[#9A7B1A] font-semibold">
                                {participant.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                              </span>
                            </div>
                            <span className="font-medium text-slate-900">{participant.full_name}</span>
                          </div>

                          <div className="flex flex-wrap gap-2 flex-1">
                            {statusOptions.map(option => {
                              const Icon = option.icon;
                              const isSelected = data.status === option.value;
                              return (
                                <button
                                  key={option.value}
                                  onClick={() => handleStatusChange(participant.id, option.value)}
                                  className={`
                                    flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                                    ${isSelected ? option.color + ' ring-2 ring-offset-1' : 'bg-white text-slate-500 hover:bg-slate-100'}
                                  `}
                                >
                                  <Icon className="w-4 h-4" />
                                  {option.label}
                                </button>
                              );
                            })}
                          </div>

                          {(data.status === 'present' || data.status === 'late') && (
                            <div className="flex items-center gap-3 min-w-[180px]">
                              <span className="text-xs text-slate-500">Engagement:</span>
                              <Slider
                                value={[data.engagement_score || 3]}
                                onValueChange={(v) => handleEngagementChange(participant.id, v)}
                                min={1}
                                max={5}
                                step={1}
                                className="flex-1"
                              />
                              <span className="text-sm font-medium text-[#C9A227] w-4">{data.engagement_score || 3}</span>
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      )}

      {!selectedSession && (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Select a Session</h3>
          <p className="text-slate-500">Choose a session above to record attendance</p>
        </div>
      )}
    </div>
  );
}