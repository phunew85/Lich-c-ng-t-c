import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  FileText,
  GraduationCap,
  Hash,
  Megaphone,
  Save,
  UserCheck,
  X,
} from 'lucide-react';
import { FIELD_LIMITS, WeekAnnouncement } from '../types/schedule';
import { getAcademicYear, getIsoWeekNumber } from '../utils/dateUtils';

interface WeekAnnouncementModalProps {
  open: boolean;
  weekStart: string;
  announcement: WeekAnnouncement | null;
  onClose: () => void;
  onSave: (data: {
    weekNumber: number;
    schoolYear: string;
    focusTheme: string;
    dutyOfficer: string;
  }) => Promise<void>;
}

export const WeekAnnouncementModal: React.FC<WeekAnnouncementModalProps> = ({
  open,
  weekStart,
  announcement,
  onClose,
  onSave,
}) => {
  const [weekNumber, setWeekNumber] = useState(getIsoWeekNumber(weekStart));
  const [schoolYear, setSchoolYear] = useState(getAcademicYear(weekStart));
  const [focusTheme, setFocusTheme] = useState('');
  const [dutyOfficer, setDutyOfficer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setWeekNumber(announcement?.weekNumber ?? getIsoWeekNumber(weekStart));
    setSchoolYear(announcement?.schoolYear ?? getAcademicYear(weekStart));
    setFocusTheme(announcement?.focusTheme ?? '');
    setDutyOfficer(announcement?.dutyOfficer ?? '');
  }, [open, weekStart, announcement]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onSave({
        weekNumber: Number(weekNumber) || 1,
        schoolYear,
        focusTheme,
        dutyOfficer,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể cập nhật trọng tâm tuần.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ann-modal-title"
        className="w-full max-w-lg bg-white border border-[#DCE4F0] rounded-xl shadow-lg overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCE4F0] bg-[#F4F8FF]">
          <h2
            id="ann-modal-title"
            className="font-display text-lg font-bold text-[#0F2E6D] flex items-center gap-2"
          >
            <Megaphone className="w-5 h-5 text-[#154396] shrink-0" aria-hidden="true" />
            <span>Thông tin trọng tâm tuần</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="p-2 text-slate-600 hover:text-[#0F2E6D] hover:bg-[#E1EBFF] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="ann-weeknum"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <Hash className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Tuần thứ</span>
              </label>
              <input
                id="ann-weeknum"
                type="number"
                min={1}
                max={53}
                required
                value={weekNumber}
                onChange={(e) => setWeekNumber(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
              />
            </div>
            <div>
              <label
                htmlFor="ann-year"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Năm học</span>
              </label>
              <input
                id="ann-year"
                type="text"
                required
                maxLength={FIELD_LIMITS.SCHOOL_YEAR_MAX}
                value={schoolYear}
                onChange={(e) => setSchoolYear(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ann-duty"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
              <span>Trực lãnh đạo / Trực tuần</span>
            </label>
            <input
              id="ann-duty"
              type="text"
              maxLength={FIELD_LIMITS.DUTY_OFFICER_MAX}
              value={dutyOfficer}
              onChange={(e) => setDutyOfficer(e.target.value)}
              placeholder="Ví dụ: Cô Trần Thị Lan — Phó Hiệu trưởng"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
            />
          </div>

          <div>
            <label
              htmlFor="ann-theme"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
            >
              <FileText className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
              <span>Nội dung trọng tâm tuần</span>
            </label>
            <textarea
              id="ann-theme"
              rows={3}
              maxLength={FIELD_LIMITS.FOCUS_THEME_MAX}
              value={focusTheme}
              onChange={(e) => setFocusTheme(e.target.value)}
              placeholder="Nhiệm vụ trọng tâm trong tuần gửi toàn thể cán bộ, giáo viên..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#154396] rounded-lg hover:bg-[#103476] disabled:opacity-60 transition-colors"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Đang lưu...' : 'Lưu thông báo'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
