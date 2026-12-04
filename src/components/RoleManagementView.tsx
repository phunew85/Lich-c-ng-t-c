import React, { useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  KeyRound,
  Mail,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIELD_LIMITS,
  RoleRecord,
} from '../types/schedule';
import { grantRole, revokeRole } from '../services/scheduleService';

interface RoleManagementViewProps {
  editors: RoleRecord[];
  admins: RoleRecord[];
  canDeleteAdmin: boolean;
}

export const RoleManagementView: React.FC<RoleManagementViewProps> = ({
  editors,
  admins,
  canDeleteAdmin,
}) => {
  const [targetGroup, setTargetGroup] = useState<'editors' | 'admins'>('editors');
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [roleLabel, setRoleLabel] = useState('Văn thư / Thư ký');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      await grantRole(targetGroup, {
        uid: uid.trim(),
        email: email.trim(),
        displayName: displayName.trim(),
        roleLabel: roleLabel.trim(),
      });
      setUid('');
      setEmail('');
      setDisplayName('');
      setFeedback({
        type: 'ok',
        text: `Đã cấp quyền ${targetGroup === 'admins' ? 'Quản trị viên' : 'Biên tập lịch'} thành công.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể cấp quyền.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (collectionName: 'editors' | 'admins', targetUid: string) => {
    setFeedback(null);
    try {
      await revokeRole(collectionName, targetUid);
      setFeedback({ type: 'ok', text: 'Đã thu hồi quyền truy cập.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể thu hồi quyền.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DCE4F0] rounded-xl p-6 space-y-2">
        <div className="flex items-center gap-2 text-[#0F2E6D]">
          <ShieldCheck className="w-5 h-5 text-[#154396]" />
          <h1 className="font-display text-xl font-bold">
            Phân quyền soạn thảo lịch công tác
          </h1>
        </div>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Mọi cán bộ giáo viên Trường Tiểu học và THCS Nguyễn Khuyến đều có thể xem lịch công tác tuần đã công bố. Quản trị viên có thể cấp quyền soạn thảo cho Văn thư, Tổ trưởng chuyên môn hoặc Ban Giám hiệu bằng mã UID (cán bộ đăng nhập Google rồi nhấn &ldquo;Chép UID&rdquo; ở thanh bên trái).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={handleGrant}
          className="lg:col-span-5 bg-white border border-[#DCE4F0] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-base font-semibold text-[#0F2E6D] flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#154396]" />
            <span>Cấp quyền cán bộ mới</span>
          </h2>

          {feedback && (
            <div
              className={`p-3 text-sm rounded-lg border flex items-center gap-2 ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {feedback.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="role-group"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
            >
              <Shield className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
              <span>Nhóm quyền</span>
            </label>
            <select
              id="role-group"
              value={targetGroup}
              onChange={(e) => setTargetGroup(e.target.value as 'editors' | 'admins')}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#154396]"
            >
              <option value="editors">Biên tập lịch (Thêm / Sửa lịch tuần)</option>
              <option value="admins">Quản trị viên (Toàn quyền + Phân quyền)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="role-uid"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
              <span>
                Mã UID Firebase <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="role-uid"
              type="text"
              required
              maxLength={FIELD_LIMITS.ID_MAX}
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder="Dán mã UID của giáo viên/văn thư"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
            />
          </div>

          <div>
            <label
              htmlFor="role-name"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
              <span>
                Họ và tên <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="role-name"
              type="text"
              required
              maxLength={FIELD_LIMITS.CREATOR_NAME_MAX}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Thị Mai"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
            />
          </div>

          <div>
            <label
              htmlFor="role-email"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
            >
              <Mail className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
              <span>
                Email Google <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="role-email"
              type="email"
              required
              maxLength={FIELD_LIMITS.EMAIL_MAX}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="giaovien@truong.edu.vn"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
            />
          </div>

          <div>
            <label
              htmlFor="role-label"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#154396]" aria-hidden="true" />
              <span>
                Chức vụ / Đơn vị <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="role-label"
              type="text"
              required
              maxLength={FIELD_LIMITS.ROLE_LABEL_MAX}
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
              placeholder="Văn thư / Phó Hiệu trưởng / Tổ trưởng"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#154396]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#154396] rounded-lg hover:bg-[#103476] disabled:opacity-60 transition-colors"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Đang lưu...' : 'Cấp quyền ngay'}</span>
          </button>
        </form>

        {/* Lists */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#DCE4F0] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#DCE4F0] bg-[#F4F8FF] flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#0F2E6D] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#154396]" aria-hidden="true" />
                <span>Cán bộ Biên tập lịch ({editors.length})</span>
              </h3>
            </div>
            {editors.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                Chưa có cán bộ biên tập nào được thêm ngoài Quản trị viên.
              </p>
            ) : (
              <div className="divide-y divide-[#E7EEF7]">
                {editors.map((ed) => (
                  <div key={ed.uid} className="px-5 py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <UserCheck className="w-4 h-4 text-[#154396] shrink-0 mt-1" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {ed.displayName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {ed.roleLabel} · {ed.email}
                        </p>
                        <p className="text-xs font-mono text-slate-400 truncate mt-0.5">
                          UID: {ed.uid}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRevoke('editors', ed.uid)}
                      aria-label={`Thu hồi quyền của ${ed.displayName}`}
                      className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#DCE4F0] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#DCE4F0] bg-[#F4F8FF]">
              <h3 className="font-display text-sm font-semibold text-[#0F2E6D] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#154396]" aria-hidden="true" />
                <span>Quản trị viên hệ thống ({admins.length + 1})</span>
              </h3>
            </div>
            <div className="divide-y divide-[#E7EEF7]">
              <div className="px-5 py-3.5 flex items-center justify-between gap-4 bg-[#F8FAFE]">
                <div className="flex items-start gap-3 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-[#154396] shrink-0 mt-1" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      Quản trị viên gốc
                    </p>
                    <p className="text-xs text-slate-500">
                      {BOOTSTRAPPED_ADMIN_EMAIL} · Toàn quyền hệ thống
                    </p>
                  </div>
                </div>
              </div>
              {admins.map((adm) => (
                <div key={adm.uid} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <Shield className="w-4 h-4 text-[#154396] shrink-0 mt-1" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {adm.displayName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {adm.roleLabel} · {adm.email}
                      </p>
                    </div>
                  </div>
                  {canDeleteAdmin && (
                    <button
                      type="button"
                      onClick={() => handleRevoke('admins', adm.uid)}
                      aria-label={`Thu hồi quyền quản trị của ${adm.displayName}`}
                      className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
