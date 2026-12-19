import React from 'react';
import { Award, FileText, Share2, Star, Trophy, X } from 'lucide-react';
import { RosesConfettiOverlay } from './RosesConfettiOverlay';

export interface ParentPraiseEvent {
  milestone: number;
  questionsSolved: number;
  examplesSolved: number;
  stars: number;
  passedExams: number;
}

interface ParentPraiseModalProps {
  event: ParentPraiseEvent | null;
  studentName: string;
  onClose: () => void;
  onOpenReport: () => void;
}

export const ParentPraiseModal: React.FC<ParentPraiseModalProps> = ({
  event,
  studentName,
  onClose,
  onOpenReport,
}) => {
  if (!event) return null;

  const cleanName = studentName.trim() || 'البطل';
  const shareText = `🌟 رسالة تهنئة لولي أمر الطالب/الطالبة «${cleanName}»:\nبفضل الله ومثابرته في لعبة «تعلم الاعداد الاولية»، يتقدم هذا الطالب بطريقة ممتازة!\nأنجز حتى الآن ${event.questionsSolved} سؤالاً صحيحاً و${event.examplesSolved} مثالاً واختباراً، وجمع ${event.stars} نجمة!\nشجعوه ليواصل هذا التميز 👏🏆`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-praise-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-xs sm:p-4"
    >
      <RosesConfettiOverlay active durationMs={3800} />

      <div className="book-page kid-pop relative z-10 w-full max-w-md overflow-hidden rounded-2xl border-2 border-amber-400 p-5 text-center shadow-2xl sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق الرسالة"
          className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 transition hover:bg-stone-200/70 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-300 bg-amber-100 text-amber-700 shadow-sm">
          <Award className="h-9 w-9" />
        </div>

        <p className="mt-3 text-xs font-extrabold text-amber-800">
          رسالة تقدير إلى ولي أمر الطالب/الطالبة
        </p>

        <h2
          id="parent-praise-title"
          className="book-heading mt-1.5 text-xl font-extrabold leading-snug text-sky-950 sm:text-2xl"
        >
          «{cleanName}» يتقدم بطريقة ممتازة!
        </h2>

        <p className="mt-2.5 text-sm font-semibold leading-relaxed text-slate-700">
          ما شاء الله! قام بحل الكثير من الأسئلة والأمثلة الصحيحة، ويُظهر
          فهماً رائعاً لأسرار الأعداد الأولية. شجّعوه لمواصلة هذا الأداء
          المميز!
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-2.5">
            <div className="text-xl font-black text-emerald-800 tabular-nums">
              {event.questionsSolved}
            </div>
            <div className="text-[11px] font-bold text-emerald-900">
              سؤالاً محلولاً
            </div>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50 px-2 py-2.5">
            <div className="text-xl font-black text-sky-800 tabular-nums">
              {event.examplesSolved}
            </div>
            <div className="text-[11px] font-bold text-sky-900">
              مثالاً مكتملًا
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 px-2 py-2.5">
            <div className="flex items-center justify-center gap-0.5 text-xl font-black text-amber-800 tabular-nums">
              <Star className="h-4 w-4 fill-amber-500 text-amber-600" />
              <span>{event.stars}</span>
            </div>
            <div className="text-[11px] font-bold text-amber-900">نجمة</div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <Share2 className="h-4 w-4 shrink-0" />
            <span>مشاركة التهنئة لولي الأمر عبر واتساب</span>
          </a>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-900 transition hover:bg-sky-100"
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>تقرير الطالب</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-sky-800 px-3 py-2 text-xs font-extrabold text-white transition hover:bg-sky-900"
            >
              <Trophy className="h-4 w-4 shrink-0" />
              <span>واصل اللعب!</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
