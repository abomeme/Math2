export type GuardCheckStatus = 'passed' | 'caught' | 'hero' | 'skipped';

export interface GuardStepResult {
  guardNumber: 2 | 5 | 3 | 7;
  guardTitle: string;
  status: GuardCheckStatus;
  detail: string;
}

export interface PrimeAnalysisResult {
  input: number;
  classification: 'neither' | 'prime' | 'composite';
  headline: string;
  explanation: string;
  conditionText?: string;
  caughtByGuard: number | null;
  factorPair?: [number, number];
  steps: GuardStepResult[];
  isEvenPrimeHero?: boolean;
}

// Convert Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩) and Persian digits to standard ASCII digits
export function normalizeArabicDigits(raw: string): string {
  const arabicIndic = '٠١٢٣٤٥٦٧٨٩';
  const easternArabic = '۰۱۲۳۴۵۶۷۸۹';
  return raw
    .trim()
    .split('')
    .map((ch) => {
      const idx1 = arabicIndic.indexOf(ch);
      if (idx1 !== -1) return String(idx1);
      const idx2 = easternArabic.indexOf(ch);
      if (idx2 !== -1) return String(idx2);
      return ch;
    })
    .join('');
}

export interface SpecialNumberNotice {
  badge: string;
  title: string;
  detail: string;
  conditionTitle: string;
  conditionText: string;
  spokenText: string;
  isPrime: boolean;
  isNeither: boolean;
}

