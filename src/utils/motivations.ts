export type MotivationCategory =
  | 'gate_correct'
  | 'prime_found'
  | 'composite_caught'
  | 'quiz_correct'
  | 'try_again';

const GATE_CORRECT_MESSAGES = [
  'ممتاز يا {name}! خطوة ذكية جداً 🌟',
  'رائع يا {name}! عقلك الرياضي مبدع اليوم ✨',
  'أحسنت يا {name}! تخطيت البوابة بمهارة 🚀',
  'بطل حقيقي يا {name}! استمر بهذا التركيز 🔥',
  'إجابة سريعة وذكية يا {name}! 💪',
  'يا سلام عليك يا {name}! كل حارس فخور بك 🛡️',
  'تقدّم مبهر يا {name}! أنت في طريقك للقصر 👑',
  'شاطر يا {name}! فهمك للقواعد ممتاز 🎯',
  'برافو يا {name}! خطوة جديدة نحو النجومية ⭐',
  'مذهل يا {name}! أنت تقهر الأعداد بسهولة 🏆',
];

const PRIME_FOUND_MESSAGES = [
  'مبروك يا {name}! اكتشفت عدداً أولياً جديداً كالأبطال 👑',
  'إنجاز رائع يا {name}! لا شيء يقف أمام ذكائك ✨',
  'أنت عبقري الأعداد الأولية يا {name}! واصل التألق 🌟',
  'ممتاز يا {name}! أدخلت عدداً أولياً جديداً إلى القصر 🏰',
];

const COMPOSITE_CAUGHT_MESSAGES = [
  'كشف ذكي يا {name}! لم تنخدع بالعدد غير الأولي 🔍',
  'ممتاز يا {name}! عرفت القاسم وأمسكت العدد بمهارة 🛡️',
  'رائع يا {name}! تفكيرك المنطقي يتطور بسرعة ⭐',
  'أحسنت يا {name}! كل مثال تحله يجعلك أقوى 💪',
];

const QUIZ_CORRECT_MESSAGES = [
  'إجابة صحيحة وممتازة يا {name}! أنت نجم اليوم ⭐',
  'رائع يا {name}! تركيزك عالٍ جداً في الاختبار 🎯',
  'برافو يا {name}! خطوة واثقة نحو التاج الملكي 👑',
  'ذكي جداً يا {name}! استمر بنفس الإبداع 🚀',
  'أحسنت يا {name}! إجابتك دقيقة وسريعة ✨',
  'ممتاز يا {name}! كل سؤال صحيح يقربك من القمة 🏆',
];

const TRY_AGAIN_MESSAGES = [
  'لا بأس يا {name}! الخطأ طريق التعلّم، جرّب مجدداً 💪',
  'اقتربت كثيراً يا {name}! فكّر في سر الحارس وستصيبها 🌟',
  'محاولة شجاعة يا {name}! ركّز قليلاً وأنا واثق أنك ستنجح ✨',
  'كل بطل يتعلم من التجربة يا {name}! أعد المحاولة بحماس 🚀',
];

const MESSAGES_BY_CATEGORY: Record<MotivationCategory, string[]> = {
  gate_correct: GATE_CORRECT_MESSAGES,
  prime_found: PRIME_FOUND_MESSAGES,
  composite_caught: COMPOSITE_CAUGHT_MESSAGES,
  quiz_correct: QUIZ_CORRECT_MESSAGES,
  try_again: TRY_AGAIN_MESSAGES,
};

let rotationCounter = 0;

export function pickMotivationalMessage(
  category: MotivationCategory,
  studentName?: string,
  seed?: number
): string {
  const pool = MESSAGES_BY_CATEGORY[category];
  const cleanName = studentName?.trim() || 'البطل';
  const idx =
    typeof seed === 'number' && Number.isFinite(seed)
      ? Math.abs(Math.floor(seed)) % pool.length
      : rotationCounter++ % pool.length;
  return pool[idx].replace(/\{name\}/g, cleanName);
}

const FIXED_MILESTONES = [5, 10, 15, 25, 35, 50, 70, 90, 120];

export function getCrossedParentPraiseMilestone(
  previousSolved: number,
  nextSolved: number,
  lastCelebrated: number
): number | null {
  if (nextSolved <= previousSolved || nextSolved <= lastCelebrated) {
    return null;
  }

  for (const milestone of FIXED_MILESTONES) {
    if (nextSolved >= milestone && lastCelebrated < milestone) {
      return milestone;
    }
  }

  if (nextSolved >= 150) {
    const step = Math.floor(nextSolved / 30) * 30;
    if (step > lastCelebrated && previousSolved < step) {
      return step;
    }
  }

  return null;
}
