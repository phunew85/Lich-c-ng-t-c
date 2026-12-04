import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  DepartmentType,
  FIELD_LIMITS,
  RoleRecord,
  ScheduleItemInput,
  ScheduleStatus,
  WeekAnnouncement,
} from '../types/schedule';
import { addDaysIso, getAcademicYear, getIsoWeekNumber, getMondayIso } from '../utils/dateUtils';

function sanitizeText(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function validateScheduleInput(input: ScheduleItemInput): string | null {
  if (!input.title.trim()) return 'Vui lòng nhập nội dung công việc.';
  if (!FIELD_LIMITS.DATE_PATTERN.test(input.date)) return 'Ngày thực hiện không hợp lệ.';
  if (!FIELD_LIMITS.TIME_PATTERN.test(input.startTime) || !FIELD_LIMITS.TIME_PATTERN.test(input.endTime)) {
    return 'Giờ bắt đầu/kết thúc phải đúng định dạng HH:mm.';
  }
  if (input.startTime > input.endTime) {
    return 'Giờ kết thúc phải sau hoặc bằng giờ bắt đầu.';
  }
  if (!input.location.trim()) return 'Vui lòng nhập địa điểm.';
  if (!input.host.trim()) return 'Vui lòng nhập người chủ trì / phụ trách.';
  if (!input.participants.trim()) return 'Vui lòng nhập thành phần tham dự.';
  return null;
}

export async function createScheduleItem(input: ScheduleItemInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Bạn cần đăng nhập để thêm lịch công tác.');

  const weekStart = getMondayIso(input.date);
  const payload: Record<string, unknown> = {
    title: sanitizeText(input.title, FIELD_LIMITS.TITLE_MAX),
    weekStart,
    date: input.date,
    session: input.session,
    startTime: input.startTime,
    endTime: input.endTime,
    location: sanitizeText(input.location, FIELD_LIMITS.LOCATION_MAX),
    host: sanitizeText(input.host, FIELD_LIMITS.HOST_MAX),
    participants: sanitizeText(input.participants, FIELD_LIMITS.PARTICIPANTS_MAX),
    department: input.department,
    priority: input.priority,
    visibility: input.visibility,
    status: input.status,
    createdBy: user.uid,
    createdByName: sanitizeText(user.displayName || user.email || 'Cán bộ', FIELD_LIMITS.CREATOR_NAME_MAX),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.notes && input.notes.trim().length > 0) {
    payload.notes = sanitizeText(input.notes, FIELD_LIMITS.NOTES_MAX);
  }

  try {
    const ref = await addDoc(collection(db, 'scheduleItems'), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'scheduleItems');
  }
}

export async function updateScheduleItem(itemId: string, input: ScheduleItemInput): Promise<void> {
  const weekStart = getMondayIso(input.date);
  const payload: Record<string, unknown> = {
    title: sanitizeText(input.title, FIELD_LIMITS.TITLE_MAX),
    weekStart,
    date: input.date,
    session: input.session,
    startTime: input.startTime,
    endTime: input.endTime,
    location: sanitizeText(input.location, FIELD_LIMITS.LOCATION_MAX),
    host: sanitizeText(input.host, FIELD_LIMITS.HOST_MAX),
    participants: sanitizeText(input.participants, FIELD_LIMITS.PARTICIPANTS_MAX),
    department: input.department,
    priority: input.priority,
    notes: sanitizeText(input.notes || '', FIELD_LIMITS.NOTES_MAX),
    visibility: input.visibility,
    status: input.status,
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'scheduleItems', itemId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `scheduleItems/${itemId}`);
  }
}

export async function updateScheduleStatus(itemId: string, status: ScheduleStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'scheduleItems', itemId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `scheduleItems/${itemId}`);
  }
}

export async function deleteScheduleItem(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'scheduleItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `scheduleItems/${itemId}`);
  }
}

