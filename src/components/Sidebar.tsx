import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Copy,
  Flag,
  Flame,
  Landmark,
  Layers,
  ListTodo,
  LogIn,
  LogOut,
  ShieldCheck,
  Star,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  DEPARTMENT_LABELS,
  DepartmentType,
  ScheduleItem,
  SESSION_LABELS,
  SessionType,
} from '../types/schedule';
import { getMondayIso } from '../utils/dateUtils';
import { WorkspaceTab } from './TopBar';

const DEPARTMENT_ICONS: Record<DepartmentType, React.ReactNode> = {
  toan_truong: <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />,
  dang_uy: <Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />,
  bgh: <Award className="w-4 h-4 shrink-0" aria-hidden="true" />,
  chuyen_mon: <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />,
  doan_the: <Flag className="w-4 h-4 shrink-0" aria-hidden="true" />,
  doi_tntp: <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />,
  hanh_chinh: <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />,
};

interface SidebarProps {
  selectedWeekStart: string;
  onChangeWeek: (weekStart: string) => void;
  selectedDepartment: DepartmentType | 'all';
  onChangeDepartment: (dept: DepartmentType | 'all') => void;
  selectedSession: SessionType | 'all';
  onChangeSession: (session: SessionType | 'all') => void;
  items: ScheduleItem[];
  user: User | null;
  roleTitle: string;
  onSignIn: () => void;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  isAdmin: boolean;
  starredCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  selectedWeekStart,
  onChangeWeek,
  selectedDepartment,
  onChangeDepartment,
  selectedSession,
  onChangeSession,
  items,
  user,
  roleTitle,
  onSignIn,
  onSignOut,
  mobileOpen,
  onCloseMobile,
  activeTab,
  onSelectTab,
  isAdmin,
  starredCount,
}) => {
  const [copiedUid, setCopiedUid] = useState(false);

  const deptCounts = React.useMemo(() => {
    const counts: Record<string, number> = {
      all: items.length,
      toan_truong: 0,
      dang_uy: 0,
      bgh: 0,
      chuyen_mon: 0,
      doan_the: 0,
      doi_tntp: 0,
      hanh_chinh: 0,
    };
    for (const item of items) {
      counts[item.department] = (counts[item.department] || 0) + 1;
    }
    return counts;
  }, [items]);

  const summaryStats = React.useMemo(() => {
    let importantOrUrgent = 0;
    let completed = 0;
    for (const item of items) {
      if (item.priority === 'important' || item.priority === 'urgent') {
        importantOrUrgent += 1;
      }
      if (item.status === 'completed') {
        completed += 1;
      }
    }
    return {
      total: items.length,
      importantOrUrgent,
      completed,
    };
  }, [items]);

  const handleCopyUid = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Mobile Nav Switcher */}
      <div className="md:hidden p-4 border-b border-slate-200 space-y-1">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500">Chế độ xem</span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Đóng thanh bên"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {[
          {
            id: 'week' as const,
            label: 'Lịch toàn tuần',
            show: true,
            icon: <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />,
          },
          {
            id: 'today' as const,
            label: 'Hôm nay',
            show: true,
            icon: <CalendarCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />,
          },
          {
            id: 'starred' as const,
            label: starredCount > 0 ? `Đã đánh dấu (${starredCount})` : 'Đã đánh dấu',
            show: true,
            icon: <Star className="w-4 h-4 shrink-0" aria-hidden="true" />,
          },
          {
            id: 'roles' as const,
            label: 'Phân quyền',
            show: isAdmin,
            icon: <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />,
          },
        ]
          .filter((i) => i.show)
          .map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                onSelectTab(tab.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2 text-left px-3 py-2 text-sm rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#EFF4FF] text-[#154396] font-semibold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Jump to date */}
        <section className="space-y-2">
          <label
            htmlFor="sidebar-date-jump"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#0F2E6D]"
          >
            <Calendar className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
            <span>Chọn nhanh theo ngày</span>
          </label>
          <input
            id="sidebar-date-jump"
            type="date"
            value={selectedWeekStart}
            onChange={(e) => {
              if (e.target.value) {
                onChangeWeek(getMondayIso(e.target.value));
              }
            }}
            className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-[#C6D5EC] rounded-lg text-slate-800 focus:outline-none focus:border-[#154396] focus:bg-white transition-colors"
          />
        </section>

        {/* Department filter */}
        <section className="space-y-1.5">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold text-[#0F2E6D] px-1">
            <Layers className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
            <span>Bộ phận · Tổ chuyên môn</span>
          </h2>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => onChangeDepartment('all')}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                selectedDepartment === 'all'
                  ? 'bg-[#EFF4FF] text-[#154396] font-semibold'
                  : 'text-slate-700 hover:bg-[#F4F7FB]'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Tất cả bộ phận</span>
              </span>
              <span className="font-mono tabular-nums text-xs text-slate-500 ml-2">
                {deptCounts.all}
              </span>
            </button>
            {(Object.keys(DEPARTMENT_LABELS) as DepartmentType[]).map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => onChangeDepartment(dept)}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                  selectedDepartment === dept
                    ? 'bg-[#EFF4FF] text-[#154396] font-semibold'
                    : 'text-slate-700 hover:bg-[#F4F7FB]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {DEPARTMENT_ICONS[dept]}
                  <span className="truncate">{DEPARTMENT_LABELS[dept]}</span>
                </span>
                <span className="font-mono tabular-nums text-xs text-slate-500 ml-2">
                  {deptCounts[dept] || 0}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Session filter */}
        <section className="space-y-2">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold text-[#0F2E6D] px-1">
            <Clock3 className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
            <span>Buổi làm việc</span>
          </h2>
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#EFF4FF] rounded-lg">
            {(['all', 'morning', 'afternoon', 'evening'] as const).map((sess) => {
              const active = selectedSession === sess;
              return (
                <button
                  key={sess}
                  type="button"
                  onClick={() => onChangeSession(sess)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#154396] text-white font-semibold'
                      : 'text-slate-700 hover:text-[#0F2E6D]'
                  }`}
                >
                  {sess === 'all' ? 'Tất cả' : SESSION_LABELS[sess]}
                </button>
              );
            })}
          </div>
        </section>

        {/* Weekly numeric summary */}
        <section className="pt-4 border-t border-[#DCE4F0] space-y-2.5">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold text-[#0F2E6D] px-1">
            <BarChart3 className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
            <span>Tổng hợp tuần đang xem</span>
          </h2>
          <dl className="space-y-2 px-1 text-sm">
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-1.5 text-slate-600">
                <ListTodo className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
                <span>Tổng công việc</span>
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {summaryStats.total}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-1.5 text-slate-600">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                <span>Quan trọng / Khẩn</span>
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-amber-700">
                {summaryStats.importantOrUrgent}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-1.5 text-slate-600">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>Đã hoàn thành</span>
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700">
                {summaryStats.completed}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Staff Account Footer */}
      <div className="p-4 border-t border-[#DCE4F0] bg-[#F8FAFE] space-y-3">
        {user ? (
          <>
            <div className="flex items-start gap-2.5">
              <UserCircle2 className="w-8 h-8 text-[#154396] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {user.displayName || 'Cán bộ giáo viên'}
                </p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
                <p className="text-xs font-semibold text-[#154396] pt-0.5">{roleTitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyUid}
                title="Sao chép mã UID để Ban Giám hiệu cấp quyền soạn lịch"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-[#DCE4F0] rounded-lg hover:bg-[#EFF4FF] hover:text-[#154396] transition-colors whitespace-nowrap"
              >
                {copiedUid ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Đã chép UID</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Chép UID</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-[#DCE4F0] rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Thoát</span>
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-slate-600 leading-relaxed">
              Cán bộ văn phòng hoặc BGH đăng nhập Google để thêm, chỉnh sửa và công bố lịch tuần.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#154396] bg-white border border-[#C6D5EC] rounded-lg hover:bg-[#EFF4FF] transition-colors whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Đăng nhập Google</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden lg:block w-[236px] xl:w-[260px] shrink-0 border-r border-[#DCE4F0] bg-white min-h-[calc(100vh-4rem)]">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full bg-white border-r border-[#DCE4F0] z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
