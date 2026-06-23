export interface LessonStep {
  id: string;
  title: string;
  body: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option (0-based)
  explanation: string;
}

export interface BASkill {
  id: string;
  title: string;
  category: string;
  description: string;
  content: LessonStep[];
  quizzes: QuizQuestion[];
  votesCount: number;
  votesSum: number;
  averageRating: number;
  createdTime: string;
}

export interface CharacterConfig {
  name: string;
  gender: 'nam' | 'nu' | 'agile_ba' | 'khac';
  avatarId: string;
  pathType: 'tu_tien' | 'ba';
  customAvatarData?: string; // Optional custom uploaded base64 image URL
  frameId?: string; // Selected custom frame preset ID
}

export const TU_TIEN_LEVELS = [
  'Phàm nhân',
  'Luyện khí',
  'Trúc cơ',
  'Kim đan',
  'Nguyên Anh',
  'Hoá thần',
  'Luyện Hư',
  'Hợp thể',
  'Đại Thừa',
  'Độ Kiếp',
  'Senior Intern BA'
];

export const BA_LEVELS = [
  'Intern BA lỏd',
  'Intern BA không lương',
  'Intern BA có phụ cấp (50Kar)',
  'Intern BA có lương (tâm)',
  'Intern BA lương 5 triệu',
  'Junior Intern BA',
  'Senior Intern BA',
  'Chúa tể Intern BA'
];

export const LEVEL_MIN_EXPS = [
  0,      // Level 1: Phàm nhân / Intern BA lỏd
  100,    // Level 2: Luyện khí / Intern BA không lương
  250,    // Level 3: Trúc cơ / Intern BA có phụ cấp (50Kar)
  500,    // Level 4: Kim đan / Intern BA có lương (tâm)
  850,    // Level 5: Nguyên Anh / Intern BA lương 5 triệu
  1300,   // Level 6: Hoá thần / Junior Intern BA
  1900,   // Level 7: Luyện Hư / Senior Intern BA
  2600,   // Level 8: Hợp thể / Chúa tể Intern BA
  3400,   // Level 9: Đại Thừa
  4300,   // Level 10: Độ Kiếp
  5400,   // Level 11: Senior Intern BA
];

export function calculateUserExp(progress: UserProgress[], quizHistory: QuizHistory[], skills: BASkill[]) {
  // Step EXP
  let stepExp = 0;
  let completedSkillsCount = 0;
  progress.forEach((p) => {
    stepExp += p.completedSteps.length * 100;
    const targetSkill = skills.find(s => s.id === p.skillId);
    if (targetSkill && p.completedSteps.length === targetSkill.content.length && targetSkill.content.length > 0) {
      completedSkillsCount += 1;
    }
  });
  const skillBonusExp = completedSkillsCount * 300;

  // Quiz EXP (Only rewarded when completed perfectly [score === 100] at least once; subsequent runs/retakes award no extra EXP)
  const perfectQuizzes: { [skillId: string]: QuizHistory } = {};
  quizHistory.forEach((history) => {
    if (history.score === 100) {
      if (!perfectQuizzes[history.skillId]) {
        perfectQuizzes[history.skillId] = history;
      }
    }
  });

  let quizExp = 0;
  Object.values(perfectQuizzes).forEach((q) => {
    quizExp += q.totalQuestions * 50 + 200; // Perfect score experience
  });

  const totalExp = stepExp + skillBonusExp + quizExp;

  // Find Level
  let level = 1;
  let currentLevelMinExp = 0;
  let nextLevelMinExp = LEVEL_MIN_EXPS[1]; // Level 2 minimum EXP

  for (let i = LEVEL_MIN_EXPS.length - 1; i >= 0; i--) {
    if (totalExp >= LEVEL_MIN_EXPS[i]) {
      level = i + 1;
      currentLevelMinExp = LEVEL_MIN_EXPS[i];
      nextLevelMinExp = LEVEL_MIN_EXPS[i + 1] !== undefined ? LEVEL_MIN_EXPS[i + 1] : LEVEL_MIN_EXPS[i];
      break;
    }
  }

  const totalExpForNextLevel = nextLevelMinExp - currentLevelMinExp;
  const progressExp = totalExp - currentLevelMinExp;
  const matchesMaxLevel = level >= LEVEL_MIN_EXPS.length;
  const progressPercentage = matchesMaxLevel ? 100 : Math.min(100, Math.round((progressExp / totalExpForNextLevel) * 100));

  return {
    totalExp,
    level,
    currentLevelMinExp,
    nextLevelMinExp,
    progressExp,
    totalExpForNextLevel,
    progressPercentage,
    isMaxLevel: matchesMaxLevel
  };
}

export const AVATAR_PRESETS = [
  { id: 'avatar-1', label: 'BA Công Sở', emoji: '🧑‍💼', bg: 'bg-blue-50' },
  { id: 'avatar-2', label: 'Nữ BA Nhiệt Huyết', emoji: '👩‍💼', bg: 'bg-emerald-50' },
  { id: 'avatar-3', label: 'Ẩn Sĩ Linh Căn', emoji: '🥷', bg: 'bg-slate-100' },
  { id: 'avatar-4', label: 'Nữ Coder Tu Đạo', emoji: '👩‍💻', bg: 'bg-purple-50' },
  { id: 'avatar-5', label: 'Lão Tổ Lập Trình', emoji: '🧙', bg: 'bg-amber-50' },
  { id: 'avatar-6', label: 'Chúa Tể Agile', emoji: '🦁', bg: 'bg-rose-50' },
  { id: 'avatar-7', label: 'Phân Tích Sư', emoji: '🦉', bg: 'bg-orange-50' },
  { id: 'avatar-8', label: 'Chiến Thần Documentation', emoji: '🦊', bg: 'bg-teal-50' },
];