export async function saveWeekAnnouncement(
  weekStart: string,
  data: {
    weekNumber: number;
    schoolYear: string;
    focusTheme: string;
    dutyOfficer: string;
  },
  isExisting: boolean
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Bạn cần đăng nhập để cập nhật thông báo tuần.');

  const clampedWeekNum = Math.min(53, Math.max(1, Math.round(data.weekNumber)));
  const docRef = doc(db, 'weekAnnouncements', weekStart);

  try {
    if (isExisting) {
      await updateDoc(docRef, {
        weekNumber: clampedWeekNum,
        schoolYear: sanitizeText(data.schoolYear || getAcademicYear(weekStart), FIELD_LIMITS.SCHOOL_YEAR_MAX),
        focusTheme: sanitizeText(data.focusTheme, FIELD_LIMITS.FOCUS_THEME_MAX),
        dutyOfficer: sanitizeText(data.dutyOfficer, FIELD_LIMITS.DUTY_OFFICER_MAX),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        weekStart,
        weekNumber: clampedWeekNum,
        schoolYear: sanitizeText(data.schoolYear || getAcademicYear(weekStart), FIELD_LIMITS.SCHOOL_YEAR_MAX),
        focusTheme: sanitizeText(data.focusTheme, FIELD_LIMITS.FOCUS_THEME_MAX),
        dutyOfficer: sanitizeText(data.dutyOfficer, FIELD_LIMITS.DUTY_OFFICER_MAX),
        visibility: 'school',
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `weekAnnouncements/${weekStart}`);
  }
}

export async function saveStaffSubscription(
  userId: string,
  preferredDepartment: DepartmentType | 'all',
  starredItemIds: string[],
  isExisting: boolean
): Promise<void> {
  const boundedStars = starredItemIds
    .filter((id) => typeof id === 'string' && FIELD_LIMITS.ID_PATTERN.test(id))
    .slice(0, FIELD_LIMITS.STARRED_MAX);

  const docRef = doc(db, 'staffSubscriptions', userId);
  try {
    if (isExisting) {
      await updateDoc(docRef, {
        preferredDepartment,
        starredItemIds: boundedStars,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        userId,
        preferredDepartment,
        starredItemIds: boundedStars,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `staffSubscriptions/${userId}`);
  }
}

export async function grantRole(
  collectionName: 'editors' | 'admins',
  record: Omit<RoleRecord, 'addedBy' | 'createdAt'>
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Bạn cần đăng nhập quản trị viên.');
  const cleanUid = sanitizeText(record.uid, FIELD_LIMITS.ID_MAX);
  if (!FIELD_LIMITS.ID_PATTERN.test(cleanUid)) {
    throw new Error('UID người dùng chỉ được chứa chữ cái, số, gạch dưới hoặc gạch ngang.');
  }

  try {
    await setDoc(doc(db, collectionName, cleanUid), {
      uid: cleanUid,
      email: sanitizeText(record.email, FIELD_LIMITS.EMAIL_MAX),
      displayName: sanitizeText(record.displayName, FIELD_LIMITS.CREATOR_NAME_MAX),
      roleLabel: sanitizeText(record.roleLabel, FIELD_LIMITS.ROLE_LABEL_MAX),
      addedBy: user.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${collectionName}/${cleanUid}`);
  }
}

export async function revokeRole(collectionName: 'editors' | 'admins', uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${uid}`);
  }
}

export async function seedSampleWeekSchedule(
  weekStart: string,
  hasAnnouncement: boolean
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Vui lòng đăng nhập để khởi tạo lịch mẫu.');

  const batch = writeBatch(db);
  const creatorName = sanitizeText(user.displayName || user.email || 'Ban Giám hiệu', FIELD_LIMITS.CREATOR_NAME_MAX);

  const sampleItems: Omit<ScheduleItemInput, 'weekStart'>[] = [
    {
      date: weekStart,
      session: 'morning',
      startTime: '07:15',
      endTime: '08:00',
      title: 'Chào cờ đầu tuần và sơ kết thi đua tuần học',
      location: 'Sân cờ nhà trường',
      host: 'Thầy Hiệu trưởng & Tổng phụ trách',
      participants: 'Toàn thể CBGV, nhân viên và học sinh',
      department: 'toan_truong',
      priority: 'important',
      notes: 'Giáo viên chủ nhiệm ổn định hàng ngũ trước 07:10.',
      visibility: 'school',
      status: 'scheduled',
    },
    {
      date: weekStart,
      session: 'morning',
      startTime: '08:30',
      endTime: '10:30',
      title: 'Họp giao ban Ban Giám hiệu & Tổ trưởng chuyên môn',
      location: 'Phòng họp Giao ban (Tầng 2)',
      host: 'Thầy Hiệu trưởng',
      participants: 'BGH, Tổ trưởng chuyên môn, Văn thư, Kế toán',
      department: 'bgh',
      priority: 'important',
      notes: 'Các tổ trưởng mang theo kế hoạch kiểm tra hồ sơ giáo án.',
      visibility: 'school',
      status: 'scheduled',
    },
    {
      date: addDaysIso(weekStart, 1),
      session: 'afternoon',
      startTime: '14:00',
      endTime: '16:30',
      title: 'Sinh hoạt chuyên môn theo nghiên cứu bài học — Tổ Tự nhiên',
      location: 'Phòng Hội đồng chuyên môn A2',
      host: 'Cô Nguyễn Minh Hằng — Tổ trưởng',
      participants: 'Giáo viên Tổ Toán - Lý - Hóa - Tin',
      department: 'chuyen_mon',
      priority: 'normal',
      notes: 'Dự giờ tiết minh họa Toán lớp 10A1 tại phòng B104.',
      visibility: 'school',
      status: 'scheduled',
    },
    {
      date: addDaysIso(weekStart, 2),
      session: 'morning',
      startTime: '08:00',
      endTime: '11:00',
      title: 'Kiểm tra hồ sơ sổ sách, giáo án điện tử học kỳ I',
      location: 'Phòng Phó Hiệu trưởng',
      host: 'Cô Trần Thị Lan — Phó HT Chuyên môn',
      participants: 'Ban kiểm tra nội bộ & Tổ trưởng các tổ',
      department: 'chuyen_mon',
      priority: 'urgent',
      notes: 'Các tổ hoàn thành nộp minh chứng trước 17:00 thứ Ba.',
      visibility: 'school',
      status: 'scheduled',
    },
    {
      date: addDaysIso(weekStart, 3),
      session: 'afternoon',
      startTime: '14:30',
      endTime: '16:30',
      title: 'Tập huấn ứng dụng công nghệ số và quản lý điểm trực tuyến',
      location: 'Phòng Tin học 01',
      host: 'Thầy Lê Văn Hùng — Tổ Tin học',
      participants: 'Toàn thể giáo viên bộ môn và giáo vụ',
      department: 'hanh_chinh',
      priority: 'important',
      notes: 'Giáo viên mang theo laptop cá nhân để thực hành.',
      visibility: 'school',
      status: 'scheduled',
    },
    {
      date: addDaysIso(weekStart, 4),
      session: 'afternoon',
      startTime: '15:30',
      endTime: '17:00',
      title: 'Họp Ban chấp hành Công đoàn & Đoàn Thanh niên chuẩn bị hội diễn',
      location: 'Phòng Đoàn thể',
      host: 'Cô Phạm Thu Trang — Chủ tịch Công đoàn',
      participants: 'BCH Công đoàn, Bí thư Đoàn trường, GVCN khối',
      department: 'doan_the',
      priority: 'normal',
      notes: 'Thống nhất lịch duyệt tiết mục văn nghệ các khối.',
      visibility: 'school',
      status: 'scheduled',
    },
    {
      date: addDaysIso(weekStart, 5),
      session: 'morning',
      startTime: '08:00',
      endTime: '10:30',
      title: 'Bồi dưỡng đội tuyển học sinh giỏi cấp Tỉnh (Buổi tăng cường)',
      location: 'Dãy phòng học C101 - C105',
      host: 'Giáo viên phụ trách đội tuyển',
      participants: 'GV bồi dưỡng & học sinh đội tuyển các môn',
      department: 'chuyen_mon',
      priority: 'normal',
      notes: 'Điểm danh đầy đủ và báo cáo sĩ số về Văn phòng.',
      visibility: 'school',
      status: 'scheduled',
    },
  ];

  for (const item of sampleItems) {
    const newRef = doc(collection(db, 'scheduleItems'));
    batch.set(newRef, {
      ...item,
      weekStart,
      createdBy: user.uid,
      createdByName: creatorName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const annRef = doc(db, 'weekAnnouncements', weekStart);
  if (!hasAnnouncement) {
    batch.set(annRef, {
      weekStart,
      weekNumber: getIsoWeekNumber(weekStart),
      schoolYear: getAcademicYear(weekStart),
      focusTheme: 'Kiểm tra chuyên đề hồ sơ chuyên môn, tăng cường nền nếp dạy học và tập huấn chuyển đổi số.',
      dutyOfficer: 'Cô Trần Thị Lan — Phó Hiệu trưởng (Trực BGH)',
      visibility: 'school',
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    } satisfies Omit<WeekAnnouncement, 'id' | 'updatedAt'> & { updatedAt: unknown });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'scheduleItems');
  }
}
