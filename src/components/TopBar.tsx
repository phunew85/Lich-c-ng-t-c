import React from 'react';
import {
  CalendarCheck2,
  CalendarDays,
  CalendarPlus,
  LogIn,
  Menu,
  Printer,
  ShieldCheck,
  Star,
} from 'lucide-react';

export type WorkspaceTab = 'week' | 'today' | 'starred' | 'roles';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  canEdit: boolean;
  isAdmin: boolean;
  isSignedIn: boolean;
  starredCount: number;
  onOpenCreateModal: () => void;
  onSignIn: () => void;
  onToggleMobileSidebar: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  canEdit,
  isAdmin,
  isSignedIn,
  starredCount,
  onOpenCreateModal,
  onSignIn,
  onToggleMobileSidebar,
}) => {
  const navItems: {
    id: WorkspaceTab;
    label: string;
    show: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'week',
      label: 'Lịch toàn tuần',
      show: true,
      icon: <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'today',
      label: 'Hôm nay',
      show: true,
      icon: <CalendarCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'starred',
      label: starredCount > 0 ? `Đã đánh dấu (${starredCount})` : 'Đã đánh dấu',
      show: true,
      icon: <Star className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'roles',
      label: 'Phân quyền',
      show: isAdmin,
      icon: <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
  ];

  return (
    <header className="no-print sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#BFD1EE] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-8">
      {/* Zone 1: Single-line Brand Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Mở bộ lọc và tài khoản"
          className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center -ml-1 text-[#0F2E6D] hover:bg-[#EFF4FF] rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#154396] shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('week')}
          className="font-display text-sm sm:text-[17px] font-bold tracking-tight text-[#0F2E6D] whitespace-nowrap truncate text-left focus-visible:outline-2 focus-visible:outline-[#154396] rounded"
        >
          <span className="sm:hidden">TH &amp; THCS Nguyễn Khuyến</span>
          <span className="hidden sm:inline">Trường TH &amp; THCS Nguyễn Khuyến</span>
        </button>
      </div>

      {/* Zone 2: Clean Single-Line Nav Links */}
      <nav
        aria-label="Điều hướng chính"
        className="hidden md:flex items-center gap-5 lg:gap-7 h-full shrink-0"
      >
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative h-full inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#154396] ${
                  isActive
                    ? 'text-[#154396] font-semibold'
                    : 'text-slate-600 hover:text-[#154396]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#154396] rounded-t" />
                )}
              </button>
            );
          })}
      </nav>

      {/* Zone 3: Single Primary Action */}
      <div className="flex items-center shrink-0">
        {canEdit ? (
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 min-h-[40px] text-xs sm:text-sm font-medium text-white bg-[#154396] hover:bg-[#103476] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154396]"
          >
            <CalendarPlus className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">Thêm</span>
            <span className="hidden sm:inline">Thêm công việc</span>
          </button>
        ) : !isSignedIn ? (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 min-h-[40px] text-xs sm:text-sm font-medium text-white bg-[#154396] hover:bg-[#103476] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154396]"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>Đăng nhập</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3 py-2 sm:px-4 min-h-[40px] text-xs sm:text-sm font-medium text-white bg-[#154396] hover:bg-[#103476] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#154396]"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>In lịch tuần</span>
          </button>
        )}
      </div>
    </header>
  );
};