export interface FramePreset {
  id: string;
  name: string;
  description: string;
  bgColor: string;     // background color for the avatar inner box
  borderClass: string; // Tailwind border styling
  ringClass: string;   // Tailwind outer accent ring
  glowClass: string;   // glowing drop-shadow
  leftWing: string;    // Special wing decorations
  rightWing: string;
  gemTop: string;      // Top gemstone representation
  gemBottom: string;   // Bottom gemstone representation
  borderColor: string; // HEX key decoration color
  gemColor: string;    // Text color theme
}

export const FRAME_PRESETS: FramePreset[] = [
  {
    id: 'frame-angel-emerald',
    name: 'Bạch Kim Thần Dực',
    description: 'Đôi cánh thiên hà trắng muốt mang quyền năng tột đỉnh, khảm ngọc bích rực rỡ (tựa như ảnh mẫu).',
    bgColor: 'bg-emerald-50/10',
    borderClass: 'border-3 border-amber-400',
    ringClass: 'ring-4 ring-emerald-400/30',
    glowClass: 'shadow-[0_0_18px_rgba(16,185,129,0.7)]',
    leftWing: '🪶',
    rightWing: '🪶',
    gemTop: '🟢',
    gemBottom: '🟢',
    borderColor: 'border-[#f59e0b]',
    gemColor: 'text-[#10b981]'
  },
  {
    id: 'frame-gold-dragon',
    name: 'Thái Dương Kim Long',
    description: 'Hỏa long hoàng kim bao bọc rực cháy, đính kết bảo ngọc ruby thiêng liêng rực lửa.',
    bgColor: 'bg-amber-50/10',
    borderClass: 'border-3 border-yellow-500',
    ringClass: 'ring-4 ring-rose-500/30',
    glowClass: 'shadow-[0_0_18px_rgba(245,158,11,0.7)]',
    leftWing: '🔥',
    rightWing: '🔥',
    gemTop: '🔴',
    gemBottom: '🔴',
    borderColor: 'border-[#fbbf24]',
    gemColor: 'text-[#f43f5e]'
  },
  {
    id: 'frame-cosmic-nebula',
    name: 'Cửu Huyền Tinh Không',
    description: 'Bảo kính chế tác từ pha lê tinh vân lấp lánh như bầu trời sao vĩnh cửu.',
    bgColor: 'bg-indigo-50/10',
    borderClass: 'border-3 border-violet-500',
    ringClass: 'ring-4 ring-indigo-500/35',
    glowClass: 'shadow-[0_0_18px_rgba(99,102,241,0.7)]',
    leftWing: '✨',
    rightWing: '✨',
    gemTop: '🔵',
    gemBottom: '🔵',
    borderColor: 'border-[#8b5cf6]',
    gemColor: 'text-[#6366f1]'
  },
  {
    id: 'frame-forest-druid',
    name: 'Hộ Pháp Tiên Thảo',
    description: 'Hấp thụ nguyên khí ngàn năm đại ngàn rừng xanh, hộ vệ thanh tịnh khỏi mọi bug dị thường.',
    bgColor: 'bg-green-50/10',
    borderClass: 'border-3 border-emerald-600',
    ringClass: 'ring-4 ring-green-600/30',
    glowClass: 'shadow-[0_0_18px_rgba(34,197,94,0.6)]',
    leftWing: '🍃',
    rightWing: '🍃',
    gemTop: '💚',
    gemBottom: '💚',
    borderColor: 'border-[#059669]',
    gemColor: 'text-[#10b981]'
  },
  {
    id: 'frame-shadow-chaos',
    name: 'Hỗn Độn Ma Luân',
    description: 'Ý chí địa ngục cuộn trào sắc đen thần bí và gai lôi vây quanh phong bạo đầy ma mị.',
    bgColor: 'bg-rose-50/10',
    borderClass: 'border-3 border-rose-600',
    ringClass: 'ring-4 ring-pink-600/30',
    glowClass: 'shadow-[0_0_18px_rgba(225,29,72,0.7)]',
    leftWing: '⚡',
    rightWing: '⚡',
    gemTop: '🖤',
    gemBottom: '🖤',
    borderColor: 'border-[#e11d48]',
    gemColor: 'text-[#ec4899]'
  }
];

