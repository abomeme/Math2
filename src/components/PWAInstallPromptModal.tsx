import React, { useEffect, useState } from 'react';
import { Download, Share, Sparkles, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWA';

const SESSION_DISMISSED_KEY = 'mathawali_install_prompt_dismissed_v1';

interface PWAInstallPromptModalProps {
  disabled?: boolean;
}

export const PWAInstallPromptModal: React.FC<PWAInstallPromptModalProps> = ({
  disabled = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [visible, setVisible] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (disabled || isInstalled) {
      setVisible(false);
      return;
    }

    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(SESSION_DISMISSED_KEY) === '1';
    } catch {
      dismissed = false;
    }
    if (dismissed) return;

    if (isInstallable) {
      // Show immediately once browser grants direct 1-tap install
      const timer = window.setTimeout(() => setVisible(true), 450);
      return () => window.clearTimeout(timer);
    }

    if (isIOS) {
      // iOS Safari never fires beforeinstallprompt — show concise 2-step guide
      const timer = window.setTimeout(() => setVisible(true), 1200);
      return () => window.clearTimeout(timer);
    }
  }, [disabled, isInstallable, isInstalled, isIOS]);

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(SESSION_DISMISSED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleDirectInstall = async () => {
    setInstalling(true);
    try {
      const accepted = await install();
      if (accepted) {
        setVisible(false);
      } else {
        handleDismiss();
      }
    } finally {
      setInstalling(false);
    }
  };

  if (!visible || isInstalled || disabled || (!isInstallable && !isIOS)) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-game-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-3 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="book-page kid-pop relative w-full max-w-sm rounded-2xl border-2 border-emerald-500 p-4 shadow-2xl sm:p-5">
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="إغلاق نافذة التثبيت"
          className="absolute top-2.5 left-2.5 flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 transition hover:bg-stone-200/70 hover:text-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <img
            src="/pwa-192x192.png"
            alt="أيقونة لعبة تعلم الأعداد الأولية"
            className="h-14 w-14 shrink-0 rounded-2xl border border-stone-300 bg-white shadow-sm"
          />
          <div className="min-w-0 pl-6">
            <h2
              id="install-game-title"
              className="book-heading text-lg font-extrabold leading-tight text-sky-950"
            >
              ثبّت اللعبة على هاتفك
            </h2>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>خفيفة جداً · تعمل بدون إنترنت</span>
            </p>
          </div>
        </div>

        {isInstallable ? (
          <>
            <p className="mt-3 text-sm font-semibold leading-relaxed text-slate-700">
              اضغط <strong>«تثبيت»</strong> لإضافة لعبة تعلم الأعداد الأولية
              مباشرة على شاشة هاتفك بدون خطوات.
            </p>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                disabled={installing}
                onClick={() => void handleDirectInstall()}
                className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-base font-black text-white shadow-md transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-70"
              >
                <Download className="h-5 w-5 shrink-0" />
                <span>{installing ? 'جارٍ التثبيت...' : 'تثبيت الآن'}</span>
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="min-h-[48px] rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-stone-100"
              >
                لاحقاً
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 text-xs font-bold text-slate-700">
              لتثبيت اللعبة على شاشة الآيفون بسرعة:
            </p>
            <ol className="mt-2.5 space-y-2 text-xs font-semibold leading-relaxed text-slate-800">
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[11px] font-black text-sky-900">
                  1
                </span>
                <span>
                  اضغط زر <strong>المشاركة</strong>{' '}
                  <Share className="inline h-3.5 w-3.5 text-sky-700" /> أسفل
                  Safari.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[11px] font-black text-sky-900">
                  2
                </span>
                <span>
                  اختر <strong>إضافة إلى الشاشة الرئيسية</strong>.
                </span>
              </li>
            </ol>
            <button
              type="button"
              onClick={handleDismiss}
              className="mt-4 min-h-[44px] w-full rounded-xl bg-sky-800 py-2.5 text-sm font-black text-white transition hover:bg-sky-900"
            >
              حسناً، فهمت
            </button>
          </>
        )}
      </div>
    </div>
  );
};