export function isPrimeNumber(rawNum: number): boolean {
  const n = Math.floor(rawNum);
  if (!Number.isFinite(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  const limit = Math.floor(Math.sqrt(n));
  for (let d = 3; d <= limit; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

export function getSpecialNumberNotice(rawNum: number): SpecialNumberNotice | null {
  const n = Math.floor(rawNum);
  switch (n) {
    case 0:
      return {
        badge: 'حالة خاصة · الرقم (0)',
        title: 'الرقم (0) يُصنّف غير أولي!',
        detail: 'الصفر لا يدخل قصر الأعداد الأولية ولا يُختبر أمام الحراس.',
        conditionTitle: 'لماذا يختل الشرط مع (0)؟',
        conditionText:
          'العدد الأولي يجب أن يكون أكبر من (1) وله قاسمان مختلفان فقط، أما الصفر فيقبل القسمة على جميع الأعداد الموجبة.',
        spokenText:
          'حالة خاصة! الرقم صفر يُصنّف غير أولي ولا يدخل قصر الأعداد الأولية، لأن العدد الأولي يجب أن يكون أكبر من واحد وله قاسمان مختلفان فقط.',
        isPrime: false,
        isNeither: true,
      };
    case 1:
      return {
        badge: 'حالة خاصة · الرقم (1)',
        title: 'الرقم (1) يُصنّف غير أولي!',
        detail: 'يهرب من الحراس الأربعة لكنه لا يدخل قصر الأعداد الأولية.',
        conditionTitle: 'لماذا يختل الشرط مع (1)؟',
        conditionText:
          'رغم أن (1) لا يقبل القسمة على (2 أو 3 أو 5 أو 7)، فإن العدد الأولي يجب أن يكون له قاسمان مختلفان (1 ونفسه)، أما (1) فله قاسم واحد فقط هو (1)!',
        spokenText:
          'انتبه يا بطل! حالة خاصة مهمة: الرقم واحد يُصنّف غير أولي، والشرط أن العدد الأولي يجب أن يكون له قاسمان مختلفان فقط هما الواحد ونفسه، أما الرقم واحد فله قاسم واحد فقط هو نفسه، لذلك يُصنّف غير أولي ولا يدخل قصر الأعداد الأولية.',
        isPrime: false,
        isNeither: true,
      };
    case 2:
      return {
        badge: 'حالة خاصة · الحارس البطل (2)',
        title: 'الرقم (2) أولي — الزوجي الوحيد!',
        detail: 'هو الرقم الزوجي الوحيد في العالم الذي يدخل قصر الأعداد الأولية!',
        conditionTitle: 'لماذا يختل شرط الحارس (2) هنا؟',
        conditionText:
          'قاعدة الحارس (2) تمسك كل عدد زوجي، لكن (2) نفسه استثناء لأن قواسمه هما (1 و 2 فقط) وليس له أي قاسم ثالث!',
        spokenText:
          'حالة خاصة ومهمة يا بطل! الرقم اثنان هو الرقم الزوجي الوحيد الذي يكون أولياً، صحيح أن آحاده زوجي وتختل معه قاعدة الحارس اثنان، لكن قواسمه هما الواحد والاثنان فقط، لذلك يدخل قصر الأعداد الأولية!',
        isPrime: true,
        isNeither: false,
      };
    case 3:
      return {
        badge: 'حالة خاصة · الحارس البطل (3)',
        title: 'الرقم (3) أولي — الحارس الثالث نفسه!',
        detail: 'هو أصغر عدد أولي فردي ويدخل قصر الأعداد الأولية فوراً!',
        conditionTitle: 'لماذا يختل شرط الحارس (3) هنا؟',
        conditionText:
          'قاعدة الحارس (3) تمسك كل عدد مجموع أرقامه يقبل ÷ 3، لكن (3) نفسه استثناء لأن قواسمه هما (1 و 3 فقط) وليس له أي قاسم ثالث!',
        spokenText:
          'حالة خاصة ومهمة يا بطل! الرقم ثلاثة يقبل القسمة على نفسه فقط ومجموع أرقامه ثلاثة، فتختل معه قاعدة الحارس ثلاثة المعتادة، لأنه الحارس البطل نفسه وله قاسمان فقط هما الواحد والثلاثة، إذن هو عدد أولي ويدخل القصر!',
        isPrime: true,
        isNeither: false,
      };
    case 5:
      return {
        badge: 'حالة خاصة · الحارس البطل (5)',
        title: 'الرقم (5) أولي — الحارس الخامس نفسه!',
        detail: 'يدخل قصر الأعداد الأولية وهو أحد الحراس الأربعة الأبطال!',
        conditionTitle: 'لماذا يختل شرط الحارس (5) هنا؟',
        conditionText:
          'قاعدة الحارس (5) تمسك كل عدد آحاده (0 أو 5)، لكن (5) نفسه استثناء لأن قواسمه هما (1 و 5 فقط) وليس له أي قاسم ثالث!',
        spokenText:
          'حالة خاصة ومهمة يا بطل! الرقم خمسة آحاده خمسة فتختل معه قاعدة الحارس خمسة المعتادة، لكنه الحارس البطل نفسه وله قاسمان فقط هما الواحد والخمسة، إذن هو عدد أولي ويدخل القصر!',
        isPrime: true,
        isNeither: false,
      };
    case 7:
      return {
        badge: 'حالة خاصة · الحارس البطل (7)',
        title: 'الرقم (7) أولي — الحارس السابع نفسه!',
        detail: 'يدخل قصر الأعداد الأولية وهو الحارس الرابع البطل!',
        conditionTitle: 'لماذا يختل شرط الحارس (7) هنا؟',
        conditionText:
          'قاعدة الحارس (7) تمسك كل مضاعف للسبعة (14، 21، 49، 77، 91...)، لكن (7) نفسه استثناء لأن قواسمه هما (1 و 7 فقط)!',
        spokenText:
          'حالة خاصة ومهمة يا بطل! الرقم سبعة من مضاعفات السبعة فتختل معه قاعدة الحارس سبعة المعتادة، لكنه الحارس الرابع البطل نفسه وله قاسمان فقط هما الواحد والسبعة، إذن هو عدد أولي ويدخل القصر!',
        isPrime: true,
        isNeither: false,
      };
    default:
      return null;
  }
}

export function analyzeNumberWithGuards(num: number): PrimeAnalysisResult {
  const n = Math.floor(num);
  const specialNotice = getSpecialNumberNotice(n);

  // Special case: 0 or 1
  if (n <= 1) {
    return {
      input: n,
      classification: 'neither',
      headline: specialNotice?.title ?? `الرقم (${n}) يُصنّف غير أولي!`,
      explanation:
        specialNotice?.detail ??
        'العدد أصغر من 2 ولا يدخل قصر الأعداد الأولية.',
      conditionText: specialNotice
        ? `${specialNotice.conditionTitle} ${specialNotice.conditionText}`
        : undefined,
      caughtByGuard: null,
      steps: [
        {
          guardNumber: 2,
          guardTitle: 'الحارس (2)',
          status: 'skipped',
          detail: 'العدد أصغر من 2 ولا ينطبق عليه اختبار الحارس.',
        },
        {
          guardNumber: 5,
          guardTitle: 'الحارس (5)',
          status: 'skipped',
          detail: 'العدد أصغر من 2 ولا ينطبق عليه اختبار الحارس.',
        },
        {
          guardNumber: 3,
          guardTitle: 'الحارس (3)',
          status: 'skipped',
          detail: 'العدد أصغر من 2 ولا ينطبق عليه اختبار الحارس.',
        },
        {
          guardNumber: 7,
          guardTitle: 'الحارس (7)',
          status: 'skipped',
          detail: 'العدد أصغر من 2 ولا ينطبق عليه اختبار الحارس.',
        },
      ],
    };
  }

  const digits = String(n).split('').map(Number);
  const onesDigit = digits[digits.length - 1];
  const digitSum = digits.reduce((acc, d) => acc + d, 0);
  const digitSumExpr = digits.join(' + ');

  const steps: GuardStepResult[] = [];
  let caughtBy: number | null = null;
  let factorPair: [number, number] | undefined;

  // --- Guard 2 ---
  if (n === 2) {
    steps.push({
      guardNumber: 2,
      guardTitle: 'الحارس (2) — الأعداد الزوجية',
      status: 'hero',
      detail:
        'استثناء خاص: هذا هو البطل (2) نفسه! تختل معه قاعدة الزوجي لأن قواسمه (1 و 2) فقط.',
    });
  } else if (n % 2 === 0) {
    caughtBy = 2;
    factorPair = [2, n / 2];
    steps.push({
      guardNumber: 2,
      guardTitle: 'الحارس (2) — الأعداد الزوجية',
      status: 'caught',
      detail: `أمسك به فوراً! لأن آحاده (${onesDigit}) عدد زوجي، فهو يقبل القسمة على 2 (${n} = 2 × ${n / 2}).`,
    });
  } else {
    steps.push({
      guardNumber: 2,
      guardTitle: 'الحارس (2) — الأعداد الزوجية',
      status: 'passed',
      detail: `هرب بنجاح! آحاده (${onesDigit}) فردي وليس زوجياً.`,
    });
  }

  // --- Guard 5 ---
  if (caughtBy !== null) {
    steps.push({
      guardNumber: 5,
      guardTitle: 'الحارس (5) — الآحاد 5 أو 0',
      status: 'skipped',
      detail: 'تم الإمساك بالعدد بالفعل عند حارس سابق.',
    });
  } else if (n === 5) {
    steps.push({
      guardNumber: 5,
      guardTitle: 'الحارس (5) — الآحاد 5 أو 0',
      status: 'hero',
      detail:
        'استثناء خاص: العدد 5 هو الحارس البطل نفسه! تختل معه قاعدة الآحاد (5) لأن قواسمه (1 و 5) فقط.',
    });
  } else if (n % 5 === 0) {
    caughtBy = 5;
    factorPair = [5, n / 5];
    steps.push({
      guardNumber: 5,
      guardTitle: 'الحارس (5) — الآحاد 5 أو 0',
      status: 'caught',
      detail: `أمسك به فوراً! لأن آحاده (${onesDigit})، فهو يقبل القسمة على 5 (${n} = 5 × ${n / 5}).`,
    });
  } else {
    steps.push({
      guardNumber: 5,
      guardTitle: 'الحارس (5) — الآحاد 5 أو 0',
      status: 'passed',
      detail: `هرب بنجاح! آحاده (${onesDigit}) ليس 5 ولا 0.`,
    });
  }

  // --- Guard 3 ---
  if (caughtBy !== null) {
    steps.push({
      guardNumber: 3,
      guardTitle: 'الحارس (3) — مجموع الأرقام',
      status: 'skipped',
      detail: 'تم الإمساك بالعدد بالفعل عند حارس سابق.',
    });
  } else if (n === 3) {
    steps.push({
      guardNumber: 3,
      guardTitle: 'الحارس (3) — مجموع الأرقام',
      status: 'hero',
      detail:
        'استثناء خاص: العدد 3 هو الحارس البطل نفسه! تختل معه قاعدة مجموع الأرقام لأن قواسمه (1 و 3) فقط.',
    });
  } else if (n % 3 === 0) {
    caughtBy = 3;
    factorPair = [3, n / 3];
    steps.push({
      guardNumber: 3,
      guardTitle: 'الحارس (3) — مجموع الأرقام',
      status: 'caught',
      detail: `أمسك به فوراً! مجموع أرقامه (${digitSumExpr} = ${digitSum}) وهو من مضاعفات 3 (${n} = 3 × ${n / 3}).`,
    });
  } else {
    steps.push({
      guardNumber: 3,
      guardTitle: 'الحارس (3) — مجموع الأرقام',
      status: 'passed',
      detail: `هرب بنجاح! مجموع أرقامه (${digitSumExpr} = ${digitSum}) ليس من مضاعفات 3.`,
    });
  }

  // --- Guard 7 ---
  if (caughtBy !== null) {
    steps.push({
      guardNumber: 7,
      guardTitle: 'الحارس (7) — مضاعفات السبعة',
      status: 'skipped',
      detail: 'تم الإمساك بالعدد بالفعل عند حارس سابق.',
    });
  } else if (n === 7) {
    steps.push({
      guardNumber: 7,
      guardTitle: 'الحارس (7) — مضاعفات السبعة',
      status: 'hero',
      detail:
        'استثناء خاص: العدد 7 هو الحارس الرابع البطل! تختل معه قاعدة مضاعفات 7 لأن قواسمه (1 و 7) فقط.',
    });
  } else if (n % 7 === 0) {
    caughtBy = 7;
    factorPair = [7, n / 7];
    steps.push({
      guardNumber: 7,
      guardTitle: 'الحارس (7) — مضاعفات السبعة',
      status: 'caught',
      detail: `أمسك به فوراً! لأنه من مضاعفات العدد 7 (${n} = 7 × ${n / 7}).`,
    });
  } else {
    steps.push({
      guardNumber: 7,
      guardTitle: 'الحارس (7) — مضاعفات السبعة',
      status: 'passed',
      detail: `هرب بنجاح! العدد ${n} ليس من مضاعفات 7.`,
    });
  }

  // If caught by one of the 4 guards:
  if (caughtBy !== null) {
    return {
      input: n,
      classification: 'composite',
      headline: `العدد (${n}) غير أولي — أمسك به الحارس (${caughtBy})!`,
      explanation: factorPair
        ? `لأن ${n} = ${factorPair[0]} × ${factorPair[1]}، فله أكثر من قاسمين، ولذلك منعه الحارس (${caughtBy}) من دخول قلعة الأعداد الأولية.`
        : `أمسك به الحارس (${caughtBy})، فهو عدد غير أولي.`,
      caughtByGuard: caughtBy,
      factorPair,
      steps,
    };
  }

  // Mathematical verification for numbers >= 121 (e.g., 121 = 11×11, 143 = 11×13)
  let extraDivisor: number | null = null;
  if (!isPrimeNumber(n)) {
    const limit = Math.floor(Math.sqrt(n));
    for (let d = 11; d <= limit; d += 2) {
      if (n % d === 0) {
        extraDivisor = d;
        break;
      }
    }
  }

  if (extraDivisor !== null) {
    return {
      input: n,
      classification: 'composite',
      headline: `العدد (${n}) غير أولي — أمسك به الحارس المتقدم (${extraDivisor})!`,
      explanation: `رغم أنه هرب من الحراس الأربعة الصغار (2، 5، 3، 7)، إلا أن هذا العدد كبير جداً وله قاسم أولي أكبر هو (${extraDivisor}) لأن ${n} = ${extraDivisor} × ${n / extraDivisor}.`,
      caughtByGuard: extraDivisor,
      factorPair: [extraDivisor, n / extraDivisor],
      steps,
    };
  }

  // Special hero prime guard numbers: 2, 3, 5, 7
  if (specialNotice && specialNotice.isPrime) {
    return {
      input: n,
      classification: 'prime',
      headline: specialNotice.title,
      explanation: specialNotice.detail,
      conditionText: `${specialNotice.conditionTitle} ${specialNotice.conditionText}`,
      caughtByGuard: null,
      steps,
      isEvenPrimeHero: n === 2,
    };
  }

  return {
    input: n,
    classification: 'prime',
    headline: `مبروك! العدد (${n}) أولي ودخل قلعة الأعداد الأولية!`,
    explanation: `هرب العدد (${n}) من الحراس الأربعة بنجاح، ولا يقبل القسمة إلا على (1) وعلى نفسه (${n}) فقط، لذلك فهو عدد أولي أصيل!`,
    caughtByGuard: null,
    steps,
  };
}