export function getAvatarFrameStyle(level: number) {
  if (level <= 2) {
    return {
      classes: 'border border-gray-300 ring-1 ring-transparent',
      label: 'Khung Gỗ Thô',
      glow: '',
      color: 'text-gray-500'
    };
  }
  if (level <= 4) {
    return {
      classes: 'border-[2px] border-amber-600 ring-2 ring-amber-500/30 shadow-[0_0_8px_rgba(217,119,6,0.3)]',
      label: 'Khung Đồng Cổ',
      glow: 'shadow-amber-500/10',
      color: 'text-amber-600'
    };
  }
  if (level <= 6) {
    return {
      classes: 'border-[2px] border-slate-300 ring-2 ring-slate-400/20 shadow-[0_0_10px_rgba(148,163,184,0.35)]',
      label: 'Khung Cương Thiết',
      glow: 'shadow-slate-400/20',
      color: 'text-slate-400'
    };
  }
  if (level <= 8) {
    return {
      classes: 'border-[2px] border-yellow-400 ring-4 ring-yellow-400/30 shadow-[0_0_12px_rgba(250,204,21,0.5)]',
      label: 'Hào Quang Hoàng Kim',
      glow: 'shadow-yellow-400/30',
      color: 'text-yellow-500 font-extrabold'
    };
  }
  if (level <= 10) {
    return {
      classes: 'border-[2.5px] border-cyan-400 ring-4 ring-cyan-400/40 shadow-[0_0_15px_rgba(34,211,238,0.65)] animate-pulse',
      label: 'Khung Lam Ngọc Linh Thú',
      glow: 'shadow-cyan-400/40',
      color: 'text-cyan-400 font-extrabold'
    };
  }
  // Level 11+
  return {
    classes: 'border-[2.5px] border-transparent bg-gradient-to-r from-amber-500 via-emerald-500 to-yellow-500 bg-clip-border rounded-full ring-4 ring-emerald-400/50 shadow-[0_0_18px_rgba(16,185,129,0.75)]',
    label: 'Cửu Thiên Thần Khung',
    glow: 'shadow-emerald-500/50',
    color: 'text-emerald-500 font-extrabold animate-bounce'
  };
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  type: 'must-read' | 'tip' | 'news' | 'course';
}

export interface UserProgress {
  skillId: string;
  completedSteps: string[]; // List of LessonStep IDs completed
  isCompleted: boolean;
  addedDate: string;
}

export interface QuizHistory {
  id: string;
  skillId: string;
  skillTitle: string;
  score: number;
  totalQuestions: number;
  date: string;
  correctAnswersCount: number;
}

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Chào đón chuỗi Workshop "Ready to Be a Senior BA"',
    content: 'Chuỗi sự kiện đặc biệt chia sẻ về lộ trình thăng tiến từ Intern lên Senior BA. Tham gia cùng các chuyên gia hàng đầu để học hỏi các tình huống thực tế và cách xử lý khéo léo trong dự án Agile.',
    date: '2026-06-20',
    type: 'must-read'
  },
  {
    id: 'ann-2',
    title: 'Mẹo ôn thi chứng chỉ IIBA hiệu quả cho người bận rộn',
    content: 'Đừng học vẹt! Hãy tập trung vào việc hiểu hệ thống BABOK Guide v3 theo mô hình Core Concept Model (BACCM). Chia nhỏ thời gian học 20 phút mỗi ngày sẽ tăng khả năng ghi nhớ lên 40%.',
    date: '2026-06-18',
    type: 'tip'
  },
  {
    id: 'ann-3',
    title: 'Cập nhật tài liệu kỹ năng "SQL Query Trực Chiến"',
    content: 'Vừa bổ sung thêm 5 bài học thực tế về truy vấn cơ sở dữ liệu nâng cao dành riêng cho BA. Các bạn có thể vào học ngay ở mục SKILL -> SQL Basics.',
    date: '2026-06-15',
    type: 'course'
  }
];

