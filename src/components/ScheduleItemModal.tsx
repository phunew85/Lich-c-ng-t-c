import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FileText,
  Flag,
  MapPin,
  Save,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  DEPARTMENT_LABELS,
  DepartmentType,
  FIELD_LIMITS,
  PRIORITY_LABELS,
  PriorityType,
  ScheduleItem,
  ScheduleItemInput,
  ScheduleStatus,
  SESSION_LABELS,
  SessionType,
  STATUS_LABELS,
  VisibilityType,
} from '../types/schedule';
import { validateScheduleInput } from '../services/scheduleService';
import { getMondayIso, inferSessionFromTime } from '../utils/dateUtils';

interface ScheduleItemModalProps {
  open: boolean;
  initialItem: ScheduleItem | null;
  defaultDate: string;
  defaultSession?: SessionType;
  onClose: () => void;
  onSave: (input: ScheduleItemInput, existingId?: string) => Promise<void>;
}

export const ScheduleItemModal: React.FC<ScheduleItemModalProps> = ({
  open,
  initialItem,
  defaultDate,
  defaultSession = 'morning',
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:30');
  const [session, setSession] = useState<SessionType>('morning');
  const [location, setLocation] = useState('');
  const [host, setHost] = useState('');
  const [participants, setParticipants] = useState('');
  const [department, setDepartment] = useState<DepartmentType>('toan_truong');
  const [priority, setPriority] = useState<PriorityType>('normal');
  const [status, setStatus] = useState<ScheduleStatus>('scheduled');
  const [visibility, setVisibility] = useState<VisibilityType>('school');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (initialItem) {
      setTitle(initialItem.title);
      setDate(initialItem.date);
      setStartTime(initialItem.startTime);
      setEndTime(initialItem.endTime);
      setSession(initialItem.session);
      setLocation(initialItem.location);
      setHost(initialItem.host);
      setParticipants(initialItem.participants);
      setDepartment(initialItem.department);
      setPriority(initialItem.priority);
      setStatus(initialItem.status);
      setVisibility(initialItem.visibility);
      setNotes(initialItem.notes || '');
    } else {
      const startBySession =
        defaultSession === 'afternoon'
          ? '14:00'
          : defaultSession === 'evening'
          ? '19:00'
          : '08:00';
      const endBySession =
        defaultSession === 'afternoon'
          ? '16:00'
          : defaultSession === 'evening'
          ? '20:30'
          : '09:30';
      setTitle('');
      setDate(defaultDate);
      setStartTime(startBySession);
      setEndTime(endBySession);
      setSession(defaultSession);
      setLocation('Phòng họp Hội đồng');
      setHost('');
      setParticipants('Toàn thể CBGV');
      setDepartment('toan_truong');
      setPriority('normal');
      setStatus('scheduled');
      setVisibility('school');
      setNotes('');
    }
  }, [open, initialItem, defaultDate, defaultSession]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input: ScheduleItemInput = {
      title,
      weekStart: getMondayIso(date),
      date,
      session,
      startTime,
      endTime,
      location,
      host,
      participants,
      department,
      priority,
      notes,
      visibility,
      status,
    };

    const validationError = validateScheduleInput(input);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onSave(input, initialItem?.id);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể lưu lịch công tác.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-modal-title"
        className="w-full max-w-2xl bg-white border border-[#DCE4F0] rounded-xl shadow-lg max-h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#DCE4F0] bg-[#F4F8FF] rounded-t-xl">
          <h2
            id="schedule-modal-title"
            className="font-display text-lg font-bold text-[#0F2E6D] flex items-center gap-2"
          >
            {initialItem ? (
              <Edit3 className="w-5 h-5 text-[#154396] shrink-0" aria-hidden="true" />
            ) : (
              <CalendarPlus className="w-5 h-5 text-[#154396] shrink-0" aria-hidden="true" />
            )}
            <span>
              {initialItem ? 'Chỉnh sửa lịch công tác' : 'Thêm công việc vào lịch tuần'}
            </span>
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

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="item-title"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
            >
              <FileText className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
              <span>
                Nội dung công việc <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="item-title"
              type="text"
              required
              maxLength={FIELD_LIMITS.TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Họp hội đồng sư phạm tháng 12"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="item-date"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <Calendar className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>
                  Ngày thực hiện <span className="text-red-600">*</span>
                </span>
              </label>
              <input
                id="item-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
              />
            </div>
            <div>
              <label
                htmlFor="item-start"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <Clock className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Bắt đầu</span>
              </label>
              <input
                id="item-start"
                type="time"
                required
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  if (!initialItem) {
                    setSession(inferSessionFromTime(e.target.value));
                  }
                }}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
              />
            </div>
            <div>
              <label
                htmlFor="item-end"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <Clock className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Kết thúc</span>
              </label>
              <input
                id="item-end"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="item-session"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <Sun className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Buổi</span>
              </label>
              <select
                id="item-session"
                value={session}
                onChange={(e) => setSession(e.target.value as SessionType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#154396]"
              >
                {(Object.keys(SESSION_LABELS) as SessionType[]).map((s) => (
                  <option key={s} value={s}>
                    {SESSION_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="item-dept"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <Building2 className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Bộ phận phụ trách</span>
              </label>
              <select
                id="item-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value as DepartmentType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#154396]"
              >
                {(Object.keys(DEPARTMENT_LABELS) as DepartmentType[]).map((d) => (
                  <option key={d} value={d}>
                    {DEPARTMENT_LABELS[d]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="item-priority"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <Flag className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Mức độ ưu tiên</span>
              </label>
              <select
                id="item-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#154396]"
              >
                {(Object.keys(PRIORITY_LABELS) as PriorityType[]).map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="item-location"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <MapPin className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>
                  Địa điểm <span className="text-red-600">*</span>
                </span>
              </label>
              <input
                id="item-location"
                type="text"
                required
                maxLength={FIELD_LIMITS.LOCATION_MAX}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Phòng họp Hội đồng / Sân trường"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
              />
            </div>

            <div>
              <label
                htmlFor="item-host"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <User className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>
                  Chủ trì / Phụ trách <span className="text-red-600">*</span>
                </span>
              </label>
              <input
                id="item-host"
                type="text"
                required
                maxLength={FIELD_LIMITS.HOST_MAX}
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="Thầy Hiệu trưởng / Tổ trưởng CM"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="item-participants"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
            >
              <Users className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
              <span>
                Thành phần tham dự <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="item-participants"
              type="text"
              required
              maxLength={FIELD_LIMITS.PARTICIPANTS_MAX}
              value={participants}
              onChange={(e) => setParticipants(e.target.value)}
              placeholder="Ví dụ: BGH, Tổ trưởng chuyên môn và toàn thể giáo viên"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
            />
          </div>

          <div>
            <label htmlFor="item-notes" className="block text-sm font-medium text-slate-700 mb-1">
              Ghi chú / Yêu cầu chuẩn bị
            </label>
            <textarea
              id="item-notes"
              rows={2}
              maxLength={FIELD_LIMITS.NOTES_MAX}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tài liệu cần mang theo, lưu ý trang phục hoặc thay đổi giờ..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label
                htmlFor="item-visibility"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <Eye className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Trạng thái hiển thị</span>
              </label>
              <select
                id="item-visibility"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as VisibilityType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#154396]"
              >
                <option value="school">Công bố cho toàn thể CBGV</option>
                <option value="draft">Lưu nháp (chỉ người soạn xem)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="item-status"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Tình trạng thực hiện</span>
              </label>
              <select
                id="item-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ScheduleStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#154396]"
              >
                {(Object.keys(STATUS_LABELS) as ScheduleStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>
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
              <span>
                {submitting ? 'Đang lưu...' : initialItem ? 'Cập nhật lịch' : 'Lưu lịch công tác'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
