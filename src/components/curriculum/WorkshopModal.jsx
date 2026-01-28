import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Users, CheckCircle2, FileText, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

const categoryColors = {
  employability: 'bg-blue-100 text-blue-700',
  sports: 'bg-emerald-100 text-emerald-700',
  wellbeing: 'bg-purple-100 text-purple-700',
  life_skills: 'bg-amber-100 text-amber-700',
  digital_skills: 'bg-cyan-100 text-cyan-700',
  interview_prep: 'bg-rose-100 text-rose-700',
  cv_building: 'bg-indigo-100 text-indigo-700',
};

export default function WorkshopModal({ workshop, open, onClose }) {
  if (!workshop) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge className={`${categoryColors[workshop.category] || 'bg-slate-100 text-slate-700'} font-medium`}>
              {workshop.category?.replace('_', ' ')}
            </Badge>
            {workshop.difficulty_level && (
              <Badge variant="outline">{workshop.difficulty_level}</Badge>
            )}
          </div>
          <DialogTitle className="text-2xl">{workshop.title}</DialogTitle>
        </DialogHeader>

        {workshop.image_url && (
          <div className="h-48 rounded-xl overflow-hidden bg-slate-100 -mx-2">
            <img 
              src={workshop.image_url} 
              alt={workshop.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="space-y-6 py-4">
          {/* Quick Info */}
          <div className="flex flex-wrap gap-4 p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-2 text-slate-600">
              <Clock className="w-5 h-5 text-[#C9A227]" />
              <span>{workshop.duration_minutes} minutes</span>
            </div>
            {workshop.target_group && (
              <div className="flex items-center gap-2 text-slate-600">
                <Users className="w-5 h-5 text-[#C9A227]" />
                <span>{workshop.target_group}</span>
              </div>
            )}
          </div>

          {/* Description */}
          {workshop.description && (
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Description</h4>
              <p className="text-slate-600 leading-relaxed">{workshop.description}</p>
            </div>
          )}

          {/* Learning Outcomes */}
          {workshop.learning_outcomes?.length > 0 && (
            <div>
              <h4 className="font-semibold text-slate-900 mb-3">Learning Outcomes</h4>
              <ul className="space-y-2">
                {workshop.learning_outcomes.map((outcome, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-slate-600">{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Materials */}
          {workshop.materials?.length > 0 && (
            <div>
              <h4 className="font-semibold text-slate-900 mb-3">Required Materials</h4>
              <ul className="space-y-2">
                {workshop.materials.map((material, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <FileText className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
                    <span className="text-slate-600">{material}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Close
          </Button>
          <Link to={`${createPageUrl('Schedule')}?workshop=${workshop.id}`} className="flex-1">
            <Button className="w-full bg-[#C9A227] hover:bg-[#9A7B1A] text-[#1A1A1A]">
              <Calendar className="w-4 h-4 mr-2" />
              Schedule Session
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}