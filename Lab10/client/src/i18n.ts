import { createContext, useContext } from 'react';
import type { IssueCategory, IssueStatus } from './types';

export type Lang = 'en' | 'vi';

export const LANG_STORAGE_KEY = 'campusfix:lang';

export function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'vi' || saved === 'en') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'en';
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore
  }
}

export const TRANSLATIONS = {
  en: {
    skipToContent: 'Skip to main content',
    enterpriseOps: 'Enterprise Operations',
    secOperations: 'Operations',
    secInfrastructure: 'Campus Infrastructure',
    secGovernance: 'Governance & Proof',
    tabOverview: 'Command Overview',
    tabList: 'Ticket Feed',
    tabKanban: 'Kanban Board',
    tabRooms: 'Classrooms & CAD',
    tabMaintenance: 'Maintenance PM',
    tabAnalytics: 'Analytics & Audit',
    tabEvidence: 'Proof & Defense (S1–S10)',
    quickDemoPersona: 'Quick Demo Persona',
    studentDemo: 'Student Demo',
    staffDemo: 'Staff Demo',
    quickJump: 'Quick Jump...',
    light: 'Light',
    dark: 'Dark',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    signOut: 'Sign Out',
    reportIssue: 'Report Issue',
    kpiMatching: 'Matching Tickets',
    kpiLiveDb: 'Live DB',
    kpiAcrossBuildings: 'Across 4 buildings',
    kpiRoomsCount: '16 rooms',
    kpiOpenQueue: 'Open Queue',
    kpiTriage: 'Triage',
    kpiAwaiting: 'Awaiting dispatch',
    kpiSlaActive: 'SLA active',
    kpiInProgress: 'In Progress',
    kpiOnSite: 'On-Site',
    kpiTechAssigned: 'Technician assigned',
    kpiResolved: 'Resolved',
    kpiVerified: 'Verified',
    kpiAuditLogged: 'Audit logged',
    kpiClosedSuffix: 'closed',
    searchPlaceholder: 'Search by room (BE-301, AL-204), asset code, or symptom...',
    allStatuses: 'All Statuses',
    allCategories: 'All Categories',
    resetFilters: 'Reset Filters',
    loadingIssues: 'Loading facility issues...',
    emptyFiltered: 'No facility issues match your current filters.',
    emptyInitial: 'No facility issues reported yet.',
    reportedBy: 'Reported by',
    assignedTo: 'Assigned',
    unassigned: 'Unassigned',
    affected: 'Affected',
    comments: 'Comments',
    claimTicket: 'Claim Ticket',
    startRepair: 'Start Repair',
    markResolved: 'Mark Resolved',
    edit: 'Edit',
    delete: 'Delete',
    viewHeaders: {
      overview: {
        title: 'Executive Command Overview',
        subtitle: 'Real-time 7-day facility telemetry, building readiness & 4h-SLA dispatch queue',
      },
      list: {
        title: 'Facility Ticket Workbench',
        subtitle: 'Search, triage, upvote, assign technicians, and manage campus equipment incidents',
      },
      kanban: {
        title: 'Tactical Kanban Dispatch Board',
        subtitle: 'Move classroom tickets across Open, In Progress, and Resolved SLA stages',
      },
      rooms: {
        title: 'Interactive 4-Floor CAD Blueprint & Classrooms',
        subtitle: 'Inspect Alpha, Beta, Gamma & Delta architectural floor plans and installed assets',
      },
      maintenance: {
        title: 'Preventive Maintenance & Asset Calendar',
        subtitle: 'Quarterly HVAC, laser projector, electrical distribution & Wi-Fi 6E maintenance',
      },
      analytics: {
        title: 'SLA Intelligence & Immutable Audit Trail',
        subtitle: 'Category fault ratios, sanitized CSV reporting, and chronological system logs',
      },
      evidence: {
        title: 'Teacher Proof of Work & Oral Defense Console',
        subtitle: 'Live API telemetry probes, S1–S10 prompt/diff audit log, and Q&A code walkthrough',
      },
    },
    categories: {
      ELECTRICAL: 'Electrical',
      HVAC: 'Air Conditioning',
      PROJECTOR: 'Projector / AV',
      NETWORK: 'Wi-Fi / Network',
      FURNITURE: 'Furniture / Door',
    } as Record<IssueCategory, string>,
    statuses: {
      OPEN: 'Open',
      IN_PROGRESS: 'In Progress',
      RESOLVED: 'Resolved',
    } as Record<IssueStatus, string>,
  },
  vi: {
    skipToContent: 'Chuyển tới nội dung chính',
    enterpriseOps: 'Điều hành Cơ sở vật chất',
    secOperations: 'Điều hành sự cố',
    secInfrastructure: 'Hạ tầng học đường',
    secGovernance: 'Quản trị & Bằng chứng',
    tabOverview: 'Tổng quan Điều hành',
    tabList: 'Danh sách Sự cố',
    tabKanban: 'Bảng Kanban',
    tabRooms: 'Phòng học & Bản vẽ CAD',
    tabMaintenance: 'Bảo trì Định kỳ',
    tabAnalytics: 'Phân tích & Nhật ký',
    tabEvidence: 'Bằng chứng & Bảo vệ (S1–S10)',
    quickDemoPersona: 'Đăng nhập Demo 1-Click',
    studentDemo: 'Demo Sinh viên',
    staffDemo: 'Demo Kỹ thuật',
    quickJump: 'Lệnh nhanh...',
    light: 'Sáng',
    dark: 'Tối',
    signIn: 'Đăng nhập',
    signUp: 'Đăng ký',
    signOut: 'Đăng xuất',
    reportIssue: 'Báo cáo Sự cố',
    kpiMatching: 'Tổng số Sự cố',
    kpiLiveDb: 'CSDL Thật',
    kpiAcrossBuildings: 'Trên 4 tòa nhà',
    kpiRoomsCount: '16 phòng học',
    kpiOpenQueue: 'Đang chờ xử lý',
    kpiTriage: 'Phân loại',
    kpiAwaiting: 'Chờ điều phối',
    kpiSlaActive: 'Đang tính SLA',
    kpiInProgress: 'Đang sửa chữa',
    kpiOnSite: 'Hiện trường',
    kpiTechAssigned: 'Đã phân công KTV',
    kpiResolved: 'Đã hoàn thành',
    kpiVerified: 'Đã nghiệm thu',
    kpiAuditLogged: 'Đã ghi AuditLog',
    kpiClosedSuffix: 'hoàn tất',
    searchPlaceholder: 'Tìm theo mã phòng (BE-301, AL-204), mã thiết bị hoặc triệu chứng...',
    allStatuses: 'Tất cả Trạng thái',
    allCategories: 'Tất cả Hạng mục',
    resetFilters: 'Xóa bộ lọc',
    loadingIssues: 'Đang tải danh sách sự cố cơ sở vật chất...',
    emptyFiltered: 'Không có sự cố nào khớp với bộ lọc hiện tại.',
    emptyInitial: 'Chưa có sự cố cơ sở vật chất nào được báo cáo.',
    reportedBy: 'Người báo',
    assignedTo: 'Phụ trách',
    unassigned: 'Chưa phân công',
    affected: 'Đồng gặp lỗi',
    comments: 'Bình luận',
    claimTicket: 'Nhận xử lý',
    startRepair: 'Bắt đầu sửa',
    markResolved: 'Đánh dấu Xong',
    edit: 'Sửa',
    delete: 'Xóa',
    viewHeaders: {
      overview: {
        title: 'Trung tâm Điều hành Tổng quan',
        subtitle: 'Biểu đồ sự cố 7 ngày, sức khỏe 4 tòa nhà & hàng đợi khẩn cấp SLA 4 giờ',
      },
      list: {
        title: 'Bàn làm việc Quản lý Sự cố',
        subtitle: 'Tìm kiếm, phân loại AI, bình chọn mức ảnh hưởng, phân công KTV & xử lý sự cố',
      },
      kanban: {
        title: 'Bảng Điều phối Tiến độ Kanban',
        subtitle: 'Chuyển trạng thái sự cố trực quan qua Mở mới, Đang sửa và Đã hoàn thành',
      },
      rooms: {
        title: 'Bản đồ Mặt bằng CAD 4 Tầng & Danh bạ Phòng học',
        subtitle: 'Tra cứu mặt cắt kiến trúc tòa Alpha, Beta, Gamma, Delta và danh mục thiết bị',
      },
      maintenance: {
        title: 'Lịch Bảo trì Định kỳ & Kiểm định Thiết bị',
        subtitle: 'Kế hoạch bảo dưỡng điều hòa, máy chiếu Laser, tủ điện âm sàn và Wi-Fi 6E',
      },
      analytics: {
        title: 'Phân tích Chỉ số SLA & Nhật ký Kiểm toán',
        subtitle: 'Tỷ lệ sự cố theo thiết bị, xuất báo cáo CSV an toàn và lịch sử AuditLog bất biến',
      },
      evidence: {
        title: 'Trung tâm Chứng minh Bài làm & Bảo vệ Vấn đáp',
        subtitle: 'Chạy thử API trực tiếp, nhật ký Prompt/Diff 10 Session & hướng dẫn trả lời vấn đáp',
      },
    },
    categories: {
      ELECTRICAL: 'Điện & Ổ cắm',
      HVAC: 'Điều hòa / HVAC',
      PROJECTOR: 'Máy chiếu / Âm thanh',
      NETWORK: 'Mạng Wi-Fi / LAN',
      FURNITURE: 'Bàn ghế / Cửa phòng',
    } as Record<IssueCategory, string>,
    statuses: {
      OPEN: 'Mở mới',
      IN_PROGRESS: 'Đang sửa',
      RESOLVED: 'Đã xong',
    } as Record<IssueStatus, string>,
  },
};

export type TranslationDict = (typeof TRANSLATIONS)['en'];

export interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: TranslationDict;
}

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: TRANSLATIONS.en,
});

export function useI18n() {
  return useContext(LanguageContext);
}
