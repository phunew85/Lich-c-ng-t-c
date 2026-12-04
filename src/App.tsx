import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { AlertCircle, PenTool } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { RoleManagementView } from './components/RoleManagementView';
import { ScheduleDetailModal } from './components/ScheduleDetailModal';
import { ScheduleItemModal } from './components/ScheduleItemModal';
import { Sidebar } from './components/Sidebar';
import { TopBar, WorkspaceTab } from './components/TopBar';
import { WeekAnnouncementModal } from './components/WeekAnnouncementModal';
import { WeeklyScheduleBoard } from './components/WeeklyScheduleBoard';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './firebase';
import {
  createScheduleItem,
  deleteScheduleItem,
  saveStaffSubscription,
  saveWeekAnnouncement,
  seedSampleWeekSchedule,
  updateScheduleItem,
  updateScheduleStatus,
} from './services/scheduleService';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  DepartmentType,
  RoleRecord,
  ScheduleItem,
  ScheduleItemInput,
  ScheduleStatus,
  SessionType,
  WeekAnnouncement,
} from './types/schedule';
import { getMondayIso, getTodayIso } from './utils/dateUtils';

const LOCAL_STAR_KEY = 'lich_tuan_starred_ids';

function WeeklyScheduleApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [isEditorDoc, setIsEditorDoc] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [selectedWeekStart, setSelectedWeekStart] = useState<string>(() =>
    getMondayIso(getTodayIso())
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('week');
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentType | 'all'>('all');
  const [selectedSession, setSelectedSession] = useState<SessionType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [publicItems, setPublicItems] = useState<ScheduleItem[]>([]);
  const [privateItems, setPrivateItems] = useState<ScheduleItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [announcement, setAnnouncement] = useState<WeekAnnouncement | null>(null);

  const [starredIds, setStarredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STAR_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [hasSubscriptionDoc, setHasSubscriptionDoc] = useState(false);

  const [editorsList, setEditorsList] = useState<RoleRecord[]>([]);
  const [adminsList, setAdminsList] = useState<RoleRecord[]>([]);

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  const [detailItem, setDetailItem] = useState<ScheduleItem | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string>(() => getTodayIso());
  const [modalDefaultSession, setModalDefaultSession] = useState<SessionType>('morning');
  const [annModalOpen, setAnnModalOpen] = useState(false);

  const isBootstrappedAdmin =
    Boolean(user?.emailVerified) && user?.email === BOOTSTRAPPED_ADMIN_EMAIL;
  const isAdmin = isBootstrappedAdmin || isAdminDoc;
  const canEdit = isAdmin || isEditorDoc;

  // 1. Validate Firestore connectivity & Auth listener
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setIsAdminDoc(false);
        setIsEditorDoc(false);
        setPrivateItems([]);
        setEditorsList([]);
        setAdminsList([]);
        setHasSubscriptionDoc(false);
      }
    });
    return () => unsub();
  }, []);

  // 2. Role & Personal Subscription listeners (only when authenticated)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const adminRef = doc(db, 'admins', user.uid);
    const unsubAdmin = onSnapshot(
      adminRef,
      (snap) => setIsAdminDoc(snap.exists()),
      (err) => handleFirestoreError(err, OperationType.GET, `admins/${user.uid}`)
    );

    const editorRef = doc(db, 'editors', user.uid);
    const unsubEditor = onSnapshot(
      editorRef,
      (snap) => setIsEditorDoc(snap.exists()),
      (err) => handleFirestoreError(err, OperationType.GET, `editors/${user.uid}`)
    );

    const subRef = doc(db, 'staffSubscriptions', user.uid);
    const unsubPref = onSnapshot(
      subRef,
      (snap) => {
        setHasSubscriptionDoc(snap.exists());
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.starredItemIds)) {
            setStarredIds(data.starredItemIds);
          }
          if (data.preferredDepartment) {
            setSelectedDepartment(data.preferredDepartment as DepartmentType | 'all');
          }
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `staffSubscriptions/${user.uid}`)
    );

    return () => {
      unsubAdmin();
      unsubEditor();
      unsubPref();
    };
  }, [authReady, user]);

  // 3. Admin-only Role Directory listeners
  useEffect(() => {
    if (!authReady || !isBootstrappedAdmin || activeTab !== 'roles') return;

    const unsubEditors = onSnapshot(
      collection(db, 'editors'),
      (snap) => {
        setEditorsList(snap.docs.map((d) => d.data() as RoleRecord));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'editors')
    );

    const unsubAdmins = onSnapshot(
      collection(db, 'admins'),
      (snap) => {
        setAdminsList(snap.docs.map((d) => d.data() as RoleRecord));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
    );

    return () => {
      unsubEditors();
      unsubAdmins();
    };
  }, [authReady, isBootstrappedAdmin, activeTab]);

  // 4. Published Schedule Items listener for selected week
  useEffect(() => {
    setLoadingItems(true);
    const q = query(
      collection(db, 'scheduleItems'),
      where('weekStart', '==', selectedWeekStart),
      where('visibility', '==', 'school')
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setPublicItems(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ScheduleItem, 'id'>),
          }))
        );
        setLoadingItems(false);
      },
      (err) => {
        setLoadingItems(false);
        handleFirestoreError(err, OperationType.LIST, 'scheduleItems');
      }
    );

    return () => unsub();
  }, [selectedWeekStart]);

  // 5. Draft / Admin Schedule Items listener (authenticated editors & root admin only)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || !canEdit) {
      setPrivateItems([]);
      return;
    }

    const q = isBootstrappedAdmin
      ? query(collection(db, 'scheduleItems'), where('weekStart', '==', selectedWeekStart))
      : query(
          collection(db, 'scheduleItems'),
          where('weekStart', '==', selectedWeekStart),
          where('createdBy', '==', user.uid)
        );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setPrivateItems(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ScheduleItem, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'scheduleItems')
    );

    return () => unsub();
  }, [authReady, user, canEdit, isBootstrappedAdmin, selectedWeekStart]);

  // 6. Week Announcement listener (query prevents permission error when doc does not exist yet)
  useEffect(() => {
    const q = query(
      collection(db, 'weekAnnouncements'),
      where('weekStart', '==', selectedWeekStart),
      where('visibility', '==', 'school')
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          setAnnouncement(null);
        } else {
          const d = snap.docs[0];
          setAnnouncement({
            id: d.id,
            ...(d.data() as Omit<WeekAnnouncement, 'id'>),
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'weekAnnouncements')
    );

    return () => unsub();
  }, [selectedWeekStart]);

  // Merge public and private/draft items uniquely
  const mergedWeekItems = useMemo(() => {
    const map = new Map<string, ScheduleItem>();
    for (const item of publicItems) {
      map.set(item.id, item);
    }
    for (const item of privateItems) {
      map.set(item.id, item);
    }
    return Array.from(map.values());
  }, [publicItems, privateItems]);

  // Apply client-side filters
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedWeekItems.filter((item) => {
      if (activeTab === 'starred' && !starredIds.includes(item.id)) return false;
      if (selectedDepartment !== 'all' && item.department !== selectedDepartment) return false;
      if (selectedSession !== 'all' && item.session !== selectedSession) return false;
      if (q) {
        const haystack =
          `${item.title} ${item.location} ${item.host} ${item.participants} ${item.notes || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    mergedWeekItems,
    activeTab,
    starredIds,
    selectedDepartment,
    selectedSession,
    searchQuery,
  ]);

  const handleSignIn = async () => {
    setAuthNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthNotice(
          'Trình duyệt đang chặn cửa sổ đăng nhập Google. Vui lòng bật cho phép cửa sổ bật lên (pop-up) rồi thử lại.'
        );
        return;
      }
      setAuthNotice(
        err instanceof Error
          ? `Đăng nhập không thành công: ${err.message}`
          : 'Không thể đăng nhập bằng Google.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    if (activeTab === 'roles') setActiveTab('week');
  };

  const handleDepartmentChange = async (dept: DepartmentType | 'all') => {
    setSelectedDepartment(dept);
    if (user && user.emailVerified) {
      try {
        await saveStaffSubscription(user.uid, dept, starredIds, hasSubscriptionDoc);
      } catch {
        // Non-blocking preference save
      }
    }
  };

  const handleToggleStar = async (itemId: string) => {
    const exists = starredIds.includes(itemId);
    const next = exists
      ? starredIds.filter((id) => id !== itemId)
      : [...starredIds, itemId].slice(-50);

    setStarredIds(next);
    try {
      localStorage.setItem(LOCAL_STAR_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }

    if (user && user.emailVerified) {
      try {
        await saveStaffSubscription(user.uid, selectedDepartment, next, hasSubscriptionDoc);
      } catch {
        // Non-blocking preference save
      }
    }
  };

  const handleOpenCreateModal = (defaultDate?: string, defaultSession: SessionType = 'morning') => {
    setEditingItem(null);
    setModalDefaultDate(defaultDate || selectedWeekStart);
    setModalDefaultSession(defaultSession);
    setItemModalOpen(true);
  };

  const handleSaveItem = async (input: ScheduleItemInput, existingId?: string) => {
    if (existingId) {
      await updateScheduleItem(existingId, input);
    } else {
      await createScheduleItem(input);
    }
    if (input.weekStart !== selectedWeekStart) {
      setSelectedWeekStart(input.weekStart);
    }
  };

  const handleSelectTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    if (tab === 'today') {
      setSelectedWeekStart(getMondayIso(getTodayIso()));
    }
  };

  const roleTitle = isBootstrappedAdmin
    ? 'Quản trị viên gốc'
    : isAdminDoc
    ? 'Quản trị viên'
    : isEditorDoc
    ? 'Cán bộ biên tập lịch'
    : 'Cán bộ / Giáo viên';

  const hasActiveFilters =
    selectedDepartment !== 'all' || selectedSession !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-900 flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        canEdit={canEdit}
        isAdmin={isAdmin}
        isSignedIn={Boolean(user)}
        starredCount={starredIds.length}
        onOpenCreateModal={() => handleOpenCreateModal(selectedWeekStart)}
        onSignIn={handleSignIn}
        onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
      />

      <div className="flex-1 flex">
        <Sidebar
          selectedWeekStart={selectedWeekStart}
          onChangeWeek={(wk) => {
            setSelectedWeekStart(wk);
            if (activeTab === 'roles') setActiveTab('week');
          }}
          selectedDepartment={selectedDepartment}
          onChangeDepartment={handleDepartmentChange}
          selectedSession={selectedSession}
          onChangeSession={setSelectedSession}
          items={mergedWeekItems}
          user={user}
          roleTitle={roleTitle}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          isAdmin={isAdmin}
          starredCount={starredIds.length}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full">
            {authNotice && (
              <div className="mb-4 p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 min-w-0">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{authNotice}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAuthNotice(null)}
                  className="text-xs font-semibold underline shrink-0"
                >
                  Đóng
                </button>
              </div>
            )}

            {activeTab === 'roles' && isAdmin ? (
              <RoleManagementView
                editors={editorsList}
                admins={adminsList}
                canDeleteAdmin={isBootstrappedAdmin}
              />
            ) : (
              <WeeklyScheduleBoard
                activeTab={activeTab}
                selectedWeekStart={selectedWeekStart}
                onChangeWeek={setSelectedWeekStart}
                selectedDepartment={selectedDepartment}
                onChangeDepartment={handleDepartmentChange}
                selectedSession={selectedSession}
                onChangeSession={setSelectedSession}
                items={filteredItems}
                allWeekItems={mergedWeekItems}
                announcement={announcement}
                loading={loadingItems}
                canEdit={canEdit}
                isAdmin={isAdmin}
                starredIds={starredIds}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onToggleStar={handleToggleStar}
                onInspectItem={(item) => setDetailItem(item)}
                onEditItem={(item) => {
                  setEditingItem(item);
                  setModalDefaultDate(item.date);
                  setModalDefaultSession(item.session);
                  setItemModalOpen(true);
                }}
                onCreateItem={(d, sess) => handleOpenCreateModal(d, sess)}
                onDeleteItem={deleteScheduleItem}
                onQuickStatus={(id, st: ScheduleStatus) => updateScheduleStatus(id, st)}
                onEditAnnouncement={() => setAnnModalOpen(true)}
                onSeedSample={() => seedSampleWeekSchedule(selectedWeekStart, Boolean(announcement))}
                onResetFilters={() => {
                  setSelectedDepartment('all');
                  setSelectedSession('all');
                  setSearchQuery('');
                }}
                onJumpToToday={() => handleSelectTab('today')}
                hasActiveFilters={hasActiveFilters}
              />
            )}
          </main>

          <footer className="no-print border-t border-[#1D4ED8]/30 bg-gradient-to-r from-[#0A204E] via-[#133B86] to-[#1A4FB3] text-blue-100">
            <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-center text-xs text-blue-100">
              <p className="inline-flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-sky-200 shrink-0" aria-hidden="true" />
                <span className="text-blue-100">Tác giả:</span>
                <span className="font-semibold text-white">Phan Văn Phú</span>
                <span aria-hidden="true" className="text-blue-200/50">
                  ·
                </span>
                <span className="tabular-nums text-blue-100/90">© {new Date().getFullYear()}</span>
              </p>
            </div>
          </footer>
        </div>
      </div>

      <ScheduleDetailModal
        item={detailItem}
        isStarred={detailItem ? starredIds.includes(detailItem.id) : false}
        canEdit={canEdit}
        isAdmin={isAdmin}
        onClose={() => setDetailItem(null)}
        onToggleStar={handleToggleStar}
        onEdit={(item) => {
          setEditingItem(item);
          setModalDefaultDate(item.date);
          setModalDefaultSession(item.session);
          setItemModalOpen(true);
        }}
        onQuickStatus={(id, st: ScheduleStatus) => updateScheduleStatus(id, st)}
      />

      <ScheduleItemModal
        open={itemModalOpen}
        initialItem={editingItem}
        defaultDate={modalDefaultDate}
        defaultSession={modalDefaultSession}
        onClose={() => setItemModalOpen(false)}
        onSave={handleSaveItem}
      />

      <WeekAnnouncementModal
        open={annModalOpen}
        weekStart={selectedWeekStart}
        announcement={announcement}
        onClose={() => setAnnModalOpen(false)}
        onSave={(data) => saveWeekAnnouncement(selectedWeekStart, data, Boolean(announcement))}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WeeklyScheduleApp />
    </ErrorBoundary>
  );
}
