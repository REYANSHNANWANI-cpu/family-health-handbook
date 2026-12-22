import {
  Activity,
  Apple,
  BookOpen,
  Brain,
  BriefcaseMedical,
  Droplets,
  HeartPulse,
  Moon,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Thermometer,
} from 'lucide-react';

export function ChapterIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'Apple':
      return <Apple className={className} />;
    case 'BriefcaseMedical':
      return <BriefcaseMedical className={className} />;
    case 'Thermometer':
      return <Thermometer className={className} />;
    case 'Droplets':
      return <Droplets className={className} />;
    case 'Moon':
      return <Moon className={className} />;
    case 'Brain':
      return <Brain className={className} />;
    case 'Stethoscope':
      return <Stethoscope className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Activity':
      return <Activity className={className} />;
    case 'HeartPulse':
      return <HeartPulse className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

export const CATEGORY_STYLES: Record<
  string,
  { bg: string; text: string; border: string; dot: string }
> = {
  Nutrition: {
    bg: 'bg-[#ECF4EC]',
    text: 'text-[#255C3C]',
    border: 'border-[#C6DFC8]',
    dot: 'bg-[#367E54]',
  },
  'First Aid': {
    bg: 'bg-[#FBECE7]',
    text: 'text-[#9F3D20]',
    border: 'border-[#F0C6B7]',
    dot: 'bg-[#C86442]',
  },
  'Illness Care': {
    bg: 'bg-[#FDF4E5]',
    text: 'text-[#8C5B16]',
    border: 'border-[#EED8AC]',
    dot: 'bg-[#C78524]',
  },
  'Hygiene & Sleep': {
    bg: 'bg-[#E9F2F5]',
    text: 'text-[#21596B]',
    border: 'border-[#C0DCE4]',
    dot: 'bg-[#2E778E]',
  },
  'Mental Wellness': {
    bg: 'bg-[#F2EEF6]',
    text: 'text-[#513B6B]',
    border: 'border-[#D5C9E2]',
    dot: 'bg-[#6F5292]',
  },
  'Preventive Care': {
    bg: 'bg-[#E7F2EE]',
    text: 'text-[#1F5C4E]',
    border: 'border-[#BDD8CF]',
    dot: 'bg-[#2B6A5B]',
  },
  'Home Safety': {
    bg: 'bg-[#F5EFE9]',
    text: 'text-[#6A4A35]',
    border: 'border-[#DFCEC0]',
    dot: 'bg-[#8F6549]',
  },
  'Active Living': {
    bg: 'bg-[#EDF3E4]',
    text: 'text-[#3F5C1E]',
    border: 'border-[#CDDDAF]',
    dot: 'bg-[#5E8232]',
  },
};

export function getCategoryStyle(category: string) {
  return (
    CATEGORY_STYLES[category] || {
      bg: 'bg-[#E7EFEA]',
      text: 'text-[#17312A]',
      border: 'border-[#C6D5CD]',
      dot: 'bg-[#2B6A5B]',
    }
  );
}
