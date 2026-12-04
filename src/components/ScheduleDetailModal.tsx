import React, { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  FileText,
  Lock,
  MapPin,
  Slash,
  Star,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import {
  DEPARTMENT_LABELS,
  PRIORITY_LABELS,
  ScheduleItem,
  ScheduleStatus,
  SESSION_LABELS,
  STATUS_LABELS,
} from '../types/schedule';
import { formatDisplayDate, getWeekDays } from '../utils/dateUtils';

interface ScheduleDetailModalProps {
  item: ScheduleItem | null;
  isStarred: boolean;
  canEdit: boolean;
  isAdmin: boolean;
  onClose: () => void;
  onToggleStar: (itemId: string) => void;
  onEdit: (item: ScheduleItem) => void;
  onQuickStatus: (itemId: string, status: ScheduleStatus) => Promise<void>;
}

export const ScheduleDetailModal: React.FC<ScheduleDetailModalProps> = ({
  item,
  isStarred,
  canEdit,
  isAdmin,
  onClose,
  onToggleStar,
  onEdit,
  onQuickStatus,
}) => {
  const [copied, setCopied] = useState(false);

  if (!item) return null;

  const dayMeta = getWeekDays(item.weekStart).find((d) => d.isoDate === item.date);
  const isLocked = !isAdmin && item.status !== 'scheduled';

  const handleCopySummary = async () => {
    const summary = [
      `LỊCH CÔNG TÁC — TRƯỜNG TH & THCS NGUYỄN KHUYẾN`,
      `Nội dung: ${item.title}`,
      `Thời gian: ${item.startTime} – ${item.endTime} (${SESSION_LABELS[item.session]}), ${
        dayMeta?.dayName || ''
      } ${formatDisplayDate(item.date)}`,
      `Địa điểm: ${item.location}`,
      `Chủ trì: ${item.host}`,
      `Thành phần: ${item.participants}`,
      item.notes ? `Lưu ý: ${item.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-panel-in w-full max-w-xl bg-white border border-[#DCE4F0] rounded-xl shadow-xl overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#0F2E6D] to-[#154396] px-6 py-4 text-white flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-blue-100">
              <span className="font-semibold text-white">
                {DEPARTMENT_LABELS[item.department]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{PRIORITY_LABELS[item.priority]}</span>
              <span aria-hidden="true">·</span>
              <span>{STATUS_LABELS[item.status]}</span>
            </div>
            <h2
              id="detail-modal-title"
              className="font-display text-lg font-bold text-white leading-snug"
            >
              {item.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết"
            className="p-1.5 text-blue-100 hover:text-white hover:bg-white/15 rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-[#E7EEF7]">
            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-[#154396] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Ngày thực hiện</p>
                <p className="font-semibold text-slate-900 tabular-nums">
                  {dayMeta?.dayName}, {formatDisplayDate(item.date)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#154396] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Thời gian</p>
                <p className="font-mono tabular-nums font-semibold text-slate-900">
                  {item.startTime} – {item.endTime} · Buổi{' '}
                  {SESSION_LABELS[item.session].toLowerCase()}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#154396] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Địa điểm</p>
                <p className="font-medium text-slate-900">{item.location}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <UserIcon className="w-4 h-4 text-[#154396] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Chủ trì / Phụ trách</p>
                <p className="font-medium text-slate-900">{item.host}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Users className="w-4 h-4 text-[#154396] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">Thành phần tham dự</p>
                <p className="text-slate-800">{item.participants}</p>
              </div>
            </div>

            {item.notes && (
              <div className="p-3.5 bg-[#F4F7FB] border border-[#DCE4F0] rounded-lg space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0F2E6D]">
                  <FileText className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                  <span>Ghi chú &amp; Chuẩn bị</span>
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">{item.notes}</p>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-t border-[#E7EEF7]">
            <span>Người cập nhật: {item.createdByName}</span>
            {item.priority === 'urgent' && (
              <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Lưu ý thay đổi / Khẩn</span>
              </span>
            )}
            {item.status === 'cancelled' && (
              <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                <Slash className="w-3.5 h-3.5" />
                <span>Đã hoãn / hủy</span>
              </span>
            )}
          </div>
        </div>

        <div className="px-6 py-4 bg-[#F8FAFE] border-t border-[#DCE4F0] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleStar(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                isStarred
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : 'bg-white border-[#DCE4F0] text-slate-700 hover:bg-[#EFF4FF] hover:text-[#154396]'
              }`}
            >
              <Star className="w-3.5 h-3.5" fill={isStarred ? 'currentColor' : 'none'} />
              <span>{isStarred ? 'Đang theo dõi' : 'Theo dõi'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#DCE4F0] text-slate-700 hover:bg-[#EFF4FF] hover:text-[#154396] rounded-lg transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Đã sao chép</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép gửi nhóm</span>
                </>
              )}
            </button>
          </div>

          {canEdit && (
            <div className="flex items-center gap-2">
              {isLocked ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Đã chốt trạng thái</span>
                </span>
              ) : (
                <>
                  {item.status === 'scheduled' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await onQuickStatus(item.id, 'completed');
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Hoàn thành</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEdit(item);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#154396] hover:bg-[#103476] rounded-lg transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Chỉnh sửa</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
