import React, { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Compass,
  HeartPulse,
  Landmark,
  MessageSquare,
} from 'lucide-react';
import { LanguageCode } from '../types/saarthi';
import {
  QUICK_ACTION_CARDS,
  QUICK_CATEGORY_LABELS,
  QUICK_QUESTIONS,
  QUICK_SECTION_TITLE,
  QuickCategory,
} from '../data/quickQuestions';

interface QuickStartSectionProps {
  language: LanguageCode;
  onSelectQuestion: (questionText: string) => void;
  onFocusInput: () => void;
}

const ACTION_ICONS: Record<'ask_anything' | QuickCategory, React.FC<{ className?: string }>> = {
  ask_anything: MessageSquare,
  government_schemes: Landmark,
  education: BookOpen,
  healthcare: HeartPulse,
  general_knowledge: Compass,
  career: Briefcase,
};

export const QuickStartSection: React.FC<QuickStartSectionProps> = ({
  language,
  onSelectQuestion,
  onFocusInput,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | QuickCategory>('all');

  const visibleCategories: QuickCategory[] =
    selectedCategory === 'all'
      ? ['government_schemes', 'education', 'healthcare', 'general_knowledge', 'career']
      : [selectedCategory];

  return (
    <div className="space-y-6">
      {/* 5 Quick Exploration Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2.5">
        {QUICK_ACTION_CARDS.map((card) => {
          const Icon = ACTION_ICONS[card.id];
          const isSelected = card.id !== 'ask_anything' && selectedCategory === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                if (card.id === 'ask_anything') {
                  setSelectedCategory('all');
                  onFocusInput();
                } else {
                  const nextCat: QuickCategory = card.id;
                  setSelectedCategory((cur) => (cur === nextCat ? 'all' : nextCat));
                }
              }}
              className={`text-left p-3.5 rounded-xl border transition-colors duration-150 cursor-pointer flex flex-col gap-1.5 ${
                isSelected
                  ? 'bg-[#211A44] border-[#7C5CFF] text-white'
                  : 'bg-[#121024]/85 border-white/10 hover:border-[#7C5CFF]/55 hover:bg-[#191434]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isSelected ? 'text-[#C6B6FF]' : 'text-[#9E88FF]'
                }`}
              />
              <span className="text-[13px] font-semibold text-white leading-snug">
                {card.title[language]}
              </span>
              <span className="text-[11px] text-[#A8A1CF] leading-snug">
                {card.subtitle[language]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Start with a Question — One-Click Instant Submission */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
          <h2 className="text-base font-semibold font-display text-white">
            {QUICK_SECTION_TITLE[language]}
          </h2>

          <div className="flex items-center gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#7C5CFF] text-white'
                  : 'text-[#AEA7D3] hover:text-white hover:bg-white/6'
              }`}
            >
              All ({QUICK_QUESTIONS.length})
            </button>
            {(Object.keys(QUICK_CATEGORY_LABELS) as QuickCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#7C5CFF] text-white'
                    : 'text-[#AEA7D3] hover:text-white hover:bg-white/6'
                }`}
              >
                {QUICK_CATEGORY_LABELS[cat][language]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {visibleCategories.map((cat) => {
            const items = QUICK_QUESTIONS.filter((q) => q.category === cat);
            return (
              <div key={cat} className="space-y-2">
                <h3 className="text-xs font-medium text-[#A69FCC]">
                  {QUICK_CATEGORY_LABELS[cat][language]}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {items.map((item) => {
                    const text = item.text[language];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectQuestion(text)}
                        className="group text-left px-3.5 py-3 rounded-xl bg-[#131026]/85 border border-white/10 hover:border-[#7C5CFF]/65 hover:bg-[#1B1638] text-[13px] text-[#E7E2FC] leading-snug transition-colors duration-150 cursor-pointer flex items-center justify-between gap-2.5"
                      >
                        <span className="min-w-0">{text}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#8E84C2] group-hover:text-white shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
