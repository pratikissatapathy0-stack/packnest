import {
  Baby,
  Briefcase,
  CalendarRange,
  Clock,
  Compass,
  FileText,
  Gift,
  Globe2,
  HeartPulse,
  Home,
  Mountain,
  Shirt,
  Smartphone,
  Sparkles,
  Sun,
  Umbrella,
} from 'lucide-react';

const ICON_MAP = {
  Baby,
  Briefcase,
  CalendarRange,
  Clock,
  Compass,
  FileText,
  Gift,
  Globe2,
  HeartPulse,
  Home,
  Mountain,
  Shirt,
  Smartphone,
  Sparkles,
  Sun,
  Umbrella,
};

export function DynamicIcon({ name, size = 18, strokeWidth = 1.9, className = '' }) {
  const Icon = ICON_MAP[name] || Briefcase;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} />;
}
