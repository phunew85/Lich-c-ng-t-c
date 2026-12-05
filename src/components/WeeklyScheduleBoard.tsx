import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BookOpen,
  Building2,
  Calendar,
  CalendarCheck,
  CalendarCheck2,
  CalendarDays,
  CalendarOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  Edit3,
  FileEdit,
  FileText,
  Flag,
  Flame,
  Landmark,
  Layers,
  LayoutGrid,
  List,
  Lock,
  MapPin,
  Megaphone,
  Moon,
  Phone,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Slash,
  Sparkles,
  Star,
  Sun,
  Sunset,
  Trash2,
  TrendingUp,
  User as UserIcon,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  DEPARTMENT_LABELS,
  DepartmentType,
  PRIORITY_LABELS,
  ScheduleItem,
  ScheduleStatus,
  SESSION_LABELS,
  SessionType,
  STATUS_LABELS,
  WeekAnnouncement,
} from '../types/schedule';
import {
  addDaysIso,
  formatDisplayDate,
  formatShortDate,
  getAcademicYear,
  getIsoWeekNumber,
  getMondayIso,
  getTodayIso,
  getWeekDays,
} from '../utils/dateUtils';
import { WorkspaceTab } from './TopBar';

const HERO_CAMPUS_IMAGE = '/src/assets/images/school_campus_header_1796382760169.jpg';

interface WeeklyScheduleBoardProps {
  activeTab: WorkspaceTab;
  selectedWeekStart: string;
  onChangeWeek: (weekStart: string) => void;
  selectedDepartment: DepartmentType | 'all';
  onChangeDepartment: (dept: DepartmentType | 'all') => void;
  selectedSession: SessionType | 'all';
  onChangeSession: (session: SessionType | 'all') => void;
  items: ScheduleItem[];
  allWeekItems: ScheduleItem[];
  announcement: WeekAnnouncement | null;
  loading: boolean;
  canEdit: boolean;
  isAdmin: boolean;
  starredIds: string[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onToggleStar: (itemId: string) => void;
  onInspectItem: (item: ScheduleItem) => void;
  onEditItem: (item: ScheduleItem) => void;
  onCreateItem: (defaultDate?: string, defaultSession?: SessionType) => void;
  onDeleteItem: (itemId: string) => Promise<void>;
  onQuickStatus: (itemId: string, status: ScheduleStatus) => Promise<void>;
  onEditAnnouncement: () => void;
  onSeedSample: () => Promise<void>;
  onResetFilters: () => void;
  onJumpToToday: () => void;
  hasActiveFilters: boolean;
}

const SchoolCrest: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14 sm:w-16 sm:h-16 shrink-0',
}) => {
  const uid = useId().replace(/:/g, '');
  const shieldGradId = `nk-shield-${uid}`;
  const goldGradId = `nk-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={shieldGradId} x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="55%" stopColor="#12367D" />
          <stop offset="100%" stopColor="#081A42" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="14" y1="8" x2="50" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Outer Heraldic Shield */}
      <path
        d="M32 4.5L53.5 11.2V29.5C53.5 43.8 44 53.9 32 59.5C20 53.9 10.5 43.8 10.5 29.5V11.2L32 4.5Z"
        fill={`url(#${shieldGradId})`}
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Inner Institutional Border */}
      <path
        d="M32 8.2L49.8 13.8V29.4C49.8 41.6 41.9 50.3 32 55.3C22.1 50.3 14.2 41.6 14.2 29.4V13.8L32 8.2Z"
        stroke="#93C5FD"
        strokeOpacity="0.4"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Rising Sun Rays & Academic Star */}
      <path
        d="M23.5 19.5C25.5 16.5 28.5 14.8 32 14.8C35.5 14.8 38.5 16.5 40.5 19.5"
        stroke="#FDE68A"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M32 10.2L33.25 13.3L36.6 13.5L34 15.6L34.85 18.85L32 17L29.15 18.85L30 15.6L27.4 13.5L30.75 13.3L32 10.2Z"
        fill={`url(#${goldGradId})`}
      />

      {/* Scholarly Pen Nib (Honoring Nguyen Khuyen Heritage) */}
      <path
        d="M32 18.8L35.4 24.4L32 27.6L28.6 24.4L32 18.8Z"
        fill={`url(#${goldGradId})`}
      />
      <path
        d="M32 19.8V24.6"
        stroke="#0A204E"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="32" cy="24.6" r="0.85" fill="#0A204E" />

      {/* Open Book of Knowledge */}
      <path
        d="M18.2 27.2C22.6 25.4 27.4 26 32 28.8C36.6 26 41.4 25.4 45.8 27.2V39.2C41.4 37.5 36.6 38.1 32 40.8C27.4 38.1 22.6 37.5 18.2 39.2V27.2Z"
        fill="#FFFFFF"
      />
      <path
        d="M32 28.8V40.8"
        stroke="#154396"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M21.4 30.8C24.2 30.1 26.8 30.4 29.1 31.4M21.4 34.1C24.2 33.4 26.8 33.7 29.1 34.7M42.6 30.8C39.8 30.1 37.2 30.4 34.9 31.4M42.6 34.1C39.8 33.4 37.2 33.7 34.9 34.7"
        stroke="#154396"
        strokeOpacity="0.45"
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Golden Laurel Sprigs */}
      <path
        d="M19.5 42.5C21 45.6 23.6 47.7 26.6 48.8M44.5 42.5C43 45.6 40.4 47.7 37.4 48.8"
        stroke={`url(#${goldGradId})`}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M18.6 40.2C20.2 40.5 21.4 41.6 21.5 43M45.4 40.2C43.8 40.5 42.6 41.6 42.5 43"
        stroke="#FDE68A"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* School Monogram: NK */}
      <text
        x="32"
        y="50.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.5"
        fontWeight="800"
        letterSpacing="1.1"
        fontFamily="Outfit, system-ui, sans-serif"
      >
        NK
      </text>
    </svg>
  );
};

const SessionIcon: React.FC<{ session: SessionType }> = ({ session }) => {
  if (session === 'morning') {
    return <Sun className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />;
  }
  if (session === 'afternoon') {
    return <Sunset className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />;
  }
  return <Moon className="w-3.5 h-3.5 text-indigo-700 shrink-0" aria-hidden="true" />;
};

const DepartmentIcon: React.FC<{ department: DepartmentType }> = ({ department }) => {
  switch (department) {
    case 'toan_truong':
      return <Building2 className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />;
    case 'dang_uy':
      return <Landmark className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />;
    case 'bgh':
      return <Award className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />;
    case 'chuyen_mon':
      return <BookOpen className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />;
    case 'doan_the':
      return <Flag className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />;
    case 'doi_tntp':
      return <Flame className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />;
    case 'hanh_chinh':
      return <ClipboardList className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />;
  }
};