export const INITIAL_SKILLS: BASkill[] = [
  {
    id: 'skill-1',
    title: 'Khơi gợi & Phân tích Yêu cầu',
    category: 'Core Requirements',
    description: 'Nắm vững các kỹ thuật phỏng vấn (Interview), thảo luận tập trung (Workshop), và quan sát thực tế (Observation) để khai phóng đúng nhu cầu thực sự của khách hàng thay vì chỉ nghe theo những gì họ muốn.',
    votesCount: 14,
    votesSum: 68,
    averageRating: 4.9,
    createdTime: '2026-06-01',
    content: [
      {
        id: 's1-step1',
        title: 'Phân biệt "Want" vs "Need"',
        body: 'Khách hàng thường đưa ra giải pháp thay vì vấn đề thực tế (Ví dụ: "Tôi muốn một cái nút màu đỏ"). Nhiệm vụ của BA là hỏi "Tại sao?" (kỹ thuật 5 Whys) để hiểu rõ mục đích cốt lõi (Ví dụ: "Họ muốn nhận biết giao dịch khẩn cấp nhanh hơn"). Hãy nhớ: Trách nhiệm của bạn là giải quyết nỗi đau của họ, chứ không phải xây dựng chính xác những gì họ nói.'
      },
      {
        id: 's1-step2',
        title: 'Chuẩn bị cho buổi Workshop Khơi gợi',
        body: 'Trước buổi thảo luận, BA cần:\n1. Xác định rõ mục tiêu họp (Concept & Scope).\n2. Lập danh sách thành phần tham gia (Stakeholders Matrix).\n3. Soạn agenda chi tiết gửi trước ít nhất 1 ngày.\n4. Chuẩn bị các câu hỏi mở (Open-ended questions).\nTrong buổi họp, luôn giữ vai trò điều phối (Facilitator), tránh để xung đột cá nhân làm trệch hướng mục tiêu chung.'
      },
      {
        id: 's1-step3',
        title: 'Kỹ thuật Phân tích & Phân loại Yêu cầu',
        body: 'Phân loại các yêu cầu thu thập được thành:\n- Functional Requirements (Yêu cầu chức năng): Hệ thống phải làm gì (Ví dụ: Cho phép đăng nhập bằng Google).\n- Non-Functional Requirements (Yêu cầu phi chức năng): Hệ thống hoạt động thế nào (Ví dụ: Phản hồi dưới 2 giây, hỗ trợ 10,000 người dùng đồng thời).'
      }
    ],
    quizzes: [
      {
        id: 's1-q1',
        question: 'Kỹ thuật nào dùng để đi sâu tìm ra nguyên nhân gốc rễ của một vấn đề nghiệp vụ?',
        options: [
          'Brainstorming',
          'Kỹ thuật 5 Whys (5 câu hỏi Tại sao)',
          'SWOT Analysis',
          'Document Analysis'
        ],
        correctAnswer: 1,
        explanation: 'Kỹ thuật 5 Whys giúp chúng ta liên tiếp bóc tách các lớp bề nổi của vấn đề bằng cách hỏi "Tại sao" liên tục, từ đó tìm kiếm ra nguyên nhân cốt lõi (Root Cause).'
      },
      {
        id: 's1-q2',
        question: 'Yêu cầu: "Hệ thống thanh toán trực tuyến phải mã hóa toàn bộ dữ liệu giao dịch bằng chuẩn AES-256" thuộc loại yêu cầu nào?',
        options: [
          'Functional Requirement (Yêu cầu chức năng)',
          'Business Rule (Luật nghiệp vụ)',
          'Non-Functional Requirement (Yêu cầu phi chức năng)',
          'User Transition Requirement'
        ],
        correctAnswer: 2,
        explanation: 'Mã hóa dữ liệu liên quan đến khía cạnh bảo mật, an toàn thông tin - đây là một yêu cầu phi chức năng (NFR) mô tả cách hệ thống hoạt động ổn định và bảo mật.'
      }
    ]
  },
  {
    id: 'skill-2',
    title: 'User Story & Acceptance Criteria',
    category: 'SDLC Models & Delivery',
    description: 'Cách viết User Story súc tích, dễ hiểu theo mẫu chuẩn Con Người-Hành Động-Giá Trị kèm theo tiêu chí nghiệm thu chặt chẽ bằng văn cảnh Gherkin (Given-When-Then).',
    votesCount: 22,
    votesSum: 106,
    averageRating: 4.8,
    createdTime: '2026-06-03',
    content: [
      {
        id: 's2-step1',
        title: 'Cấu trúc hoàn hảo của User Story',
        body: 'Mẫu tiêu chuẩn:\n"Với vai trò là [Vai trò người dùng] \nTôi muốn [Thực hiện hành động nào đó] \nĐể [Nhận lại giá trị/lợi ích gì]"\n\nTất cả User Story cần tuân theo tiêu chí **INVEST**:\n- **I**ndependent (Độc lập)\n- **N**egotiable (Có thể thương lượng)\n- **V**aluable (Mang lại giá trị)\n- **E**stimable (Có thể ước lượng)\n- **S**mall (Độ lớn vừa đủ/Nhỏ)\n- **T**estable (Có thể kiểm thử được)'
      },
      {
        id: 's2-step2',
        title: 'Acceptance Criteria với Given-When-Then',
        body: 'Thay vì viết văn bản dài dòng, hãy sử dụng ngôn ngữ Gherkin để viết Tiêu chí Nghiệm thu (Acceptance Criteria - AC), giúp Developers và QA hiểu chính xác luồng xử lý:\n- **GIVEN**: Trạng thái giả định ban đầu (Văn cảnh).\n- **WHEN**: Hành động người dùng thực hiện.\n- **THEN**: Kết quả hệ thống phản hồi.\n\nVí dụ:\n**Scenario**: Đăng nhập sai mật khẩu\n- **Given**: Tôi đang ở màn hình Đăng Nhập.\n- **When**: Tôi nhập email đúng và mật khẩu sai, rồi bấm "Đăng nhập".\n- **Then**: Hệ thống hiển thị thông báo lỗi "Mật khẩu không chính xác" và vẫn giữ tôi ở trang đăng nhập.'
      }
    ],
    quizzes: [
      {
        id: 's2-q1',
        question: 'Chữ "V" trong tiêu chuẩn INVEST dành cho việc đánh giá chất lượng User Story viết tắt của từ nào?',
        options: [
          'Variable (Có thể thay đổi)',
          'Valuable (Mang lại giá trị)',
          'Visual (Trực quan)',
          'Verified (Đã xác minh)'
        ],
        correctAnswer: 1,
        explanation: 'Mỗi User Story đều phải đem lại giá trị hữu hiệu thực tế (Valuable) cho người dùng cuối hoặc doanh nghiệp.'
      },
      {
        id: 's2-q2',
        question: 'Scenario: "Người dùng thanh toán giỏ hàng thành công". Cú pháp Gherkin nào phù hợp cho hành động nhấn nút "Thanh toán"?',
        options: [
          'Given tôi nhấn nút "Thanh toán"',
          'When tôi nhấn nút "Thanh toán"',
          'Then tôi nhấn nút "Thanh toán"',
          'And tôi nhấn nút "Thanh toán"'
        ],
        correctAnswer: 1,
        explanation: 'Nhấn nút "Thanh toán" là một hành động kích hoạt luồng xử lý, do đó nó tương ứng với từ khóa "WHEN".'
      }
    ]
  },
  {
    id: 'skill-3',
    title: 'Mô hình hóa Quy trình Nghiệp vụ (BPMN)',
    category: 'Process Modeling',
    description: 'Học cách sử dụng các ký hiệu BPMN chuẩn hóa Quốc tế gồm Pools, Lanes, Tasks, Gateways, và Events để vẽ nên bản đồ quy trình nghiệp vụ rõ ràng, không gây hiểu lầm cho cả đội ngũ doanh nghiệp lẫn kỹ thuật.',
    votesCount: 9,
    votesSum: 41,
    averageRating: 4.6,
    createdTime: '2026-06-05',
    content: [
      {
        id: 's3-step1',
        title: 'Cơ bản về Pools và Lanes',
        body: '- **Pool**: Đại diện cho một tổ chức độc lập hoặc một bên tham gia chính (Ví dụ: Khách hàng, Công ty giao hàng).\n- **Lane**: Đại diện cho các bộ phận hoặc vai trò cụ thể nằm bên trong Tổ chức/Pool đó (Ví dụ: Phòng Kế Toán, Bộ Phận Kho Hàng, Bộ phận Chăm sóc Khách hàng).\nThông điệp truyền tải qua lại giữa các Pool được biểu diễn bằng Message Flow (Đường đứt nét), trong khi các hoạt động tuần tự trong một Pool được nối bằng Sequence Flow (Đường liền nét).'
      },
      {
        id: 's3-step2',
        title: 'Hiểu đúng về các loại Gateway phổ biến',
        body: '- **Exclusive Gateway (XOS - dấu X)**: Chỉ chọn một nhánh đi duy nhất dựa trên điều kiện (Ví dụ: Đã thanh toán? Đúng / Sai).\n- **Parallel Gateway (AND - dấu vọc cộng)**: Thực hiện tất cả các nhánh cùng một lúc, không cần điều kiện (Ví dụ: Vừa lập hóa đơn, vừa chuẩn bị đóng gói hàng).\n- **Inclusive Gateway (OR - dấu vòng tròn)**: Có thể đi một hoặc nhiều nhánh đồng thời tùy vào điều kiện thỏa mãn.'
      }
    ],
    quizzes: [
      {
        id: 's3-q1',
        question: 'Đường liên kết nào dùng để kết nối các hoạt động diễn ra giữa hai Pool hoàn toàn khác nhau?',
        options: [
          'Sequence Flow (Đường liên kết tuần tự)',
          'Association (Đường liên kết liên đới)',
          'Message Flow (Đường truyền tải thông điệp)',
          'Intermediate Link'
        ],
        correctAnswer: 2,
        explanation: 'Message Flow (đường mũi tên đứt nét có vòng tròn rỗng ở gốc) được dùng để thể hiện sự trao đổi thông điệp/giao tiếp giữa các Partner nằm ở 2 Pool khác nhau.'
      },
      {
        id: 's3-q2',
        question: 'Loại Gateway nào yêu cầu TẤT CẢ các luồng song song đi ra phải được thực hiện đồng thời?',
        options: [
          'Exclusive Gateway (X)',
          'Parallel Gateway (+)',
          'Inclusive Gateway (O)',
          'Event-based Gateway'
        ],
        correctAnswer: 1,
        explanation: 'Parallel Gateway (cổng song song, ký hiệu hình thoi có dấu cộng) dùng để mô hình hóa các nhiệm vụ diễn ra đồng thời mà không phụ thuộc lẫn nhau.'
      }
    ]
  },
  {
    id: 'skill-4',
    title: 'SQL cho BA thực chiến',
    category: 'Technical Skills',
    description: 'Không cần trở thành một Database Developer siêu hạng, nhưng một Senior BA cần biết viết các câu lệnh SELECT, JOIN dữ liệu giữa các bảng và GROUP BY để tự trích xuất dữ liệu báo cáo, chứng minh giả thuyết số liệu.',
    votesCount: 31,
    votesSum: 152,
    averageRating: 4.9,
    createdTime: '2026-06-10',
    content: [
      {
        id: 's4-step1',
        title: 'Cú pháp SELECT cơ bản & Bộ lọc WHERE',
        body: 'Cú pháp chuẩn để đọc dữ liệu:\n```sql\nSELECT column1, column2 \nFROM table_name\nWHERE condition;\n```\nVí dụ để lấy thông tin các khách hàng kích hoạt từ năm 2026:\n```sql\nSELECT id, name, email \nFROM customers\nWHERE status = \'active\' AND created_year = 2026;\n```'
      },
      {
        id: 's4-step2',
        title: 'Tuyệt kỹ kết hợp bảng: LEFT JOIN vs INNER JOIN',
        body: '- **INNER JOIN**: Trả về những dòng dữ liệu có sự khớp nối ở cả hai bảng (Ví dụ: Thống kê đơn hàng và thông tin khách hàng tương ứng. Đơn hàng nào khống vô chủ sẽ bị loại bỏ).\n- **LEFT (OUTER) JOIN**: Trả về toàn bộ dữ liệu ở bảng bên Trái kèm theo dữ liệu tương khớp ở bảng bên Phải. Nếu bảng phải không có giá trị, hệ thống sẽ điền `NULL` (Ví dụ: Lấy danh sách tất cả các khách hàng, kèm theo tổng đơn hàng họ đã mua. Kể cả khách chưa mua đơn nào cũng hiện ra với số tiền là NULL).'
      },
      {
        id: 's4-step3',
        title: 'Gom nhóm & Thống kê với GROUP BY & HAVING',
        body: 'Khi cần tính toán số lượng đơn của từng danh mục sản phẩm, chúng ta gom nhóm thông tin bằng GROUP BY kết hợp các hàm tính toán (Aggregate functions) như `COUNT()`, `SUM()`, `AVG()`.\n```sql\nSELECT category_id, COUNT(id) AS total_orders, SUM(amount) AS revenue\nFROM orders\nGROUP BY category_id\nHAVING SUM(amount) > 1000000;\n```\nLưu ý: Bộ lọc `HAVING` dùng để lọc kết quả sau khi đã GROUP BY, còn `WHERE` dùng để lọc dữ liệu nguồn trước khi thực hiện gom nhóm.'
      }
    ],
    quizzes: [
      {
        id: 's4-q1',
        question: 'Điểm khác biệt lớn nhất giữa câu lệnh WHERE và HAVING trong SQL là gì?',
        options: [
          'Không có sự khác biệt, dùng thay thế cho nhau được',
          'WHERE lọc dòng dữ liệu thô trước khi gom nhóm, còn HAVING lọc kết quả sau khi đã GROUP BY',
          'WHERE chỉ dùng cho số, HAVING chỉ dùng cho chữ',
          'HAVING chạy nhanh hơn WHERE rất nhiều'
        ],
        correctAnswer: 1,
        explanation: 'WHERE áp dụng cho từng bản ghi độc lập trước khi gom nhóm. HAVING áp dụng điều kiện lọc trên các giá trị đã được tổng hợp (Aggregate functions) sau mệnh đề GROUP BY.'
      }
    ]
  },
  {
    id: 'skill-5',
    title: 'Mô hình BACCM™ - Khái niệm Cốt lõi',
    category: 'BABOK Foundation',
    description: 'Nắm vững Mô hình Khái niệm Cốt lõi BACCM™ với 6 cấu phần thiết yếu: Change, Need, Solution, Stakeholder, Value và Context để nâng cao tư duy phân tích toàn diện.',
    votesCount: 18,
    votesSum: 88,
    averageRating: 4.9,
    createdTime: '2026-06-12',
    content: [
      {
        id: 's5-step1',
        title: 'Sáu Mảnh Ghép Bản Lề của Mô hình BACCM™',
        body: 'Bất kể bạn đang vận hành theo mô hình Waterfall, Agile hay dạng lai Hybrid phức tạp, 6 khái niệm này luôn diễn ra đồng thời và có tầm ảnh hưởng bình đẳng:\n\n1. **Change (Sự thay đổi)**: Sự chuyển dịch, cải tiến tổ chức để phản hồi lại một nhu cầu cụ thể.\n2. **Need (Nhu cầu)**: Sự thiếu hụt, vấn đề hiện tại, hoặc các cơ hội đột phá cần được giải quyết.\n3. **Solution (Giải pháp)**: Phương án, quy trình hoặc phần mềm đáp ứng nhu cầu đó trong một bối cảnh thực tại.\n4. **Stakeholder (Bên liên quan)**: Tất cả cá nhân, nhóm người thụ hưởng, tác động hoặc có vai trò trong thay đổi.\n5. **Value (Giá trị)**: Độ hữu dụng, ý nghĩa cốt lõi mà giải pháp mang lại cho Stakeholders.\n6. **Context (Bối cảnh)**: Toàn bộ môi trường xung quanh (văn hóa, đối thủ, luật pháp, công nghệ) định hình thay đổi.'
      },
      {
        id: 's5-step2',
        title: 'Cách Tư duy Toàn diện theo Mô hình BACCM™',
        body: 'Khi đứng trước một đề xuất phần mềm, BA chuyên nghiệp sẽ tự động áp dụng ma trận 6 câu hỏi này để kiểm tra tính khả thi và logic:\n\n- Thay đổi gì đang xảy ra làm móng cho hệ thống?\n- Khách hàng đang có nỗi đau/nhu cầu khó khăn gì?\n- Giải pháp này đã giải quyết triệt để vấn đề chưa?\n- Ai là người sẽ hưởng lợi hay phản đối kịch liệt hệ thống này?\n- Hệ thống đem lại chỉ số ROI hay giá trị gì có thể đong đếm được?\n- Những rào cản từ luật pháp hay quy trình của chính phủ/công ty cũ có cản trước giải pháp không?'
      }
    ],
    quizzes: [
      {
        id: 's5-q1',
        question: 'Trong mô hình BACCM™, khái niệm nào biểu diễn "vấn đề hoặc cơ hội cần được giải quyết ở doanh nghiệp"?',
        options: [
          'Change (Thay đổi)',
          'Need (Nhu cầu)',
          'Value (Giá trị)',
          'Context (Bối cảnh)'
        ],
        correctAnswer: 1,
        explanation: 'Need biểu thị vấn đề mang tính chiến lược hoặc cơ hội tăng trưởng cần được giải quyết hiệu quả để tạo ra giá trị.'
      },
      {
        id: 's5-q2',
        question: 'BACCM™ viết tắt cho cụm từ tiếng Anh đầy đủ nào?',
        options: [
          'Business Architecture Core Competency Model',
          'Business Analysis Core Concept Model',
          'Business Analysis Certified Capability Matrix',
          'Business Analyst Core Consensus Model'
        ],
        correctAnswer: 1,
        explanation: 'BACCM™ viết tắt của cụm từ "Business Analysis Core Concept Model" - Mô hình khái niệm cốt lõi cho nghề nghiệp Business Analyst.'
      }
    ]
  },
  {
    id: 'skill-6',
    title: 'Quản lý Vòng đời & Truy vết Yêu cầu',
    category: 'Requirements Management',
    description: 'Cách thức tổ chức sắp xếp, thiết lập ma trận truy vết (Traceability matrix) giữa các cấp độ yêu cầu và quản lý cấu trúc thay đổi nghiệp vụ một cách chủ động.',
    votesCount: 15,
    votesSum: 71,
    averageRating: 4.7,
    createdTime: '2026-06-15',
    content: [
      {
        id: 's6-step1',
        title: 'Ma trận Truy vết & Liên kết Yêu cầu (Traceability)',
        body: 'Việc truy vết yêu cầu (Trace Requirements) giúp đảm bảo toàn bộ thành phẩm đầu ra (mã nguồn, ca kiểm thử) liên kết chặt chẽ tới mục tiêu ban đầu. BABOK v3 định nghĩa các loại liên kết chủ lực nghiệp vụ gồm:\n\n1. **Derive (Dẫn xuất)**: Mối liên kết khi yêu cầu A ở mức chi diện hơn (như Solution) được sinh ra từ yêu cầu B ở mức cao hơn (như Business/Stakeholder Requirement).\n2. **Depends (Phụ thuộc)**: Gồm hai nhóm:\n   - *Necessity (Cần thiết)*: Chỉ có lý khi yêu cầu A được cài đặt trước thì yêu cầu B mới sinh ra giá trị.\n   - *Effort (Đầu tư công sức)*: Yêu cầu B sẽ dễ dàng triển khai hơn nhiều nếu yêu cầu A đã hoàn tất.\n3. **Satisfy (Thỏa mãn)**: Liên kết giữa cấu phần thiết kế phần mềm với yêu cầu mà nó đáp ứng.\n4. **Validate (Xác thực)**: Liên kết giữa yêu cầu nghiệp vụ với ca kiểm thử (Test Case) tạo ra sự đối chứng chất lượng.'
      },
      {
        id: 's6-step2',
        title: 'Đánh giá Đề xuất Thay đổi Yêu cầu (Assess Changes)',
        body: 'Thay đổi nghiệp vụ là một điều luôn kéo đến liên tục. Khi có một yêu cầu thay đổi (Proposed Change), BA thông hoạt sẽ thực hiện đánh giá thông tin (Assess Requirements Changes) dựa trên 5 khía cạnh cốt lõi:\n\n- **Benefit (Lợi ích)**: Giá trị hữu hình đóng góp trực tiếp cho chiến lược chung.\n- **Cost (Chi phí)**: Ngân sách xây dựng kèm công sức tái thiết kế hệ thống cũ (Rework).\n- **Impact (Tác động)**: Số lượng người dùng, bộ phận bị ảnh hưởng trực tiếp bởi thay đổi này.\n- **Schedule (Tiến độ)**: Ảnh hưởng tới cam kết thời gian bàn giao (Timeline) hiện hành.\n- **Urgency (Độ khẩn cấp)**: Các ràng buộc pháp lý hoặc lỗi bảo mật bắt buộc phải ưu tiên xử lý sớm.'
      }
    ],
    quizzes: [
      {
        id: 's6-q1',
        question: 'Mối quan hệ nào thể hiện việc yêu cầu cấp dưới chi tiết hơn được rút ra hoặc phân rã từ yêu cầu cấp trên khái quát hơn?',
        options: [
          'Depends (Phụ thuộc)',
          'Satisfy (Thỏa mãn)',
          'Derive (Dẫn xuất)',
          'Validate (Xác thực)'
        ],
        correctAnswer: 2,
        explanation: 'Mối quan hệ "Derive" (Dẫn xuất) dùng để thể hiện sự liên kết giữa các yêu cầu ở các mức độ trừu tượng hoặc chi tiết khác nhau sản sinh ra nhau.'
      },
      {
        id: 's6-q2',
        question: 'Bốn khía cạnh mấu chốt BA bắt buộc phải phân tích kỹ lưỡng trước khi trình ban quản lý phê duyệt một yêu cầu thay đổi là gì?',
        options: [
          'Người đề xuất, Thời gian yêu cầu, Code, Ngôn ngữ lập trình',
          'Lợi ích (Benefit), Chi phí (Cost), Tác động (Impact), Rủi ro và Tiến độ (Schedule)',
          'Giao diện, Biểu đồ luồng dữ liệu, Server, Bản ghi cơ sở dữ liệu',
          'Tên thuộc tính, Kiểu dữ liệu, Độ dài ký tự, Ràng buộc khóa ngoại'
        ],
        correctAnswer: 1,
        explanation: 'Đây là các yếu tố lõi trong hoạt động Phân tích kiểm tra Tác động Thay đổi (Impact Analysis) hỗ trợ các quyết định quản trị tốt nhất.'
      }
    ]
  },
  {
    id: 'skill-7',
    title: 'Phân tích Chiến lược & Đánh giá Giải pháp',
    category: 'Strategy & Evaluation',
    description: 'Thấu hiểu cách thức phân tích trạng thái hiện tại (Current State), vẽ nên bản đồ tương lai (Future State), phân tích khoảng cách (Gap Analysis) và đánh giá giới hạn của giải pháp (Solution Limitation).',
    votesCount: 16,
    votesSum: 77,
    averageRating: 4.8,
    createdTime: '2026-06-18',
    content: [
      {
        id: 's7-step1',
        title: 'Phân tích Trạng thái và Phép đo Khoảng cách (Gap Analysis)',
        body: 'Mọi hành trình cải tiến bắt đầu bằng việc thấu hiểu vị thế thực tại:\n\n1. **Phân tích hiện tại (Analyze Current State)**: Xác định rõ doanh nghiệp đang vận hành như thế nào thông qua cơ cấu phòng ban, quy trình nghiệp vụ chính, năng lực hạ tầng phần mềm, chính sách quản trị và thế mạnh/điểm yếu sẵn có (SWOT/PESTEL).\n2. **Xác lập tương lai (Define Future State)**: Phối hợp cùng các cấp quản lý xây dựng mục tiêu SMART rõ ràng về các viễn cảnh mong đợi.\n3. **Phân tích khoảng cách (Gap Analysis)**: Tìm ra những năng lực còn thiếu (Gaps) giữ chân doanh nghiệp ở trạng thái cũ. Đây chính là gốc rễ để sinh ra các dự án hoặc danh sách tính năng đề xuất bồi đắp.'
      },
      {
        id: 's7-step2',
        title: 'Đánh giá Giới hạn & Hiệu năng của Giải pháp',
        body: 'Giải pháp đã chính thức ra lò và đưa vào hoạt động vẫn cần được giám sát chất lượng. BA sẽ thực hiện hai phân tích lớn để gia tăng tối đa giá trị giải pháp:\n\n- **Assess Solution Limitations (Giới hạn của giải pháp)**: Tập trung vào các nguyên nhân nội tại bên trong phần mềm hoặc quy trình mới (Ví dụ: Do lỗi giao diện thiết kế lắt léo, thuật toán xử lý dữ liệu chậm, hệ thống lưu trữ database hoạt động không mượt mà).\n- **Assess Enterprise Limitations (Giới hạn từ phía doanh nghiệp)**: Tập trung vào các rào cản bên ngoài hệ thống khiến người dùng không khai thác được hết giá trị (Ví dụ: Nhân viên lười đổi thói quen cũ, lãnh đạo các phòng ban không ủng hộ hợp tác quy trình mới, thiếu tài liệu và các buổi đào tạo thực tế hướng dẫn).'
      }
    ],
    quizzes: [
      {
        id: 's7-q1',
        question: 'Trong phân tích chiến lược, khoảng chênh lệch giữa năng lực hiện tại của doanh nghiệp và mong muốn ở trạng thái mục tiêu được gọi là gì?',
        options: [
          'Rủi ro hệ thống (System Risk)',
          'Khoảng cách năng lực (Gap Analysis)',
          'Lợi thế cạnh tranh (Competitive Advantage)',
          'Yêu cầu chuyển đổi (Transition Requirement)'
        ],
        correctAnswer: 2,
        explanation: 'Gap Analysis là kỹ thuật so sánh độ lệch giữa Trạng thái Hiện tại và Trạng thái tương lai để xác định những cơ cấu, quy trình hoặc tính năng mới cần phải xây dựng.'
      },
      {
        id: 's7-q2',
        question: 'Khi hệ thống hoạt động ổn định nhưng nhân viên từ chối sử dụng do thói quen làm việc cũ hướng tay, rào cản này thuộc về loại giới hạn nào?',
        options: [
          'Solution Limitation (Hạn chế nội tại của giải pháp)',
          'Technical Limitation (Hạn chế kỹ thuật)',
          'Enterprise Limitation (Hạn chế từ phía doanh nghiệp/văn hóa)',
          'Vendor Limitation (Hạn chế từ nhà cung cấp)'
        ],
        correctAnswer: 2,
        explanation: 'Sự e ngại thay đổi, thói quen và văn hóa làm việc của nhân sự thuộc về khía cạnh văn hóa của tổ chức, tức là Hạn chế từ phía Doanh nghiệp (Enterprise Limitation).'
      }
    ]
  }
];

