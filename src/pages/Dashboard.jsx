import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Users, Calendar, ClipboardCheck, TrendingUp, Award, Target } from 'lucide-react';
import StatsCard from '../components/dashboard/StatsCard';
import UpcomingSessions from '../components/dashboard/UpcomingSessions';
import QuickActions from '../components/dashboard/QuickActions';
import RecentActivity from '../components/dashboard/RecentActivity';
import { format } from 'date-fns';

export default function Dashboard() {
  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => base44.entities.Participant.list('-created_date', 100),
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.ScheduledSession.list('-date', 50),
  });

  const { data: attendance = [] } = useQuery({
    queryKey: ['attendance'],
    queryFn: () => base44.entities.Attendance.list('-created_date', 50),
  });

  const today = format(new Date(), 'yyyy-MM-dd');
  const upcomingSessions = sessions.filter(s => s.date >= today && s.status !== 'cancelled');
  const activeParticipants = participants.filter(p => p.status === 'active');
  const positiveOutcomes = participants.filter(p => 
    ['employment', 'education', 'training', 'apprenticeship'].includes(p.outcome)
  );

  const attendanceRate = attendance.length > 0 
    ? Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100)
    : 0;

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back! Here's your programme overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Active Participants"
          value={activeParticipants.length}
          subtitle="Currently enrolled"
          icon={Users}
          delay={0}
        />
        <StatsCard
          title="Upcoming Sessions"
          value={upcomingSessions.length}
          subtitle="Scheduled"
          icon={Calendar}
          delay={0.1}
        />
        <StatsCard
          title="Attendance Rate"
          value={`${attendanceRate}%`}
          subtitle="Overall average"
          icon={ClipboardCheck}
          trend={attendanceRate > 75 ? '+5%' : '-2%'}
          trendUp={attendanceRate > 75}
          delay={0.2}
        />
        <StatsCard
          title="Positive Outcomes"
          value={positiveOutcomes.length}
          subtitle="Into work/education"
          icon={Award}
          delay={0.3}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Upcoming Sessions */}
        <div className="lg:col-span-2">
          <UpcomingSessions sessions={upcomingSessions} />
        </div>

        {/* Right Column - Quick Actions & Activity */}
        <div className="space-y-6">
          <QuickActions />
          <RecentActivity 
            attendance={attendance} 
            participants={participants} 
          />
        </div>
      </div>
    </div>
  );
}