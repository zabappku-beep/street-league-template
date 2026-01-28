import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, Area, AreaChart
} from 'recharts';
import { Users, TrendingUp, Award, Calendar, MapPin, Target } from 'lucide-react';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { motion } from 'framer-motion';

const COLORS = ['#C9A227', '#1A1A1A', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B'];

const cities = [
  { value: 'all', label: 'All Cities' },
  { value: 'london', label: 'London' },
  { value: 'birmingham', label: 'Birmingham' },
  { value: 'manchester', label: 'Manchester' },
  { value: 'leeds', label: 'Leeds' },
  { value: 'glasgow', label: 'Glasgow' },
  { value: 'edinburgh', label: 'Edinburgh' },
  { value: 'liverpool', label: 'Liverpool' },
  { value: 'newcastle', label: 'Newcastle' },
  { value: 'bristol', label: 'Bristol' },
  { value: 'nottingham', label: 'Nottingham' },
];

export default function Reports() {
  const [cityFilter, setCityFilter] = useState('all');
  const [timeRange, setTimeRange] = useState('6');

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => base44.entities.Participant.list('-created_date', 1000),
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.ScheduledSession.list('-date', 500),
  });

  const { data: attendance = [] } = useQuery({
    queryKey: ['attendance'],
    queryFn: () => base44.entities.Attendance.list('-created_date', 2000),
  });

  // Filter data by city
  const filteredParticipants = useMemo(() => 
    cityFilter === 'all' 
      ? participants 
      : participants.filter(p => p.city === cityFilter),
    [participants, cityFilter]
  );

  const filteredSessions = useMemo(() => 
    cityFilter === 'all' 
      ? sessions 
      : sessions.filter(s => s.city === cityFilter),
    [sessions, cityFilter]
  );

  // Calculate key metrics
  const metrics = useMemo(() => {
    const active = filteredParticipants.filter(p => p.status === 'active');
    const completed = filteredParticipants.filter(p => p.status === 'completed');
    const positiveOutcomes = filteredParticipants.filter(p => 
      ['employment', 'education', 'training', 'apprenticeship'].includes(p.outcome)
    );

    return {
      totalParticipants: filteredParticipants.length,
      activeParticipants: active.length,
      completedParticipants: completed.length,
      positiveOutcomes: positiveOutcomes.length,
      outcomeRate: completed.length > 0 
        ? Math.round((positiveOutcomes.filter(p => p.status === 'completed').length / completed.length) * 100) 
        : 0
    };
  }, [filteredParticipants]);

  // Outcome distribution
  const outcomeData = useMemo(() => {
    const outcomes = { employment: 0, education: 0, training: 0, apprenticeship: 0, pending: 0, none: 0 };
    filteredParticipants.forEach(p => {
      outcomes[p.outcome || 'pending']++;
    });
    return Object.entries(outcomes)
      .filter(([_, count]) => count > 0)
      .map(([name, value]) => ({ 
        name: name.charAt(0).toUpperCase() + name.slice(1), 
        value 
      }));
  }, [filteredParticipants]);

  // City distribution
  const cityData = useMemo(() => {
    const cityCounts = {};
    participants.forEach(p => {
      cityCounts[p.city] = (cityCounts[p.city] || 0) + 1;
    });
    return Object.entries(cityCounts)
      .map(([city, count]) => ({ 
        city: city?.charAt(0).toUpperCase() + city?.slice(1), 
        participants: count 
      }))
      .sort((a, b) => b.participants - a.participants);
  }, [participants]);

  // Monthly enrollment trend
  const enrollmentTrend = useMemo(() => {
    const months = parseInt(timeRange);
    const data = [];
    
    for (let i = months - 1; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(new Date(), i));
      const monthEnd = endOfMonth(subMonths(new Date(), i));
      
      const enrolled = filteredParticipants.filter(p => {
        if (!p.start_date) return false;
        const startDate = parseISO(p.start_date);
        return isWithinInterval(startDate, { start: monthStart, end: monthEnd });
      }).length;

      const outcomes = filteredParticipants.filter(p => {
        if (!p.end_date || !['employment', 'education', 'training', 'apprenticeship'].includes(p.outcome)) return false;
        const endDate = parseISO(p.end_date);
        return isWithinInterval(endDate, { start: monthStart, end: monthEnd });
      }).length;

      data.push({
        month: format(monthStart, 'MMM'),
        enrolled,
        outcomes
      });
    }
    
    return data;
  }, [filteredParticipants, timeRange]);

  // Attendance stats
  const attendanceStats = useMemo(() => {
    if (attendance.length === 0) return { rate: 0, avgEngagement: 0 };
    
    const present = attendance.filter(a => a.status === 'present' || a.status === 'late').length;
    const rate = Math.round((present / attendance.length) * 100);
    
    const engagementScores = attendance.filter(a => a.engagement_score).map(a => a.engagement_score);
    const avgEngagement = engagementScores.length > 0 
      ? (engagementScores.reduce((a, b) => a + b, 0) / engagementScores.length).toFixed(1)
      : 0;

    return { rate, avgEngagement };
  }, [attendance]);

  // Sessions by status
  const sessionStats = useMemo(() => {
    const completed = filteredSessions.filter(s => s.status === 'completed').length;
    const scheduled = filteredSessions.filter(s => s.status === 'scheduled').length;
    const cancelled = filteredSessions.filter(s => s.status === 'cancelled').length;
    return [
      { name: 'Completed', value: completed, color: '#10B981' },
      { name: 'Scheduled', value: scheduled, color: '#C9A227' },
      { name: 'Cancelled', value: cancelled, color: '#EF4444' },
    ].filter(s => s.value > 0);
  }, [filteredSessions]);

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-slate-500 mt-1">Track impact and measure outcomes</p>
        </div>
        <div className="flex gap-3">
          <Select value={cityFilter} onValueChange={setCityFilter}>
            <SelectTrigger className="w-40">
              <MapPin className="w-4 h-4 mr-2 text-slate-400" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {cities.map(city => (
                <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-36">
              <Calendar className="w-4 h-4 mr-2 text-slate-400" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">Last 3 months</SelectItem>
              <SelectItem value="6">Last 6 months</SelectItem>
              <SelectItem value="12">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[
          { label: 'Total Participants', value: metrics.totalParticipants, icon: Users },
          { label: 'Active', value: metrics.activeParticipants, icon: TrendingUp },
          { label: 'Completed', value: metrics.completedParticipants, icon: Target },
          { label: 'Positive Outcomes', value: metrics.positiveOutcomes, icon: Award },
          { label: 'Outcome Rate', value: `${metrics.outcomeRate}%`, icon: TrendingUp },
        ].map((metric, i) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#C9A227]/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#C9A227]" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{metric.value}</p>
                      <p className="text-xs text-slate-500">{metric.label}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Enrollment & Outcomes Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Enrollment & Outcomes Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={enrollmentTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }} 
                />
                <Legend />
                <Area type="monotone" dataKey="enrolled" name="Enrolled" stroke="#C9A227" fill="#C9A227" fillOpacity={0.2} />
                <Area type="monotone" dataKey="outcomes" name="Positive Outcomes" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Outcome Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Outcome Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={outcomeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {outcomeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Participants by City */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Participants by City</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cityData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis dataKey="city" type="category" stroke="#94a3b8" width={100} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }} 
                />
                <Bar dataKey="participants" fill="#C9A227" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Attendance & Engagement */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center p-6 bg-slate-50 rounded-xl">
              <p className="text-4xl font-bold text-[#C9A227]">{attendanceStats.rate}%</p>
              <p className="text-slate-500 mt-1">Attendance Rate</p>
            </div>
            <div className="text-center p-6 bg-slate-50 rounded-xl">
              <p className="text-4xl font-bold text-[#1A1A1A]">{attendanceStats.avgEngagement}</p>
              <p className="text-slate-500 mt-1">Avg Engagement (1-5)</p>
            </div>
            <div className="text-center p-6 bg-slate-50 rounded-xl">
              <p className="text-4xl font-bold text-emerald-600">{filteredSessions.filter(s => s.status === 'completed').length}</p>
              <p className="text-slate-500 mt-1">Sessions Delivered</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}