export const WeeklyScheduleBoard: React.FC<WeeklyScheduleBoardProps> = ({
  activeTab,
  selectedWeekStart,
  onChangeWeek,
  selectedDepartment,
  onChangeDepartment,
  selectedSession,
  onChangeSession,
  items,
  allWeekItems,
  announcement,
  loading,
  canEdit,
  isAdmin,
  starredIds,
  searchQuery,
  onSearchChange,
  onToggleStar,
  onInspectItem,
  onEditItem,
  onCreateItem,
  onDeleteItem,
  onQuickStatus,
  onEditAnnouncement,
  onSeedSample,
  onResetFilters,
  onJumpToToday,
  hasActiveFilters,
}) => {
  const [selectedDayFilter, setSelectedDayFilter] = useState<string>('all');
  const [priorityOnly, setPriorityOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'timeline' | 'matrix'>('timeline');
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const weekDays = useMemo(() => getWeekDays(selectedWeekStart), [selectedWeekStart]);
  const todayIso = getTodayIso();
  const currentWeekMonday = getMondayIso(todayIso);
  const weekEndIso = addDaysIso(selectedWeekStart, 6);
  const weekNumber = announcement?.weekNumber ?? getIsoWeekNumber(selectedWeekStart);
  const schoolYear = announcement?.schoolYear ?? getAcademicYear(selectedWeekStart);

  useEffect(() => {
    setSelectedDayFilter('all');
    setConfirmDeleteId(null);
  }, [selectedWeekStart]);

  // Live KPI stats derived from week items
  const kpiStats = useMemo(() => {
    const total = allWeekItems.length;
    const todayItems = allWeekItems.filter((i) => i.date === todayIso);
    const todayCount = todayItems.length;
    const todayMorning = todayItems.filter((i) => i.session === 'morning').length;
    const todayAfternoon = todayItems.filter(
      (i) => i.session === 'afternoon' || i.session === 'evening'
    ).length;
    const urgentCount = allWeekItems.filter((i) => i.priority === 'urgent').length;
    const importantCount = allWeekItems.filter((i) => i.priority === 'important').length;
    const priorityCount = urgentCount + importantCount;
    const completedCount = allWeekItems.filter((i) => i.status === 'completed').length;
    const completionRatio = total > 0 ? completedCount / total : 0;
    const dailyCounts = weekDays.slice(0, 6).map((day) => ({
      isoDate: day.isoDate,
      label: day.shortName,
      isToday: day.isToday,
      count: allWeekItems.filter((i) => i.date === day.isoDate).length,
    }));
    const maxDailyCount = Math.max(1, ...dailyCounts.map((d) => d.count));

    return {
      total,
      todayCount,
      todayMorning,
      todayAfternoon,
      urgentCount,
      importantCount,
      priorityCount,
      completedCount,
      completionRatio,
      dailyCounts,
      maxDailyCount,
    };
  }, [allWeekItems, todayIso, weekDays]);

  const displayedItems = useMemo(() => {
    if (!priorityOnly) return items;
    return items.filter((i) => i.priority === 'important' || i.priority === 'urgent');
  }, [items, priorityOnly]);

  const visibleDays = useMemo(() => {
    if (activeTab === 'today') {
      const todayDay = weekDays.find((d) => d.isoDate === todayIso);
      return todayDay ? [todayDay] : weekDays;
    }
    if (selectedDayFilter !== 'all') {
      const matched = weekDays.filter((d) => d.isoDate === selectedDayFilter);
      return matched.length > 0 ? matched : weekDays;
    }
    return weekDays;
  }, [activeTab, weekDays, todayIso, selectedDayFilter]);

  const itemsByDay = useMemo(() => {
    const map = new Map<string, ScheduleItem[]>();
    for (const day of weekDays) {
      map.set(day.isoDate, []);
    }
    const sorted = [...displayedItems].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });
    for (const item of sorted) {
      const list = map.get(item.date);
      if (list) {
        list.push(item);
      }
    }
    return map;
  }, [displayedItems, weekDays]);

  const matrixDays = useMemo(() => {
    const sundayIso = addDaysIso(selectedWeekStart, 6);
    const hasSunday = displayedItems.some((i) => i.date === sundayIso);
    return hasSunday ? weekDays : weekDays.slice(0, 6);
  }, [weekDays, displayedItems, selectedWeekStart]);

  const matrixSessions = useMemo<SessionType[]>(() => {
    const hasEvening = displayedItems.some((i) => i.session === 'evening');
    return hasEvening ? ['morning', 'afternoon', 'evening'] : ['morning', 'afternoon'];
  }, [displayedItems]);

  const handleSeed = async () => {
    setSeeding(true);
    setActionError(null);
    try {
      await onSeedSample();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Không thể nạp lịch mẫu.');
    } finally {
      setSeeding(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Ngày',
      'Thứ',
      'Buổi',
      'Giờ bắt đầu',
      'Giờ kết thúc',
      'Nội dung công việc',
      'Địa điểm',
      'Chủ trì',
      'Thành phần tham dự',
      'Bộ phận',
      'Mức độ',
      'Trạng thái',
      'Ghi chú',
    ];
    const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const sorted = [...displayedItems].sort((a, b) =>
      a.date !== b.date ? a.date.localeCompare(b.date) : a.startTime.localeCompare(b.startTime)
    );
    const rows = sorted.map((item) => {
      const dayMeta = weekDays.find((d) => d.isoDate === item.date);
      return [
        formatDisplayDate(item.date),
        dayMeta?.dayName || '',
        SESSION_LABELS[item.session],
        item.startTime,
        item.endTime,
        item.title,
        item.location,
        item.host,
        item.participants,
        DEPARTMENT_LABELS[item.department],
        PRIORITY_LABELS[item.priority],
        STATUS_LABELS[item.status],
        item.notes || '',
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lich-cong-tac-tuan-${weekNumber}-nguyen-khuyen-${selectedWeekStart}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleQuickStatusAction = async (itemId: string, nextStatus: ScheduleStatus) => {
    setActionError(null);
    try {
      await onQuickStatus(itemId, nextStatus);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Không thể cập nhật trạng thái.');
    }
  };

  const handleDeleteConfirm = async (itemId: string) => {
    setActionError(null);
    try {
      await onDeleteItem(itemId);
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Không thể xóa mục công việc.');
    }
  };

  return (
    <div className="print-container space-y-5">
      {/* Formal Print-Only School Header */}
      <div className="hidden print-only border-b-2 border-[#0F2E6D] pb-4 mb-4">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#0F2E6D]">
              Trường Tiểu học và THCS Nguyễn Khuyến
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
              LỊCH CÔNG TÁC TUẦN THỨ {weekNumber}
            </h1>
            <p className="text-sm text-slate-700 mt-0.5 tabular-nums">
              Năm học {schoolYear} · Từ ngày {formatDisplayDate(selectedWeekStart)} đến ngày{' '}
              {formatDisplayDate(weekEndIso)}
            </p>
          </div>
          {announcement?.dutyOfficer && (
            <div className="text-right text-xs text-slate-700">
              <p className="font-semibold text-slate-900">Trực lãnh đạo tuần:</p>
              <p>{announcement.dutyOfficer}</p>
            </div>
          )}
        </div>
        {announcement?.focusTheme && (
          <p className="text-sm text-slate-800 mt-3 pt-2 border-t border-slate-300">
            <span className="font-semibold">Trọng tâm tuần:</span> {announcement.focusTheme}
          </p>
        )}
      </div>

      {/* Balanced 50/50 Institutional School Hero Header + Focus & KPI Strip */}
      <section className="no-print border border-[#C6D5EC] rounded-xl overflow-hidden bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column (50%): Royal Blue Weekly Governance & Controls */}
          <div className="lg:col-span-6 bg-gradient-to-br from-[#0A204E] via-[#133B86] to-[#1A4FB3] text-white p-4 sm:p-6 xl:p-7 flex flex-col justify-between gap-5 min-w-0">
            <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
              <SchoolCrest />
              <div className="min-w-0 space-y-1.5">
                <p className="text-xs sm:text-sm font-medium text-blue-100/95">
                  Trường Tiểu học và THCS Nguyễn Khuyến
                </p>
                <h1 className="font-display text-xl sm:text-[26px] font-bold uppercase tracking-normal text-white leading-tight text-balance">
                  {activeTab === 'today'
                    ? 'Lịch Công Tác Hôm Nay'
                    : activeTab === 'starred'
                    ? 'Công Việc Đang Theo Dõi'
                    : 'LỊCH CÔNG TÁC TUẦN'}
                </h1>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-blue-100 pt-0.5">
                  <span className="tabular-nums font-medium text-white">
                    Năm học {schoolYear}
                  </span>
                  <span aria-hidden="true" className="text-blue-200/60">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">
                    {activeTab === 'today'
                      ? formatDisplayDate(todayIso)
                      : `${formatDisplayDate(selectedWeekStart)} – ${formatDisplayDate(weekEndIso)}`}
                  </span>
                  {selectedWeekStart === currentWeekMonday && (
                    <>
                      <span aria-hidden="true" className="text-blue-200/60">
                        ·
                      </span>
                      <span className="font-semibold text-sky-200">Tuần hiện tại</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Week Switcher & Export Action Bar */}
            <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 pt-3 border-t border-white/15 min-w-0">
              <div className="inline-flex items-center min-h-[36px] bg-white/10 border border-white/20 rounded-lg p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeWeek(addDaysIso(selectedWeekStart, -7))}
                  aria-label="Tuần trước"
                  className="p-1.5 xl:p-2 text-blue-100 hover:text-white hover:bg-white/15 rounded-md transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeWeek(currentWeekMonday)}
                  className="inline-flex items-center gap-1 sm:gap-1.5 px-2 xl:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-white hover:bg-white/15 rounded-md transition-colors whitespace-nowrap"
                >
                  <CalendarCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Tuần này</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeWeek(addDaysIso(selectedWeekStart, 7))}
                  aria-label="Tuần sau"
                  className="p-1.5 xl:p-2 text-blue-100 hover:text-white hover:bg-white/15 rounded-md transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={displayedItems.length === 0}
                className="flex-1 min-w-0 min-h-[36px] inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-white bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Xuất CSV</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 min-w-0 min-h-[36px] inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-[#0F2E6D] bg-white rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" />
                <span>In lịch</span>
              </button>
            </div>
          </div>

          {/* Right Column (50%): Featured Campus Showcase & Duty Leadership Panel */}
          <div className="lg:col-span-6 relative min-h-[220px] sm:min-h-[250px] lg:min-h-full bg-[#133B86] overflow-hidden border-t lg:border-t-0 lg:border-l border-white/15">
            {!heroImgFailed ? (
              <img
                src={HERO_CAMPUS_IMAGE}
                alt="Khuôn viên Trường Tiểu học và THCS Nguyễn Khuyến"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#154396] to-[#0A204E] flex items-center justify-center opacity-40"
              >
                <SchoolCrest />
              </div>
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#081A42]/92 via-[#0A204E]/40 to-[#0A204E]/15"
            />
            <div className="relative z-10 h-full flex flex-col justify-end p-4 sm:p-5 lg:p-6">
              <div className="bg-[#081A42]/75 backdrop-blur-sm border border-white/20 rounded-xl p-3.5 sm:p-4 text-white space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200">
                    <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Trực Ban Giám hiệu · Tuần {weekNumber}</span>
                  </p>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={onEditAnnouncement}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-100 hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cập nhật</span>
                    </button>
                  )}
                </div>
                <p className="inline-flex flex-wrap items-center gap-2 font-display text-base sm:text-lg font-bold text-white leading-snug tabular-nums">
                  <Phone className="w-4 h-4 text-sky-200 shrink-0" aria-hidden="true" />
                  <span>0935.846.399 - 0944.987.448</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Focus Bar */}
        <div className="focus-banner-sheen relative overflow-hidden px-4 sm:px-6 py-4 sm:py-5 bg-gradient-to-r from-[#DCE8FC] via-[#EEF5FF] to-[#E1ECFE] border-t border-b border-[#AFC7F0] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="relative z-10 flex items-start gap-4 min-w-0 flex-1">
            <div className="relative w-12 h-12 shrink-0 mt-0.5 flex items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-xl border-2 border-[#154396]/45 animate-focus-ripple pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-xl border-2 border-[#1D4ED8]/35 animate-focus-ripple-delayed pointer-events-none"
              />
              <span className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-[#1D4ED8] via-[#154396] to-[#0A204E] text-white inline-flex items-center justify-center shadow-sm">
                <Megaphone className="w-5 h-5 animate-focus-icon" aria-hidden="true" />
                <svg
                  viewBox="0 0 12 20"
                  fill="none"
                  aria-hidden="true"
                  className="w-2.5 h-4 -ml-0.5 text-amber-300 animate-focus-wave"
                >
                  <path
                    d="M2 6.5C3.8 8 3.8 12 2 13.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M5.8 3.5C9.2 6.5 9.2 13.5 5.8 16.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1.5 font-roboto text-xs sm:text-[13px] font-bold uppercase tracking-wider text-red-600">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-focus-sparkle shrink-0" aria-hidden="true" />
                  <span>Trọng tâm tuần:</span>
                </span>
              </div>

              <div
                key={`focus-${selectedWeekStart}-${announcement?.focusTheme || 'empty'}`}
                className="mt-1"
              >
                {announcement?.focusTheme ? (
                  <p className="animate-focus-text text-[15px] sm:text-[17px] font-bold leading-snug whitespace-pre-line">
                    {announcement.focusTheme}
                  </p>
                ) : (
                  <p className="animate-panel-in text-sm font-medium text-slate-600">
                    Chưa cập nhật nội dung trọng tâm cho tuần này.
                  </p>
                )}
                {announcement?.dutyOfficer && (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <UserCheck className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />
                    <span>Trực lãnh đạo: {announcement.dutyOfficer}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={onEditAnnouncement}
              className="relative z-10 self-start lg:self-center inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#154396] bg-white border border-[#AFC7F0] hover:bg-[#EFF4FF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Cập nhật trọng tâm</span>
            </button>
          )}
        </div>

        {/* 4-Column Executive Educational Dashboard Strip */}
        <div className="p-3 sm:p-5 bg-gradient-to-b from-[#E7EFFC] via-[#EEF4FE] to-[#F5F8FF] grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {/* Card 1: Total Weekly Workload + Live 6-Day Activity Sparkline */}
          <button
            type="button"
            onClick={() => {
              setPriorityOnly(false);
              setSelectedDayFilter('all');
              onResetFilters();
            }}
            className="relative overflow-hidden bg-gradient-to-br from-white via-white to-[#EFF4FF] border border-[#C2D4F0] rounded-2xl p-3.5 sm:p-4 text-left shadow-[0_4px_16px_-4px_rgba(15,46,109,0.09)] hover:border-[#154396]/65 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-10px_rgba(21,67,150,0.24)] transition-all duration-200 group flex flex-col justify-between"
          >
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#0A204E] via-[#154396] to-[#2563EB]"
            />
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <div className="min-w-0">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 group-hover:text-[#154396] transition-colors">
                  Tổng công việc
                </p>
                <p className="font-display tabular-nums text-[26px] sm:text-[34px] font-bold text-[#0A204E] leading-none tracking-tight mt-1.5">
                  {kpiStats.total}
                </p>
              </div>
              <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#1D4ED8] via-[#154396] to-[#0A204E] text-white shadow-[0_6px_14px_-4px_rgba(21,67,150,0.45)] ring-1 ring-white/25 inline-flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <CalendarDays className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </span>
            </div>

            {/* Live Mon-Sat Distribution Bars */}
            <div className="mt-3 pt-2.5 border-t border-[#E7EFFA] space-y-2">
              <div
                aria-hidden="true"
                className="flex items-end gap-1 h-5"
                title="Phân bố công việc từ Thứ 2 đến Thứ 7"
              >
                {kpiStats.dailyCounts.map((day) => {
                  const heightPct =
                    day.count > 0 ? Math.max(24, Math.round((day.count / kpiStats.maxDailyCount) * 100)) : 12;
                  return (
                    <div key={day.isoDate} className="flex-1 flex flex-col items-center gap-0.5 h-full justify-end">
                      <span
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-sm transition-all duration-300 ${
                          day.count === 0
                            ? 'bg-[#E2ECFC]'
                            : day.isToday
                            ? 'bg-gradient-to-t from-[#154396] to-[#0EA5E9]'
                            : 'bg-[#154396]/75 group-hover:bg-[#154396]'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-600">
                <span className="font-semibold text-[#154396] tabular-nums truncate">
                  Tuần {weekNumber} (T2–T7)
                </span>
                <ChevronRight
                  className="w-3.5 h-3.5 text-[#154396]/70 shrink-0 group-hover:translate-x-0.5 group-hover:text-[#154396] transition-all"
                  aria-hidden="true"
                />
              </div>
            </div>
          </button>

          {/* Card 2: Today's Schedule + Live Session Split */}
          <button
            type="button"
            onClick={() => {
              setPriorityOnly(false);
              onJumpToToday();
            }}
            className="relative overflow-hidden bg-gradient-to-br from-white via-[#F9FCFF] to-[#E6F4FE] border border-[#BFD9F2] rounded-2xl p-3.5 sm:p-4 text-left shadow-[0_4px_16px_-4px_rgba(2,132,199,0.09)] hover:border-[#0284C7]/65 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-10px_rgba(2,132,199,0.24)] transition-all duration-200 group flex flex-col justify-between"
          >
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#154396] via-[#0284C7] to-[#38BDF8]"
            />
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <div className="min-w-0">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 group-hover:text-[#0369A1] transition-colors">
                  Lịch hôm nay
                </p>
                <p className="font-display tabular-nums text-[26px] sm:text-[34px] font-bold text-[#0369A1] leading-none tracking-tight mt-1.5">
                  {kpiStats.todayCount}
                </p>
              </div>
              <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#0EA5E9] via-[#0284C7] to-[#075985] text-white shadow-[0_6px_14px_-4px_rgba(2,132,199,0.45)] ring-1 ring-white/25 inline-flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <CalendarCheck2 className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </span>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#E2EFFB] space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-600 tabular-nums">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Sun className="w-3 h-3 text-amber-500 shrink-0" aria-hidden="true" />
                  <span>Sáng {kpiStats.todayMorning}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <Sunset className="w-3 h-3 text-[#0284C7] shrink-0" aria-hidden="true" />
                  <span>Chiều {kpiStats.todayAfternoon}</span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-600">
                <span className="font-semibold text-[#0369A1] tabular-nums truncate">
                  Ngày {formatShortDate(todayIso)}
                </span>
                <ChevronRight
                  className="w-3.5 h-3.5 text-[#0369A1]/70 shrink-0 group-hover:translate-x-0.5 group-hover:text-[#0369A1] transition-all"
                  aria-hidden="true"
                />
              </div>
            </div>
          </button>

          {/* Card 3: Priority & Urgent Breakdown */}
          <button
            type="button"
            onClick={() => setPriorityOnly((prev) => !prev)}
            className={`relative overflow-hidden rounded-2xl p-3.5 sm:p-4 text-left transition-all duration-200 group flex flex-col justify-between ${
              priorityOnly
                ? 'bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] border-2 border-[#D97706] shadow-[0_10px_24px_-6px_rgba(217,119,6,0.26)]'
                : 'bg-gradient-to-br from-white via-[#FFFDF8] to-[#FEF6DF] border border-[#ECD6A4] shadow-[0_4px_16px_-4px_rgba(217,119,6,0.09)] hover:border-[#D97706]/75 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-10px_rgba(217,119,6,0.22)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#FBBF24]"
            />
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <div className="min-w-0">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 group-hover:text-[#B45309] transition-colors">
                  {priorityOnly ? 'Đang lọc ưu tiên' : 'Quan trọng · Khẩn'}
                </p>
                <p className="font-display tabular-nums text-[26px] sm:text-[34px] font-bold text-[#B45309] leading-none tracking-tight mt-1.5">
                  {kpiStats.priorityCount}
                </p>
              </div>
              <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#F59E0B] via-[#D97706] to-[#92400E] text-white shadow-[0_6px_14px_-4px_rgba(217,119,6,0.45)] ring-1 ring-white/25 inline-flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </span>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#F4E6C3] space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] tabular-nums">
                <span className="font-semibold text-red-700">Khẩn {kpiStats.urgentCount}</span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-medium text-amber-800">
                  Quan trọng {kpiStats.importantCount}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-600">
                <span className="font-semibold text-[#B45309] truncate">
                  {priorityOnly ? 'Nhấn để xem tất cả' : 'Nhấn để lọc nhanh'}
                </span>
                <ChevronRight
                  className="w-3.5 h-3.5 text-[#B45309]/70 shrink-0 group-hover:translate-x-0.5 group-hover:text-[#B45309] transition-all"
                  aria-hidden="true"
                />
              </div>
            </div>
          </button>

          {/* Card 4: Weekly Progress + Live SVG Radial Gauge */}
          <div className="relative overflow-hidden bg-gradient-to-br from-white via-[#FAFFFD] to-[#E6FAF0] border border-[#BDE7D1] rounded-2xl p-3.5 sm:p-4 shadow-[0_4px_16px_-4px_rgba(5,150,105,0.09)] flex flex-col justify-between">
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#154396] via-[#0EA5E9] to-[#10B981]"
            />
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <div className="min-w-0">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Tiến độ tuần
                </p>
                <p className="font-display tabular-nums text-[26px] sm:text-[34px] font-bold text-slate-900 leading-none tracking-tight mt-1.5">
                  {kpiStats.completedCount}
                  <span className="text-sm sm:text-base font-medium text-slate-400 ml-0.5">
                    /{kpiStats.total}
                  </span>
                </p>
              </div>

              {/* Live SVG Radial Completion Ring */}
              <div className="relative w-11 h-11 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 48 48" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="24"
                    cy="24"
                    r="19"
                    fill="none"
                    stroke="#DCFCE7"
                    strokeWidth="4.5"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r="19"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={119.38}
                    strokeDashoffset={119.38 * (1 - kpiStats.completionRatio)}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <span className="absolute font-mono tabular-nums text-[10px] sm:text-[11px] font-bold text-[#047857]">
                  {Math.round(kpiStats.completionRatio * 100)}%
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#D9F2E4] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] sm:text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-[#047857]">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Đã hoàn thành</span>
                </span>
                <span className="font-mono tabular-nums font-medium text-slate-600">
                  Còn {Math.max(0, kpiStats.total - kpiStats.completedCount)}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#DCFCE7] rounded-full overflow-hidden">
                <div
                  style={{
                    transform: `scaleX(${kpiStats.completionRatio})`,
                    transformOrigin: 'left',
                  }}
                  className="h-full w-full bg-gradient-to-r from-[#154396] via-[#0EA5E9] to-[#10B981] rounded-full transition-transform duration-300 ease-out"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search, View Mode Switcher & Day Strip Toolbar */}
      <section className="no-print space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm nội dung, người chủ trì, phòng họp..."
              aria-label="Tìm kiếm lịch công tác"
              className="w-full min-h-[42px] pl-9 pr-3 py-2 text-sm bg-white border border-[#C6D5EC] rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#154396] transition-colors"
            />
          </div>

          {activeTab === 'week' && (
            <div
              role="group"
              aria-label="Chế độ hiển thị lịch tuần"
              className="inline-flex items-center p-1 bg-[#DCE8FC] rounded-lg self-start sm:self-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'timeline'
                    ? 'bg-[#154396] text-white font-semibold'
                    : 'text-[#0F2E6D] hover:bg-white/60'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Theo ngày</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'matrix'
                    ? 'bg-[#154396] text-white font-semibold'
                    : 'text-[#0F2E6D] hover:bg-white/60'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Ma trận tuần</span>
              </button>
            </div>
          )}
        </div>

        {activeTab === 'week' && viewMode === 'timeline' && (
          <div className="flex items-center gap-1 p-1 bg-[#DCE8FC] rounded-lg overflow-x-auto">
            <button
              type="button"
              onClick={() => setSelectedDayFilter('all')}
              className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedDayFilter === 'all'
                  ? 'bg-[#154396] text-white font-semibold'
                  : 'text-[#0F2E6D] hover:bg-white/60'
              }`}
            >
              Cả tuần
            </button>
            {weekDays.map((day) => {
              const active = selectedDayFilter === day.isoDate;
              return (
                <button
                  key={day.isoDate}
                  type="button"
                  onClick={() => setSelectedDayFilter(day.isoDate)}
                  className={`px-2.5 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-[#154396] text-white font-semibold'
                      : day.isToday
                      ? 'text-[#154396] font-bold bg-white hover:bg-white'
                      : 'text-[#0F2E6D] hover:bg-white/60'
                  }`}
                >
                  {day.shortName} · {formatShortDate(day.isoDate)}
                </button>
              );
            })}
          </div>
        )}

        {/* Mobile Quick Department & Session Filter Bar */}
        <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="relative">
            <Layers
              className="w-4 h-4 text-[#154396] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              aria-label="Lọc theo bộ phận"
              value={selectedDepartment}
              onChange={(e) => onChangeDepartment(e.target.value as DepartmentType | 'all')}
              className="w-full min-h-[42px] pl-9 pr-3 py-2 text-sm font-medium text-[#0F2E6D] bg-white border border-[#C6D5EC] rounded-lg focus:outline-none focus:border-[#154396]"
            >
              <option value="all">Tất cả bộ phận</option>
              {(Object.keys(DEPARTMENT_LABELS) as DepartmentType[]).map((dept) => (
                <option key={dept} value={dept}>
                  {DEPARTMENT_LABELS[dept]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-4 gap-1 p-1 bg-[#DCE8FC] rounded-lg">
            {(['all', 'morning', 'afternoon', 'evening'] as const).map((sess) => {
              const active = selectedSession === sess;
              return (
                <button
                  key={sess}
                  type="button"
                  onClick={() => onChangeSession(sess)}
                  className={`py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#154396] text-white font-semibold'
                      : 'text-[#0F2E6D] hover:bg-white/60'
                  }`}
                >
                  {sess === 'all' ? 'Tất cả' : SESSION_LABELS[sess]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {actionError && (
        <div className="no-print p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-3">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-xs font-semibold underline shrink-0"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="bg-white border border-[#DCE4F0] rounded-xl divide-y divide-[#DCE4F0]">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="p-5 flex items-center gap-4 animate-pulse">
              <div className="w-28 h-5 bg-slate-200 rounded" />
              <div className="flex-1 space-y-2">
                <div className="w-2/3 h-4 bg-slate-200 rounded" />
                <div className="w-1/2 h-3 bg-slate-100 rounded" />
              </div>
              <div className="w-24 h-4 bg-slate-200 rounded hidden sm:block" />
            </div>
          ))}
        </div>
      ) : displayedItems.length === 0 ? (
        /* Empty State */
        <div className="bg-white border border-[#DCE4F0] rounded-xl p-10 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#EFF4FF] flex items-center justify-center text-[#154396]">
            <Calendar className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {hasActiveFilters || priorityOnly
                ? 'Không tìm thấy lịch công tác phù hợp'
                : activeTab === 'starred'
                ? 'Chưa có công việc nào được đánh dấu'
                : 'Tuần này chưa có lịch công tác được công bố'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {hasActiveFilters || priorityOnly
                ? 'Thử xóa bộ lọc bộ phận, mức độ ưu tiên hoặc từ khóa tìm kiếm để xem toàn bộ lịch tuần.'
                : activeTab === 'starred'
                ? 'Nhấn biểu tượng ngôi sao ở từng công việc để ghim các cuộc họp hoặc lịch trực bạn cần theo dõi.'
                : canEdit
                ? 'Bạn có thể tự thêm từng đầu việc hoặc nạp nhanh bộ lịch công tác mẫu cho tuần học này.'
                : 'Vui lòng quay lại sau khi Ban Giám hiệu hoặc Văn thư Trường Tiểu học và THCS Nguyễn Khuyến công bố lịch tuần.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {(hasActiveFilters || priorityOnly) && (
              <button
                type="button"
                onClick={() => {
                  setPriorityOnly(false);
                  onResetFilters();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-[#DCE4F0] rounded-lg hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Xóa bộ lọc</span>
              </button>
            )}
            {!hasActiveFilters && !priorityOnly && activeTab !== 'starred' && canEdit && (
              <>
                <button
                  type="button"
                  onClick={() => onCreateItem(selectedWeekStart)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#154396] rounded-lg hover:bg-[#103476] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm công việc đầu tiên</span>
                </button>
                <button
                  type="button"
                  onClick={handleSeed}
                  disabled={seeding}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#154396] bg-[#EFF4FF] rounded-lg hover:bg-[#E1EBFF] disabled:opacity-60 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{seeding ? 'Đang khởi tạo...' : 'Nạp lịch mẫu tuần học'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      ) : activeTab === 'week' && viewMode === 'matrix' ? (
        /* Executive Weekly Matrix Grid View */
        <div
          key={`matrix-${selectedWeekStart}`}
          className="animate-panel-in bg-white border border-[#B8CEF5] rounded-xl overflow-x-auto"
        >
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="bg-[#DDE8FC] border-b border-[#B8CEF5]">
                <th className="sticky left-0 z-10 w-24 px-4 py-3.5 text-xs font-bold text-[#0F2E6D] bg-[#D5E3FC] border-r border-[#B8CEF5]">
                  Buổi
                </th>
                {matrixDays.map((day) => (
                  <th
                    key={day.isoDate}
                    className={`px-3.5 py-3.5 border-r last:border-r-0 border-[#B8CEF5] align-top ${
                      day.isToday
                        ? 'bg-[#154396] text-white'
                        : 'bg-[#E5EEFD] text-[#0F2E6D]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold">
                        {day.isToday ? (
                          <CalendarCheck2 className="w-3.5 h-3.5 text-sky-200 shrink-0" aria-hidden="true" />
                        ) : (
                          <CalendarDays className="w-3.5 h-3.5 text-[#154396] shrink-0" aria-hidden="true" />
                        )}
                        <span>{day.dayName}</span>
                      </span>
                      {day.isToday && (
                        <span className="text-[11px] font-semibold text-sky-200">
                          Hôm nay
                        </span>
                      )}
                    </div>
                    <p
                      className={`font-mono tabular-nums text-xs font-medium mt-0.5 ${
                        day.isToday ? 'text-blue-100' : 'text-[#154396]'
                      }`}
                    >
                      {formatDisplayDate(day.isoDate)}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE4F0]">
              {matrixSessions.map((sess) => (
                <tr key={sess} className="align-top">
                  <th className="sticky left-0 z-10 px-4 py-4 bg-[#F1F6FF] border-r border-[#DCE4F0] text-left font-medium">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F2E6D]">
                      <SessionIcon session={sess} />
                      <span>{SESSION_LABELS[sess]}</span>
                    </div>
                  </th>
                  {matrixDays.map((day) => {
                    const cellItems = (itemsByDay.get(day.isoDate) || []).filter(
                      (i) => i.session === sess
                    );
                    return (
                      <td
                        key={`${day.isoDate}-${sess}`}
                        className={`p-2.5 border-r last:border-r-0 border-[#E7EEF7] align-top min-w-[152px] ${
                          day.isToday ? 'bg-[#F4F8FF]' : 'bg-white'
                        }`}
                      >
                        <div className="space-y-2">
                          {cellItems.length === 0 && !canEdit && (
                            <p className="py-3 text-center text-xs text-slate-300 select-none">
                              —
                            </p>
                          )}
                          {cellItems.map((item) => {
                            const isStarred = starredIds.includes(item.id);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => onInspectItem(item)}
                                className={`w-full text-left p-2.5 rounded-lg border transition-colors duration-150 hover:border-[#154396] hover:bg-[#EFF4FF]/80 ${
                                  item.status === 'cancelled'
                                    ? 'border-slate-200 bg-slate-50 opacity-65'
                                    : item.priority === 'urgent'
                                    ? 'border-red-200 bg-red-50/40'
                                    : item.priority === 'important'
                                    ? 'border-amber-200 bg-amber-50/40'
                                    : 'border-[#DCE4F0] bg-white'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1 text-xs">
                                  <span className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-[#154396]">
                                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                                    <span>
                                      {item.startTime}–{item.endTime}
                                    </span>
                                  </span>
                                  {isStarred && (
                                    <Star
                                      className="w-3.5 h-3.5 text-amber-500 shrink-0"
                                      fill="currentColor"
                                    />
                                  )}
                                </div>
                                <p
                                  className={`text-xs font-semibold text-slate-900 mt-1 line-clamp-2 leading-snug ${
                                    item.status === 'cancelled' ? 'line-through' : ''
                                  }`}
                                >
                                  {item.title}
                                </p>
                                <p className="flex items-center gap-1 text-xs text-slate-600 mt-1 truncate">
                                  <MapPin className="w-3 h-3 text-[#154396]/70 shrink-0" aria-hidden="true" />
                                  <span className="truncate">{item.location}</span>
                                </p>
                                <p className="flex items-center gap-1 text-xs text-slate-500 truncate mt-0.5">
                                  <UserIcon className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                                  <span className="truncate">{item.host}</span>
                                </p>
                              </button>
                            );
                          })}

                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => onCreateItem(day.isoDate, sess)}
                              aria-label={`Thêm việc ${SESSION_LABELS[sess]} ${day.dayName}`}
                              className="no-print w-full py-2 text-xs font-medium text-slate-500 hover:text-[#154396] hover:bg-[#EFF4FF] rounded-md transition-colors flex items-center justify-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Thêm</span>
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Executive Column-Aligned Weekly Schedule Sheet */
        <div
          key={`timeline-${selectedWeekStart}-${activeTab}`}
          className="animate-panel-in bg-white border border-[#B8CEF5] rounded-xl overflow-hidden"
        >
          {/* Desktop Column Header Row */}
          <div className="hidden lg:grid lg:grid-cols-[152px_minmax(0,1fr)] xl:grid-cols-[172px_minmax(0,1fr)] bg-[#133B86] text-white text-xs font-semibold">
            <div className="px-4 xl:px-5 py-3 border-r border-white/15">
              Thứ · Ngày
            </div>
            <div className="grid grid-cols-[152px_minmax(0,1.6fr)_minmax(0,1fr)_120px] gap-3 xl:grid-cols-[164px_minmax(0,1.65fr)_minmax(0,1fr)_124px] xl:gap-4 px-4 xl:px-5 py-3">
              <div>Thời gian · Buổi</div>
              <div>Nội dung công việc &amp; Thành phần</div>
              <div>Địa điểm · Chủ trì</div>
              <div className="text-right no-print">Thao tác</div>
            </div>
          </div>

          <div className="divide-y divide-[#B8CEF5]">
            {visibleDays.map((day) => {
              const dayItems = itemsByDay.get(day.isoDate) || [];
              if (activeTab === 'starred' && dayItems.length === 0) return null;
              if (day.isWeekend && dayItems.length === 0 && selectedDayFilter === 'all') {
                return null;
              }

              return (
                <section
                  key={day.isoDate}
                  className="grid grid-cols-1 lg:grid-cols-[152px_minmax(0,1fr)] xl:grid-cols-[172px_minmax(0,1fr)] items-stretch"
                >
                  {/* Day Header Bar (Mobile top banner + Desktop left blue spine) */}
                  <div
                    className={`px-4 py-3.5 sm:px-5 lg:px-4 xl:px-5 lg:py-4 border-b lg:border-b-0 lg:border-r flex lg:flex-col items-center lg:items-start justify-between lg:justify-start gap-2 min-w-0 ${
                      day.isToday
                        ? 'bg-gradient-to-r lg:bg-gradient-to-b from-[#154396] to-[#1D4ED8] text-white border-[#154396]'
                        : 'bg-[#DCE8FC] text-[#0F2E6D] border-[#B8CEF5]'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                        {day.isToday ? (
                          <CalendarCheck2 className="w-4 h-4 text-sky-200 shrink-0" aria-hidden="true" />
                        ) : (
                          <CalendarDays className="w-4 h-4 text-[#154396] shrink-0" aria-hidden="true" />
                        )}
                        <h2
                          className={`font-display text-sm sm:text-[15px] font-bold ${
                            day.isToday ? 'text-white' : 'text-[#0F2E6D]'
                          }`}
                        >
                          {day.dayName}
                        </h2>
                        {day.isToday && (
                          <span className="text-xs font-semibold text-sky-200 whitespace-nowrap">
                            · Hôm nay
                          </span>
                        )}
                      </div>
                      <p
                        className={`font-mono tabular-nums text-xs font-semibold pl-[22px] ${
                          day.isToday ? 'text-blue-100' : 'text-[#154396]'
                        }`}
                      >
                        {day.displayDate}
                      </p>
                    </div>

                    <div className="flex lg:flex-col items-center lg:items-start gap-3 lg:gap-1.5 lg:mt-3">
                      <span
                        className={`font-mono tabular-nums text-xs font-medium ${
                          day.isToday ? 'text-blue-100' : 'text-[#1E40AF]'
                        }`}
                      >
                        {dayItems.length} hoạt động
                      </span>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => onCreateItem(day.isoDate)}
                          aria-label={`Thêm công việc vào ${day.dayName}`}
                          className={`no-print inline-flex items-center gap-1 text-xs font-semibold transition-colors py-1 px-2 -mr-2 lg:px-0 lg:mr-0 rounded-md ${
                            day.isToday
                              ? 'text-white hover:text-sky-200'
                              : 'text-[#154396] hover:text-[#0F2E6D]'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Thêm việc</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right Day Schedule Rows */}
                  <div className="min-w-0 divide-y divide-[#E2EBFB]">
                    {dayItems.length === 0 ? (
                      <div className="px-4 sm:px-5 lg:px-4 xl:px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
                        <span className="inline-flex items-center gap-2">
                          <CalendarOff className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                          <span>Không có lịch công tác chung trong ngày này.</span>
                        </span>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => onCreateItem(day.isoDate)}
                            className="no-print inline-flex items-center gap-1 font-semibold text-[#154396] hover:underline shrink-0 py-1"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Lên lịch ngày này</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      dayItems.map((item) => {
                        const isStarred = starredIds.includes(item.id);
                        const isLockedForEditor = !isAdmin && item.status !== 'scheduled';
                        const isCancelled = item.status === 'cancelled';
                        const isCompleted = item.status === 'completed';

                        return (
                          <article
                            key={item.id}
                            className={`grid grid-cols-1 lg:grid-cols-[152px_minmax(0,1.6fr)_minmax(0,1fr)_120px] xl:grid-cols-[164px_minmax(0,1.65fr)_minmax(0,1fr)_124px] gap-2.5 lg:gap-3 xl:gap-4 px-4 py-4 sm:px-5 lg:px-4 xl:px-5 items-start transition-colors duration-150 hover:bg-[#F4F8FF] ${
                              isCancelled ? 'opacity-65' : ''
                            }`}
                          >
                            {/* Time & Session Column */}
                            <div className="min-w-0 flex flex-wrap lg:flex-col items-center lg:items-start justify-between lg:justify-start gap-2 lg:gap-1">
                              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-sm font-bold text-[#154396] whitespace-nowrap">
                                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>
                                  {item.startTime} – {item.endTime}
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap">
                                <SessionIcon session={item.session} />
                                <span>Buổi {SESSION_LABELS[item.session].toLowerCase()}</span>
                              </span>
                            </div>

                            {/* Main Content Column */}
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                <span className="inline-flex items-center gap-1 font-semibold text-[#154396]">
                                  <DepartmentIcon department={item.department} />
                                  <span>{DEPARTMENT_LABELS[item.department]}</span>
                                </span>
                                {item.priority === 'urgent' && (
                                  <>
                                    <span className="text-slate-300" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                                      <AlertCircle className="w-3.5 h-3.5" />
                                      <span>{PRIORITY_LABELS[item.priority]}</span>
                                    </span>
                                  </>
                                )}
                                {item.priority === 'important' && (
                                  <>
                                    <span className="text-slate-300" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>{PRIORITY_LABELS[item.priority]}</span>
                                    </span>
                                  </>
                                )}
                                {isCompleted && (
                                  <>
                                    <span className="text-slate-300" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>{STATUS_LABELS.completed}</span>
                                    </span>
                                  </>
                                )}
                                {isCancelled && (
                                  <>
                                    <span className="text-slate-300" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-medium text-red-700">
                                      <Slash className="w-3.5 h-3.5" />
                                      <span>{STATUS_LABELS.cancelled}</span>
                                    </span>
                                  </>
                                )}
                                {item.visibility === 'draft' && (
                                  <>
                                    <span className="text-slate-300" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                                      <FileEdit className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Bản nháp</span>
                                    </span>
                                  </>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => onInspectItem(item)}
                                className={`text-left text-[15px] lg:text-sm font-semibold text-slate-900 hover:text-[#154396] transition-colors leading-snug break-words ${
                                  isCancelled ? 'line-through' : ''
                                }`}
                              >
                                {item.title}
                              </button>

                              <p className="text-[13px] lg:text-xs text-slate-700 flex items-start gap-1.5 pt-0.5 leading-relaxed">
                                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                <span className="min-w-0 break-words">{item.participants}</span>
                              </p>

                              {item.notes && (
                                <p className="text-[13px] lg:text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                                  <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                                  <span className="min-w-0 break-words">Lưu ý: {item.notes}</span>
                                </p>
                              )}
                            </div>

                            {/* Location & Host Column */}
                            <div className="min-w-0 space-y-1 text-[13px] lg:text-xs pt-0.5 lg:pt-0">
                              <p className="flex items-start gap-1.5 font-medium text-slate-900">
                                <MapPin className="w-3.5 h-3.5 text-[#154396] shrink-0 mt-0.5" />
                                <span className="min-w-0 break-words">{item.location}</span>
                              </p>
                              <p className="flex items-start gap-1.5 text-slate-700">
                                <UserIcon className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                <span className="min-w-0 break-words">{item.host}</span>
                              </p>
                            </div>

                            {/* Actions Column */}
                            <div className="no-print min-w-0 flex flex-wrap items-center lg:justify-end gap-1.5 lg:gap-0.5 pt-1 lg:pt-0 shrink-0">
                              <button
                                type="button"
                                onClick={() => onToggleStar(item.id)}
                                aria-label={
                                  isStarred
                                    ? 'Bỏ đánh dấu theo dõi'
                                    : 'Đánh dấu theo dõi công việc'
                                }
                                title={isStarred ? 'Đang theo dõi' : 'Đánh dấu theo dõi'}
                                className={`min-w-[40px] min-h-[40px] lg:min-w-0 lg:min-h-0 inline-flex items-center justify-center p-2 lg:p-1.5 rounded-lg border transition-colors ${
                                  isStarred
                                    ? 'border-amber-200 bg-amber-50 text-amber-600'
                                    : 'border-[#E2EBFB] lg:border-transparent text-slate-500 hover:text-[#154396] hover:bg-[#EFF4FF]'
                                }`}
                              >
                                <Star
                                  className="w-4 h-4"
                                  fill={isStarred ? 'currentColor' : 'none'}
                                />
                              </button>

                              {canEdit && (
                                <>
                                  {isLockedForEditor ? (
                                    <span
                                      title="Công việc đã chốt trạng thái; chỉ Quản trị viên có thể mở lại"
                                      className="p-2 lg:p-1.5 text-slate-400"
                                    >
                                      <Lock className="w-4 h-4" />
                                    </span>
                                  ) : (
                                    <>
                                      {item.status === 'scheduled' && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleQuickStatusAction(item.id, 'completed')
                                          }
                                          title="Đánh dấu đã hoàn thành"
                                          aria-label="Đánh dấu đã hoàn thành"
                                          className="min-w-[40px] min-h-[40px] lg:min-w-0 lg:min-h-0 inline-flex items-center justify-center p-2 lg:p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg border border-[#E2EBFB] lg:border-transparent transition-colors"
                                        >
                                          <CheckCircle2 className="w-4 h-4" />
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => onEditItem(item)}
                                        title="Chỉnh sửa"
                                        aria-label={`Chỉnh sửa ${item.title}`}
                                        className="min-w-[40px] min-h-[40px] lg:min-w-0 lg:min-h-0 inline-flex items-center justify-center p-2 lg:p-1.5 text-slate-500 hover:text-[#154396] hover:bg-[#EFF4FF] rounded-lg border border-[#E2EBFB] lg:border-transparent transition-colors"
                                      >
                                        <Edit3 className="w-4 h-4" />
                                      </button>
                                      {confirmDeleteId === item.id ? (
                                        <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteConfirm(item.id)}
                                            className="text-xs font-semibold text-red-700 hover:underline whitespace-nowrap"
                                          >
                                            Xóa
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setConfirmDeleteId(null)}
                                            className="text-xs text-slate-600"
                                          >
                                            Hủy
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteId(item.id)}
                                          title="Xóa công việc"
                                          aria-label={`Xóa ${item.title}`}
                                          className="min-w-[40px] min-h-[40px] lg:min-w-0 lg:min-h-0 inline-flex items-center justify-center p-2 lg:p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg border border-[#E2EBFB] lg:border-transparent transition-colors"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      )}
                                    </>
                                  )}
                                </>
                              )}
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
