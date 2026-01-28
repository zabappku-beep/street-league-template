import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Plus, ClipboardCheck, UserPlus, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

const actions = [
  { 
    label: 'Schedule Session', 
    page: 'Schedule', 
    icon: Plus, 
    color: 'bg-[#C9A227] text-[#1A1A1A]' 
  },
  { 
    label: 'Take Attendance', 
    page: 'Attendance', 
    icon: ClipboardCheck, 
    color: 'bg-[#1A1A1A] text-white' 
  },
  { 
    label: 'Add Participant', 
    page: 'Participants', 
    icon: UserPlus, 
    color: 'bg-emerald-500 text-white' 
  },
  { 
    label: 'Browse Curriculum', 
    page: 'Curriculum', 
    icon: BookOpen, 
    color: 'bg-blue-500 text-white' 
  },
];

export default function QuickActions() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
            >
              <Link
                to={createPageUrl(action.page)}
                className={`
                  flex flex-col items-center justify-center p-4 rounded-xl ${action.color}
                  hover:opacity-90 transition-all duration-200 hover:scale-[1.02] text-center
                `}
              >
                <Icon className="w-5 h-5 mb-2" />
                <span className="text-sm font-medium">{action.label}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}