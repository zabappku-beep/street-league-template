import { Clock, Users, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

const categoryColors = {
  employability: 'bg-blue-100 text-blue-700',
  sports: 'bg-emerald-100 text-emerald-700',
  wellbeing: 'bg-purple-100 text-purple-700',
  life_skills: 'bg-amber-100 text-amber-700',
  digital_skills: 'bg-cyan-100 text-cyan-700',
  interview_prep: 'bg-rose-100 text-rose-700',
  cv_building: 'bg-indigo-100 text-indigo-700',
};

const difficultyColors = {
  beginner: 'bg-emerald-50 text-emerald-600',
  intermediate: 'bg-amber-50 text-amber-600',
  advanced: 'bg-red-50 text-red-600',
};

export default function WorkshopCard({ workshop, onSelect, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      onClick={() => onSelect?.(workshop)}
      className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg hover:shadow-slate-100 transition-all duration-300 cursor-pointer group"
    >
      {workshop.image_url && (
        <div className="h-40 bg-slate-100 overflow-hidden">
          <img 
            src={workshop.image_url} 
            alt={workshop.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <Badge className={`${categoryColors[workshop.category] || 'bg-slate-100 text-slate-700'} font-medium`}>
            {workshop.category?.replace('_', ' ')}
          </Badge>
          {workshop.difficulty_level && (
            <Badge className={difficultyColors[workshop.difficulty_level]}>
              {workshop.difficulty_level}
            </Badge>
          )}
        </div>
        <h3 className="font-semibold text-slate-900 text-lg mb-2 group-hover:text-[#C9A227] transition-colors">
          {workshop.title}
        </h3>
        {workshop.description && (
          <p className="text-slate-500 text-sm line-clamp-2 mb-4">{workshop.description}</p>
        )}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {workshop.duration_minutes} min
            </span>
            {workshop.target_group && (
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {workshop.target_group}
              </span>
            )}
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-[#C9A227] transition-colors" />
        </div>
      </div>
    </motion.div>
  );
}