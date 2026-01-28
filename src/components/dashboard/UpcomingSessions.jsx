import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Clock, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function UpcomingSessions({ sessions }) {
  if (!sessions || sessions.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Upcoming Sessions</h3>
        <div className="text-center py-8 text-slate-400">
          <p>No upcoming sessions scheduled</p>
          <Link 
            to={createPageUrl('Schedule')} 
            className="text-[#C9A227] hover:underline mt-2 inline-block"
          >
            Schedule a session →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Upcoming Sessions</h3>
        <Link 
          to={createPageUrl('Schedule')} 
          className="text-sm text-[#C9A227] hover:text-[#9A7B1A] font-medium"
        >
          View all →
        </Link>
      </div>
      <div className="space-y-4">
        {sessions.slice(0, 5).map((session, index) => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <div className="w-14 h-14 rounded-xl bg-[#1A1A1A] text-white flex flex-col items-center justify-center shrink-0">
              <span className="text-xs font-medium text-[#C9A227]">
                {format(new Date(session.date), 'MMM')}
              </span>
              <span className="text-lg font-bold leading-none">
                {format(new Date(session.date), 'd')}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-slate-900 truncate">{session.title}</h4>
              <div className="flex flex-wrap gap-3 mt-2 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {session.start_time}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {session.city?.charAt(0).toUpperCase() + session.city?.slice(1)}
                </span>
              </div>
            </div>
            <span className={`
              px-3 py-1 rounded-full text-xs font-medium shrink-0
              ${session.status === 'scheduled' ? 'bg-[#C9A227]/10 text-[#9A7B1A]' : 
                session.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 
                'bg-emerald-100 text-emerald-700'}
            `}>
              {session.status?.replace('_', ' ')}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}