export interface LevelUpQuote {
  id: string;
  quote: string;
  author: string;
}

export const INITIAL_LEVEL_UP_QUOTES: LevelUpQuote[] = [
  {
    id: 'quote-1',
    quote: 'Chúc mừng Đạo hữu đã đột phá cảnh giới mới! Hãy nhớ: Dù là Agile nhanh như chớp hay Thác nước trầm ổn, bản lĩnh thực sự nằm ở khả năng khơi gợi đúng nhu cầu của khách hàng.',
    author: 'Tổ Sư Phân Tích SIB'
  },
  {
    id: 'quote-2',
    quote: 'Đột phá thành công! Bản thiết kế SRS và tài liệu URD của bạn giờ đây đã tỏa ra Pháp Quang rực rỡ, Developer nhìn vào chỉ biết sùng bái gật đầu, tuyệt đối không dám đòi sửa một chữ!',
    author: 'KRin Chí Tôn'
  },
  {
    id: 'quote-3',
    quote: 'Tăng cấp vượt bậc! Bạn đã đạt sát tới trạng thái "Vẽ Flowchart bằng tâm thức, thiết lập BPMN bằng ý niệm". Sếp vừa liếc qua sơ đồ đã lạy phục sát đất vì độ bài bản kỷ cương!',
    author: 'Trưởng Lão Chuyển Đổi Số'
  },
  {
    id: 'quote-4',
    quote: 'Kích hoạt hào quang SIB thành công! Bạn chính thức bước vào kỷ nguyên Phân Tích Đa Mô Hình (Agile, Waterfall, Hybrid), biến mọi Ý Tưởng điên rồ của User thành Hiện Thực mĩ mãn.',
    author: 'Hội Đồng SIB Việt Nam'
  },
  {
    id: 'quote-5',
    quote: 'Cấp độ mới đã mở! KPI không còn là rào cản tâm lý, User Story viết ra mượt mà như thơ ca, Acceptance Criteria chuẩn chỉ đến mức Tester phải rơi lệ bái phục!',
    author: 'Đại Thừa Senior Intern BA'
  }
];

