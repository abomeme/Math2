import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CloudUpload,
  Download,
  Lock,
  LogIn,
  LogOut,
  Mic,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  auth,
  isAuthorizedTeacher,
  publishAllVoiceUpdatesToCloud,
  readPendingVoiceDeletes,
  signInTeacherWithGoogle,
  signOutTeacher,
  TEACHER_DISPLAY_NAME,
  TEACHER_EMAIL,
  type VoiceClipsMap,
} from '../firebase';
import { TeacherVoiceStudio } from './TeacherVoiceStudio';

const TEACHER_PIN = '1234';

interface TeacherDashboardModalProps {
  open: boolean;
  onClose: () => void;
  firebaseUser: User | null;
  voiceClips: VoiceClipsMap;
  onVoiceClipsChange: (next: VoiceClipsMap) => void;
  activeStudentsCount: number;
  installCount: number;
}

export const TeacherDashboardModal: React.FC<TeacherDashboardModalProps> = ({
  open,
  onClose,
  firebaseUser,
  voiceClips,
  onVoiceClipsChange,
  activeStudentsCount,
  installCount,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [publishingUpdates, setPublishingUpdates] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingDeletesCount, setPendingDeletesCount] = useState<number>(() =>
    readPendingVoiceDeletes().length
  );

  const voiceClipsRef = useRef<VoiceClipsMap>(voiceClips);
  voiceClipsRef.current = voiceClips;
  const shouldPublishAfterSignInRef = useRef(false);

  const refreshPendingDeletes = useCallback(() => {
    setPendingDeletesCount(readPendingVoiceDeletes().length);
  }, []);

  useEffect(() => {
    if (open) {
      refreshPendingDeletes();
    }
  }, [open, refreshPendingDeletes, voiceClips]);

  const teacherVerified = isAuthorizedTeacher(firebaseUser);
  const isUnlocked = unlocked || teacherVerified;

  const localOnlyCount = Object.values(voiceClips).filter(
    (c) => Boolean(c && c.source === 'local')
  ).length;
  const recordedCount = Object.values(voiceClips).filter(
    (c) => Boolean(c && c.audioDataUrl)
  ).length;
  const pendingTotal = localOnlyCount + pendingDeletesCount;

  const runPublishAllUpdates = useCallback(async () => {
    setPublishingUpdates(true);
    setPublishFeedback(null);
    setAuthError(null);
    try {
      const result = await publishAllVoiceUpdatesToCloud(voiceClipsRef.current);
      onVoiceClipsChange(result.updatedMap);
      setPendingDeletesCount(readPendingVoiceDeletes().length);

      if (result.uploadedCount > 0 || result.deletedCount > 0) {
        const parts: string[] = [];
        if (result.uploadedCount > 0) {
          parts.push(`تم رفع (${result.uploadedCount}) صوت محدّث`);
        }
        if (result.deletedCount > 0) {
          parts.push(`وحذف (${result.deletedCount}) صوت ملغى`);
        }
        setPublishFeedback({
          type: 'success',
          text: `تم نشر التحديثات بنجاح! ${parts.join(' ')} — أصبحت الآن متاحة تلقائياً لكل من يفتح الرابط (${result.verifiedCount} صوت منشور).`,
        });
      } else {
        setPublishFeedback({
          type: 'success',
          text: `جميع التحديثات والأصوات (${result.verifiedCount}) مرفوعة ومحدّثة بالفعل على السحابة وتظهر الآن لكل من يفتح الرابط!`,
        });
      }
    } catch (err) {
      setPublishFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'تعذر رفع التحديثات حالياً — تأكد من الاتصال بالإنترنت وحاول مرة أخرى.',
      });
    } finally {
      setPublishingUpdates(false);
    }
  }, [onVoiceClipsChange]);

  useEffect(() => {
    if (teacherVerified && shouldPublishAfterSignInRef.current && !publishingUpdates) {
      shouldPublishAfterSignInRef.current = false;
      void runPublishAllUpdates();
    }
  }, [teacherVerified, publishingUpdates, runPublishAllUpdates]);

  if (!open) return null;

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === TEACHER_PIN) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('الرقم السري غير صحيح. جرب الرقم السري الخاص بالمعلم (1234).');
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInTeacherWithGoogle();
    } catch (err) {
      shouldPublishAfterSignInRef.current = false;
      setAuthError(
        err instanceof Error
          ? err.message
          : 'تعذر تسجيل الدخول عبر Google.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSwitchTeacherAccount = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOutTeacher();
      await signInTeacherWithGoogle();
    } catch (err) {
      shouldPublishAfterSignInRef.current = false;
      setAuthError(
        err instanceof Error
          ? err.message
          : 'تعذر تبديل الحساب عبر Google.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePublishButtonClick = async () => {
    if (publishingUpdates || authLoading) return;
    if (!isAuthorizedTeacher(auth.currentUser)) {
      shouldPublishAfterSignInRef.current = true;
      if (firebaseUser) {
        await handleSwitchTeacherAccount();
      } else {
        await handleGoogleSignIn();
      }
      if (isAuthorizedTeacher(auth.currentUser)) {
        shouldPublishAfterSignInRef.current = false;
        await runPublishAllUpdates();
      }
      return;
    }
    await runPublishAllUpdates();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 sm:p-5 backdrop-blur-xs">
      <div className="book-page-flat flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-300/80 bg-[#F7F1E3] px-5 py-4 sm:px-6">
          <div>
            <h2 className="book-heading text-xl font-bold text-slate-900 sm:text-2xl">
              استوديو المعلم: {TEACHER_DISPLAY_NAME}
            </h2>
            <p className="text-xs font-semibold text-stone-600">
              إدارة الصوت التفاعلي وإحصائيات لعبة تعلم الاعداد الاولية
            </p>
          </div>
          <button
            type="button"
            aria-label="إغلاق لوحة المعلم"
            onClick={onClose}
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-slate-600 transition hover:bg-stone-200/70"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {!isUnlocked ? (
            <form
              onSubmit={handlePinSubmit}
              className="mx-auto max-w-sm py-8 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                <Lock className="h-7 w-7" />
              </div>
              <h3 className="book-heading mt-4 text-xl font-bold text-slate-900">
                أدخل الرقم السري للمعلم
              </h3>
              <p className="mt-1.5 text-sm text-stone-600">
                هذه اللوحة مخصصة للمعلم لتسجيل صوت الشرح التفاعلي ومتابعة
                إحصائيات الطلاب المباشرة.
              </p>

              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="الرقم السري (1234)"
                autoFocus
                className="mt-5 min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-4 text-center text-xl font-extrabold tracking-widest text-slate-900 focus:border-sky-600"
              />

              {pinError && (
                <p className="mt-2.5 text-xs font-bold text-rose-700">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                className="mt-4 min-h-[48px] w-full rounded-xl bg-sky-800 py-3 text-sm font-bold text-white transition hover:bg-sky-900"
              >
                فتح استوديو المعلم
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Live Counters */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-300 bg-emerald-50/75 p-4">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                    <span>الطلاب المتواجدون الآن</span>
                    <Users className="h-4 w-4" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-emerald-950 tabular-nums">
                    {activeStudentsCount}
                  </p>
                </div>

                <div className="rounded-xl border border-sky-300 bg-sky-50/75 p-4">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-800">
                    <span>مرات تثبيت التطبيق</span>
                    <Download className="h-4 w-4" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-sky-950 tabular-nums">
                    {installCount}
                  </p>
                </div>
              </div>

              {/* Always-Visible Primary Button: Push / Publish All Voice Updates to Everyone */}
              <div
                className={`rounded-2xl border-2 p-4 shadow-xs ${
                  pendingTotal > 0
                    ? 'border-amber-400 bg-amber-50/90'
                    : 'border-emerald-400 bg-emerald-50/80'
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-sm font-black text-slate-900">
                      نشر التحديثات والأصوات لكل المستخدمين
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-stone-700">
                      {pendingTotal > 0
                        ? `لديك (${pendingTotal}) تحديث محلي بانتظار الرفع${localOnlyCount > 0 ? ` (${localOnlyCount} تسجيل جديد/معدّل)` : ''}${pendingDeletesCount > 0 ? ` (${pendingDeletesCount} حذف)` : ''}. اضغط الزر ليظهر فوراً لكل من يفتح الرابط.`
                        : `جميع الأصوات المسجلة (${recordedCount}) جاهزة. اضغط الزر في أي وقت للتحقق من رفع آخر التعديلات وظهورها لكل الناس.`}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={publishingUpdates || authLoading}
                    onClick={() => void handlePublishButtonClick()}
                    className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-65 whitespace-nowrap"
                  >
                    {publishingUpdates ? (
                      <RefreshCw className="h-4 w-4 animate-spin shrink-0" />
                    ) : (
                      <CloudUpload className="h-5 w-5 shrink-0" />
                    )}
                    <span>
                      {publishingUpdates
                        ? 'جارٍ رفع التحديثات...'
                        : pendingTotal > 0
                          ? `رفع التحديثات للجميع (${pendingTotal})`
                          : 'رفع التحديثات للجميع'}
                    </span>
                  </button>
                </div>

                {publishFeedback && (
                  <div
                    role="status"
                    className={`mt-3 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                      publishFeedback.type === 'success'
                        ? 'border-emerald-300 bg-white text-emerald-900'
                        : 'border-rose-300 bg-white text-rose-800'
                    }`}
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{publishFeedback.text}</span>
                  </div>
                )}
              </div>

              {/* Firebase Auth Verification Strip */}
              <div
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                  teacherVerified
                    ? 'border-emerald-300 bg-emerald-50/75'
                    : firebaseUser
                      ? 'border-rose-300 bg-rose-50/80'
                      : 'border-amber-300 bg-amber-50/85'
                }`}
              >
                <div>
                  <p className="text-xs font-extrabold text-slate-900">
                    {teacherVerified
                      ? `✅ المزامنة التلقائية مفعّلة لجميع الطلاب (${firebaseUser?.email})`
                      : firebaseUser
                        ? `⚠️ الحساب الحالي غير مخوّل للنشر (${firebaseUser.email})`
                        : '⚠️ خطوة واحدة لظهور أصواتك تلقائياً لكل من يفتح الرابط'}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-700">
                    {teacherVerified
                      ? 'أي تعديل أو تسجيل أو حذف تقوم به الآن يُنشر تلقائياً ويظهر فوراً لكل شخص يفتح رابط التطبيق.'
                      : firebaseUser
                        ? `للنشر التلقائي لكل الطلاب، بدّل الدخول إلى حساب المعلم (${TEACHER_EMAIL}).`
                        : `الرقم السري (1234) يفتح الصفحة على هاتفك فقط. سجّل دخولك مرة واحدة بـ Google (${TEACHER_EMAIL}) لتظهر تعديلاتك تلقائياً لجميع المستخدمين.`}
                  </p>
                  {authError && (
                    <p className="mt-1.5 text-xs font-bold text-rose-700">
                      {authError}
                    </p>
                  )}
                </div>

                {teacherVerified ? (
                  <button
                    type="button"
                    onClick={() => void signOutTeacher()}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-stone-100 whitespace-nowrap shrink-0"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>تسجيل خروج</span>
                  </button>
                ) : firebaseUser ? (
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => void handleSwitchTeacherAccount()}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-800 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>
                      {authLoading
                        ? 'جارٍ التبديل...'
                        : 'التبديل لحساب المعلم'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => void handleGoogleSignIn()}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-sky-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-sky-900 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>
                      {authLoading
                        ? 'جارٍ الدخول...'
                        : 'تفعيل النشر التلقائي بـ Google'}
                    </span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 border-b border-stone-300/80 pb-2 text-sm font-extrabold text-slate-900">
                <Mic className="h-4 w-4 text-sky-800" />
                <span>استوديو صوت أ. مجتبى</span>
              </div>

              <TeacherVoiceStudio
                teacherVerified={teacherVerified}
                voiceClips={voiceClips}
                onVoiceClipsChange={onVoiceClipsChange}
                authLoading={authLoading}
                onRequestTeacherSignIn={
                  firebaseUser ? handleSwitchTeacherAccount : handleGoogleSignIn
                }
                onPendingDeletesChange={refreshPendingDeletes}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
