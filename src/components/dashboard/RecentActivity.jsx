import { format } from 'date-fns';
import { CheckCircle2, UserPlus, Calendar, Award } from 'lucide-react';

export default function RecentActivity({ attendance = [], participants = [] }) {
  // Combine and sort recent activities
  const activities = [
    ...attendance.slice(0, 3).map(a => ({
      type: 'attendance',
      icon: CheckCircle2,
      text: `${a.participant_name} marked ${a.status}`,
      time: a.created_date,
      color: 'text-emerald-500 bg-emerald-50'
    })),
    ...participants.slice(0, 3).map(p => ({
      type: 'participant',
      icon: UserPlus,
      text: `${p.full_name} joined the programme`,
      time: p.created_date,
      color: 'text-blue-500 bg-blue-50'
    }))
  ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 6);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Activity</h3>
      {activities.length === 0 ? (
        <p className="text-slate-400 text-center py-4">No recent activity</p>
      ) : (
        <div className="space-y-4">
          {activities.map((activity, index) => {
            const Icon = activity.icon;
            return (
              <div key={index} className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${activity.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 truncate">{activity.text}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {activity.time && format(new Date(activity.time), 'MMM d, h:mm a')}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}