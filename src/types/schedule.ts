export type SessionType = 'morning' | 'afternoon' | 'evening';

export type DepartmentType =
  | 'bgh'
  | 'chuyen_mon'
  | 'dang_uy'
  | 'doan_the'
  | 'doi_tntp'
  | 'hanh_chinh'
  | 'toan_truong';

export type PriorityType = 'normal' | 'important' | 'urgent';

export type VisibilityType = 'school' | 'draft';

export type ScheduleStatus = 'scheduled' | 'completed' | 'cancelled';

export interface ScheduleItem {
  id: string;
  title: string;
  weekStart: string;
  date: string;
  session: SessionType;
  startTime: string;
  endTime: string;
  location: string;
  host: string;
  participants: string;
  department: DepartmentType;
  priority: PriorityType;
  notes?: string;
  visibility: VisibilityType;
  status: ScheduleStatus;
  createdBy: string;
  createdByName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ScheduleItemInput {
  title: string;
  weekStart: string;
  date: string;
  session: SessionType;
  startTime: string;
  endTime: string;
  location: string;
  host: string;
  participants: string;
  department: DepartmentType;
  priority: PriorityType;
  notes?: string;
  visibility: VisibilityType;
  status: ScheduleStatus;
}

export interface WeekAnnouncement {
  id: string;
  weekStart: string;
  weekNumber: number;
  schoolYear: string;
  focusTheme: string;
  dutyOfficer: string;
  visibility: 'school';
  updatedBy: string;
  updatedAt?: unknown;
}

export interface RoleRecord {
  uid: string;
  email: string;
  displayName: string;
  roleLabel: string;
  addedBy: string;
  createdAt?: unknown;
}

export interface StaffSubscription {
  userId: string;
  preferredDepartment: DepartmentType | 'all';
  starredItemIds: string[];
  updatedAt?: unknown;
}

export const FIELD_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  DATE_PATTERN: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  TIME_PATTERN: /^[0-9]{2}:[0-9]{2}$/,
  TITLE_MAX: 200,
  LOCATION_MAX: 150,
  HOST_MAX: 120,
  PARTICIPANTS_MAX: 200,
  NOTES_MAX: 500,
  CREATOR_NAME_MAX: 100,
  SCHOOL_YEAR_MAX: 30,
  FOCUS_THEME_MAX: 300,
  DUTY_OFFICER_MAX: 150,
  STARRED_MAX: 50,
  EMAIL_MAX: 150,
  ROLE_LABEL_MAX: 80,
} as const;

export const SESSION_LABELS: Record<SessionType, string> = {
  morning: 'Sáng',
  afternoon: 'Chiều',
  evening: 'Tối',
};

export const DEPARTMENT_LABELS: Record<DepartmentType, string> = {
  toan_truong: 'Toàn trường',
  dang_uy: 'Đảng ủy trường',
  bgh: 'Ban Giám hiệu',
  chuyen_mon: 'Tổ Chuyên môn',
  doan_the: 'Công đoàn · Đoàn thể',
  doi_tntp: 'Đội TNTP',
  hanh_chinh: 'Hành chính · Văn phòng',
};

export const PRIORITY_LABELS: Record<PriorityType, string> = {
  normal: 'Bình thường',
  important: 'Quan trọng',
  urgent: 'Khẩn / Điều chỉnh',
};

export const STATUS_LABELS: Record<ScheduleStatus, string> = {
  scheduled: 'Theo kế hoạch',
  completed: 'Đã hoàn thành',
  cancelled: 'Hoãn / Hủy',
};

export const BOOTSTRAPPED_ADMIN_EMAIL = 'phunew@gmail.com';
