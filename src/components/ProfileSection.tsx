import React, { useState } from 'react';
import { 
  BASkill, UserProgress, QuizHistory, CharacterConfig, LessonStep,
  FRAME_PRESETS, getAvatarFrameStyle, calculateUserExp, 
  TU_TIEN_LEVELS, BA_LEVELS 
} from '../types';
import AvatarFrame from './AvatarFrame';
import { 
  CheckCircle2, Circle, BookOpen, AlertCircle, PlayCircle, 
  ChevronRight, Sparkles, Trophy, Calendar, CheckSquare, ListTodo,
  User, Shield, Edit2, Zap, Settings, Award, ChevronLeft, Lock, Trash2, Cpu, Upload
} from 'lucide-react';

interface ProfileSectionProps {
  skills: BASkill[];
  progress: UserProgress[];
  quizHistory: QuizHistory[];
  activeSkillId: string | null;
  onSelectSkillDetail: (skillId: string | null) => void;
  onToggleStepCompleted: (skillId: string, stepId: string) => void;
  onNavigateToQuiz: (skillId: string) => void;
  onNavigateTab: (tab: string) => void;
  character: CharacterConfig;
  onUpdateCharacter: (newChar: CharacterConfig) => void;
}

const TU_TIEN_BADGES = [
  { level: 1, name: 'Linh Căn Thượng Phẩm', desc: 'Có linh căn nghiệp vụ dồi dào từ thuở ban sơ.', icon: '🌱' },
  { level: 3, name: 'Trúc Cơ Kỳ Tài', desc: 'Đắp nền móng thâm hậu về mô hình Waterfall, Agile, Hybrid.', icon: '🛡️' },
  { level: 5, name: 'Nguyên Anh Lão Tổ', desc: 'Thần thông quảng đại, thấu suốt sơ đồ BPMN phức tạp.', icon: '🔮' },
  { level: 8, name: 'Đại Thừa Chí Tôn', desc: 'Vẽ Flowchart bằng tâm thức, sếp thấy lạy phục bài bản.', icon: '☄️' },
  { level: 11, name: 'Thượng Tiên BA', desc: 'Tiên nhân đỉnh phong, đệ nhất Senior Intern BA chân chính.', icon: '🌌' },
];

const BA_BADGES = [
  { level: 1, name: 'Chiến Thần Chạy Vặt', desc: 'Chuyên gia pha trà, in tài liệu cuộc họp thần sầu.', icon: '☕' },
  { level: 3, name: 'Chiến Sĩ Sinh Tồn', desc: 'Sống sót dẻo dai kiên cường với hỗ trợ 50K/ngày.', icon: '🚲' },
  { level: 5, name: 'Kiến Trúc Sư Tập Sự', desc: 'Vẽ Use Case mượt mà lắt léo, DEV nhìn thấu hiểu.', icon: '📄' },
  { level: 7, name: 'Khắc Tinh Scrum Master', desc: 'Làm chủ User Story, thét ra lửa trong buổi Planning.', icon: '🌟' },
  { level: 8, name: 'Chúa Tể Intern BA', desc: 'Cân cả vũ trụ Sprint, đỉnh cao vô đối không tì vết.', icon: '👑' },
];

export default function ProfileSection({
  skills,
  progress,
  quizHistory,
  activeSkillId,
  onSelectSkillDetail,
  onToggleStepCompleted,
  onNavigateToQuiz,
  onNavigateTab,
  character,
  onUpdateCharacter
}: ProfileSectionProps) {
  // Enrolled skills context list
  const enrolledSkills = skills.filter((s) => progress.some((p) => p.skillId === s.id));
  const currentActiveSkill = enrolledSkills.find((s) => s.id === activeSkillId) || enrolledSkills[0];

  // Active sub tab inside profile
  const [profileTab, setProfileTab] = useState<'character' | 'skills'>(activeSkillId ? 'skills' : 'character');

  // Selected step lesson inside the reading area template
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);

  // Helper inside checklist
  const isStepChecked = (skillId: string, stepId: string) => {
    const p = progress.find((item) => item.skillId === skillId);
    return p ? p.completedSteps.includes(stepId) : false;
  };

  const getPercentOfSkill = (skill: BASkill) => {
    const p = progress.find((item) => item.skillId === skill.id);
    if (!p || skill.content.length === 0) return 0;
    return Math.round((p.completedSteps.length / skill.content.length) * 100);
  };

  // Determine active step of visual lesson
  const activeStep = currentActiveSkill?.content.find(
    (step) => step.id === selectedStepId
  ) || currentActiveSkill?.content[0];

  // Calculate experience detail from global progression utils
  const { 
    totalExp, level, currentLevelMinExp, nextLevelMinExp, 
    progressExp, totalExpForNextLevel, progressPercentage, isMaxLevel 
  } = calculateUserExp(progress, quizHistory, skills);

  const frameStyle = getAvatarFrameStyle(level);
  
  const userRank = character.pathType === 'tu_tien' 
    ? (TU_TIEN_LEVELS[Math.min(level - 1, TU_TIEN_LEVELS.length - 1)] || 'Phàm nhân')
    : (BA_LEVELS[Math.min(level - 1, BA_LEVELS.length - 1)] || 'Intern BA lỏd');

  // Handlers for automatic synchronization
  const handleUpdateName = (val: string) => {
    onUpdateCharacter({ ...character, name: val || 'Đạo Sĩ BA' });
  };

  const handleSelectFrame = (frameId: string) => {
    onUpdateCharacter({ ...character, frameId });
  };

  const handleSelectPath = (path: 'tu_tien' | 'ba') => {
    onUpdateCharacter({ ...character, pathType: path });
  };

  const handleSelectGender = (gender: 'nam' | 'nu' | 'agile_ba' | 'khac') => {
    onUpdateCharacter({ ...character, gender });
  };

  const badgesToDisplay = character.pathType === 'tu_tien' ? TU_TIEN_BADGES : BA_BADGES;

  return (
    <div className="space-y-6 animate-fade-in text-gray-850">
      
      {/* Overview Stat Widgets & Greeting Banner */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/50 px-2 py-0.5 rounded-full uppercase font-mono">
              Danh Tính Xác Lập
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <h2 className="text-xl font-bold font-display text-primary mt-1 flex items-center gap-2">
            Chào Mừng, {character.name}!
          </h2>
          <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
            Đường dài vạn dặm khởi đầu từ những Sprint ban sơ. Hãy chỉnh trang pháp phục và mài giũa nghiệp vụ.
          </p>
        </div>

        {/* Aggregate Stats */}
        <div className="flex flex-wrap gap-4 w-full md:w-auto">
          <div className="bg-[#1D2E28]/5 px-4 py-2.5 rounded-2xl border border-[#1D2E28]/10 flex flex-col items-center justify-center min-w-[95px] flex-grow md:flex-grow-0">
            <span className="text-[10px] text-gray-400 uppercase font-bold font-mono">Đang học</span>
            <span className="text-base font-extrabold text-primary font-display">{enrolledSkills.length} Khóa</span>
          </div>
          <div className="bg-emerald-50 px-4 py-2.5 rounded-2xl border border-emerald-100 flex flex-col items-center justify-center min-w-[95px] flex-grow md:flex-grow-0">
            <span className="text-[10px] text-emerald-800 uppercase font-bold font-mono">Kiểm tra</span>
            <span className="text-base font-extrabold text-emerald-800 font-display">{quizHistory.length} Ải</span>
          </div>
          <div className="bg-amber-50 px-4 py-2.5 rounded-2xl border border-amber-100 flex flex-col items-center justify-center min-w-[95px] flex-grow md:flex-grow-0">
            <span className="text-[10px] text-amber-800 uppercase font-bold font-mono">Tu vi EXP</span>
            <span className="text-base font-extrabold text-amber-800 font-display">{totalExp} xp</span>
          </div>
        </div>
      </div>

      {/* Double tab header design */}
      <div className="flex bg-white p-1 rounded-2xl border border-gray-150/80 shadow-xs">
        <button
          onClick={() => setProfileTab('character')}
          className={`flex-1 py-3 text-center font-display text-xs md:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-[1.01] cursor-pointer ${
            profileTab === 'character' 
              ? 'bg-[#1D2E28] text-white shadow-sm' 
              : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50/50'
          }`}
          id="p-subtab-character"
        >
          👤 Pháp Thể & Nhân vật
        </button>
        <button
          onClick={() => setProfileTab('skills')}
          className={`flex-1 py-3 text-center font-display text-xs md:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-[1.01] cursor-pointer ${
            profileTab === 'skills' 
              ? 'bg-[#1D2E28] text-white shadow-sm' 
              : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50/50'
          }`}
          id="p-subtab-skills"
        >
          📚 Sách Học & Tiến Độ
        </button>
      </div>

      {/* TAB 1: CHARACTER CUSTOMIZATION & DASHBOARD PANEL */}
      {profileTab === 'character' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in pb-12">
          
          {/* Left Column: Big visual character widget (lg-span 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Visual Persona Display */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  character.pathType === 'tu_tien' 
                    ? 'bg-purple-50 text-purple-700 border-purple-200' 
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {character.pathType === 'tu_tien' ? 'Hệ Tu Tiên' : 'Hệ Thực Chiến BA'}
                </span>
              </div>

              {/* Glowing decorative frame on avatar container */}
              <div className="my-6 relative inline-block">
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-400 to-emerald-400 rounded-full blur-xl opacity-20 animate-pulse" />
                <div className="relative z-10">
                  <AvatarFrame character={character} size="lg" />
                </div>
                
                {/* Level Tag absolute */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-[#121F1A] font-black text-xs px-3.5 py-1 rounded-full border-2 border-white shadow-md z-30 select-none">
                  Cấp {level}
                </div>
              </div>

              <div className="space-y-1 mt-4">
                <h3 className="text-xl font-black font-display text-gray-900">{character.name}</h3>
                <p className="text-sm font-semibold text-emerald-700 font-mono tracking-wide">{userRank}</p>
                <p className="text-xxs text-gray-400 font-sans">
                  Pháp bảo hộ thân: {getAvatarFrameStyle(level).label} ({character.gender === 'nam' ? 'Nam đạo hữu' : character.gender === 'nu' ? 'Nữ đạo hữu' : character.gender === 'agile_ba' ? 'Thần Thể Đa Mô Hình' : 'Linh Hồn Phân Tích'})
                </p>
              </div>

              {/* Progress Slider Line toward next level */}
              <div className="mt-8 space-y-2 border-t border-gray-50 pt-5 text-left">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono font-bold text-gray-500">Mốc kinh điển: {progressExp} / {isMaxLevel ? 'MAX' : totalExpForNextLevel} EXP</span>
                  <span className="font-bold text-emerald-600 font-mono">{isMaxLevel ? 'Hoàn mỹ' : `${progressPercentage}%`}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden border border-gray-200/50 p-0.5">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-yellow-400 transition-all duration-300"
                    style={{ width: `${isMaxLevel ? 100 : progressPercentage}%` }}
                  />
                </div>
                {!isMaxLevel && (
                  <p className="text-[10px] text-gray-500 text-center italic mt-1 bg-yellow-50/50 py-1 rounded-lg border border-yellow-100/30">
                    Cần tiếp tục hoàn thành thêm {totalExpForNextLevel - progressExp} EXP để thành công đột phá cảnh giới tiếp theo!
                  </p>
                )}
              </div>
            </div>

            {/* Badges rack shelf container */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest font-display flex items-center gap-1.5 border-b border-gray-50 pb-2">
                <Award className="w-4 h-4 text-emerald-600" /> Kỷ Vật & Huy Chương Tông Môn
              </h4>
              <div className="space-y-3">
                {badgesToDisplay.map((bdg, idx) => {
                  const isUnlocked = level >= bdg.level;
                  return (
                    <div 
                      key={idx}
                      className={`p-3 rounded-2xl border transition-all flex items-center gap-3 ${
                        isUnlocked 
                          ? 'bg-gradient-to-r from-white to-amber-50/20 border-amber-200/60 shadow-xs' 
                          : 'bg-gray-50/60 border-gray-100 opacity-60'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                        isUnlocked ? 'bg-amber-100/70 border border-amber-200' : 'bg-gray-200 text-gray-400'
                      }`}>
                        {isUnlocked ? bdg.icon : <Lock className="w-4 h-4 text-gray-400" />}
                      </div>
                      <div className="min-w-0 flex-grow">
                        <div className="flex items-center gap-1.5">
                          <p className={`text-xs font-bold leading-none ${isUnlocked ? 'text-gray-900' : 'text-gray-400'}`}>
                            {bdg.name}
                          </p>
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full leading-none shrink-0 ${
                            isUnlocked ? 'bg-amber-100 text-amber-800' : 'bg-gray-200 text-gray-500'
                          }`}>
                            Lvl {bdg.level}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-1 line-clamp-1 italic">{bdg.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Column: Character Customizer Panel Forms (lg-span 7) */}
          <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold font-display text-primary flex items-center gap-2">
                Bảng Thiết Lập Nhân Vật
              </h3>
              <p className="text-xs text-gray-500">
                Hiệu chỉnh danh xưng, lựa chọn linh cốt giới tính và quyết định hệ thống đạo hữu học tập để nhận tước vị ứng tuyển phù hợp.
              </p>
            </div>

            {/* Form Section 1: Character Name */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">NAME / Danh xưng cá nhân:</label>
              <div className="relative rounded-2xl shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  maxLength={25}
                  value={character.name}
                  onChange={(e) => handleUpdateName(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 text-sm border border-gray-250 rounded-2xl focus:ring-1 focus:ring-primary focus:border-primary transition-colors focus:outline-none bg-gray-50/50"
                  placeholder="Nhập tên nhân vật..."
                  id="char-name-input"
                />
              </div>
              <p className="text-[10px] text-gray-400">Được hiển thị trực quan lên thanh tiêu đề chung và vinh danh thăng bậc liên tục.</p>
            </div>

            {/* Form Section 2: Level System Style Selection */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">HỆ THỐNG DANH HIỆU (Rank Type):</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Variant 1: Tu tiên style */}
                <button
                  onClick={() => handleSelectPath('tu_tien')}
                  className={`p-4 rounded-2xl border text-left h-auto transition-all flex flex-col gap-1.5 relative overflow-hidden cursor-pointer ${
                    character.pathType === 'tu_tien' 
                      ? 'border-purple-400 bg-purple-50/30 ring-2 ring-purple-100' 
                      : 'border-gray-200 hover:bg-gray-50/50'
                  }`}
                  id="path-selector-tutien"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🌌</span>
                    <span className="text-xs font-bold text-purple-700 font-display">Hành trình Tu Tiên</span>
                  </div>
                  <p className="text-[10px] text-gray-500 leading-relaxed mt-1">
                    Con đường bí truyền vượt qua các cảnh giới huyền huyễn kinh điển từ Phàm Nhân lên tới cảnh giới vĩ đại <strong>Senior Intern BA Tiên Nhân</strong>.
                  </p>
                  {character.pathType === 'tu_tien' && (
                    <div className="absolute bottom-2 right-2 text-purple-500 font-extrabold text-xs">✓ Đang chọn</div>
                  )}
                </button>

                {/* Variant 2: Real business Corporate style */}
                <button
                  onClick={() => handleSelectPath('ba')}
                  className={`p-4 rounded-2xl border text-left h-auto transition-all flex flex-col gap-1.5 relative overflow-hidden cursor-pointer ${
                    character.pathType === 'ba' 
                      ? 'border-emerald-400 bg-emerald-50/30 ring-2 ring-emerald-100' 
                      : 'border-gray-200 hover:bg-gray-50/50'
                  }`}
                  id="path-selector-ba"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">💼</span>
                    <span className="text-xs font-bold text-emerald-700 font-display">Con đường BA thực tế</span>
                  </div>
                  <p className="text-[10px] text-gray-500 leading-relaxed mt-1">
                    Lộ trình công sở thực chiến khốc liệt bắt đầu từ kiếp nạn <strong>Intern BA lỏd</strong> không phụ cấp, tiến lên bậc cuối <strong>Chúa tể Intern BA</strong>.
                  </p>
                  {character.pathType === 'ba' && (
                    <div className="absolute bottom-2 right-2 text-emerald-500 font-extrabold text-xs">✓ Đang chọn</div>
                  )}
                </button>
                
              </div>
            </div>

            {/* Form Section 3: Character Gender */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">GENDER INDEPENDENT / Giới tính pháp thể:</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {([
                  { id: 'nam', label: 'Nam đạo hữu', icon: '👦' },
                  { id: 'nu', label: 'Nữ đạo hữu', icon: '👧' },
                  { id: 'agile_ba', label: 'Đa Mô Hình BA', icon: '⚡' },
                  { id: 'khac', label: 'BA Lai Dev', icon: '🥷' },
                ] as const).map((gnd) => {
                  const isSel = character.gender === gnd.id;
                  return (
                    <button
                      key={gnd.id}
                      onClick={() => handleSelectGender(gnd.id)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold h-auto text-center flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                        isSel 
                          ? 'bg-primary text-emerald-300 border-primary shadow-sm' 
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                      id={`gender-select-${gnd.id}`}
                    >
                      <span className="text-base">{gnd.icon}</span>
                      <span className="scale-90 font-sans">{gnd.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form Section 4: Frame selection grid & Custom Avatar Upload */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-150 pb-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">AVATAR / Ảnh cá nhân:</label>
                  <p className="text-[10px] text-gray-400">Tải ảnh đại diện riêng của bạn (nếu có, hoặc dùng đồ họa mặc định).</p>
                </div>
                
                {/* Custom File Upload Input */}
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="custom-avatar-upload"
                    className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200/50 cursor-pointer transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5" /> Tải ảnh lên
                  </label>
                  <input
                    type="file"
                    id="custom-avatar-upload"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          const base64String = event.target?.result as string;
                          onUpdateCharacter({
                            ...character,
                            customAvatarData: base64String
                          });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />

                  {character.customAvatarData && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateCharacter({
                          ...character,
                          customAvatarData: undefined
                        });
                      }}
                      className="px-2.5 py-1.5 hover:bg-red-50 text-red-600 hover:text-red-700 text-xs font-semibold rounded-xl border border-transparent hover:border-red-100 transition-all flex items-center gap-1"
                      title="Xóa ảnh tải lên, sử dụng lại đồ họa mặc định"
                      id="remove-custom-avatar-btn"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Xóa ảnh
                    </button>
                  )}
                </div>
              </div>

              {/* Grid of Custom Selectable Frames */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">KHUNG HÀO QUANG / Cổ Khung Đặc Biệt:</label>
                  <p className="text-[10px] text-gray-400">Chọn 1 trong 5 Mẫu Thần Khung khảm hào quang rực rỡ cực phẩm:</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {FRAME_PRESETS.map((frame) => {
                    const isSelected = (character.frameId || 'frame-angel-emerald') === frame.id;
                    const charWithMockFrame: CharacterConfig = {
                      ...character,
                      frameId: frame.id
                    };
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => handleSelectFrame(frame.id)}
                        className={`p-3 rounded-2xl flex flex-col items-center justify-between text-center transition-all cursor-pointer border ${
                          isSelected 
                            ? 'bg-emerald-50/45 border-emerald-500 shadow-md ring-1 ring-emerald-300' 
                            : 'bg-white border-gray-150 hover:bg-gray-50/50 hover:scale-103'
                        }`}
                        title={frame.description}
                        id={`frame-preset-btn-${frame.id}`}
                      >
                        {/* Miniature Preview of Character avatar in this specific frame style */}
                        <div className="scale-75 my-1 shrink-0 flex items-center justify-center">
                          <AvatarFrame character={charWithMockFrame} size="sm" />
                        </div>

                        {/* Name and description in simple styling */}
                        <div className="mt-2 space-y-0.5">
                          <p className={`text-xs font-black tracking-tight leading-tight ${isSelected ? 'text-emerald-800' : 'text-gray-700'}`}>
                            {frame.name}
                          </p>
                          <p className="text-[9px] text-gray-400 leading-tight">
                            Hào quang {frame.leftWing} {frame.rightWing}
                          </p>
                        </div>

                        {isSelected ? (
                          <div className="mt-2 bg-emerald-500 text-white font-bold text-[9px] px-2.5 py-0.5 rounded-full flex items-center justify-center gap-0.5 animate-pulse">
                            ✓ Đang Khảm
                          </div>
                        ) : (
                          <div className="mt-2 bg-gray-50 hover:bg-gray-100 text-gray-500 font-semibold text-[9px] px-2.5 py-0.5 rounded-full flex items-center justify-center">
                            Chọn Khung
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Displaying selected frame full description details */}
                {(() => {
                  const selFrame = FRAME_PRESETS.find(f => f.id === (character.frameId || 'frame-angel-emerald')) || FRAME_PRESETS[0];
                  return (
                    <div className="p-3 bg-gradient-to-r from-emerald-50/30 to-teal-50/30 rounded-xl border border-emerald-100 flex items-start gap-2.5 text-xs text-emerald-800 animate-fade-in mt-2">
                      <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold text-emerald-950">
                          Chi Tiết Nhận Diện: <span className="font-display font-black text-emerald-700">{selFrame.name}</span>
                        </p>
                        <p className="text-[11px] text-emerald-800/90 leading-relaxed mt-0.5">
                          {selFrame.description}
                        </p>
                      </div>
                    </div>
                  );
                })()}

              </div>

              {/* Explanation of absolute Frame design details */}
              <div className="bg-amber-50/40 p-3.5 rounded-xl border border-amber-100 flex items-start gap-2 text-xs text-amber-800 leading-relaxed">
                <span>🛡️</span>
                <div>
                  <p className="font-bold text-amber-900">Thiết Kế Đột Phá Khung Huyền Thoại:</p>
                  <p className="mt-0.5 text-[11px] text-amber-800/90 leading-relaxed">
                    Bạn được tự do lựa chọn <strong>bất kỳ Khung danh vọng nào</strong> phù hợp với phong thái học tập của mình. Toàn bộ hào quang, đôi cánh thiên sứ hay lửa rồng ma pháp sẽ ôm trọn <strong>ảnh cá nhân tải lên</strong> hoặc đồ họa mẫu một cách hoàn mỹ nhất! Đổi Khung mọi lúc hoàn toàn miễn phí.
                  </p>
                </div>
              </div>
            </div>

            {/* Helpful tips container */}
            <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100 flex items-start gap-2.5 text-xs text-gray-500 leading-relaxed">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-gray-700">Mẹo nâng cảnh giới cực nhanh:</p>
                <p className="mt-0.5">Hoàn thành học mỗi Lesson Step của từng Skill sẽ đem lại <span className="font-bold text-emerald-700">+10 EXP</span>. Vượt ải kiểm tra trắc nghiệm thành tích xuất sắc (&gt;80 điểm) sẽ đem lại tài nguyên khổng lồ <span className="font-bold text-[#b45309]">+100 EXP</span>!</p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: ORIGINAL SKILLS & CHECKLISTS OR OUTLINE PANEL */}
      {profileTab === 'skills' && (
        <>
          {enrolledSkills.length === 0 ? (
            // Empty placeholder for learning schedule
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-gray-200 p-8 space-y-4">
              <ListTodo className="w-12 h-12 text-gray-300 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-gray-700">Lộ trình học tập của bạn đang trống</h3>
                <p className="text-xs text-gray-400 max-w-md mx-auto">
                  Bạn chưa đăng ký bất kỳ kỹ năng nào. Hãy ghé qua thẻ "Skill" để tìm những chủ đề phù hợp và nhấn "Bắt đầu học" để bắt đầu tích lũy kinh nghiệm thăng chức.
                </p>
              </div>
              <button
                onClick={() => onNavigateTab('skills')}
                className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
                id="p-go-to-skills-btn-tab"
              >
                Khám phá Kho Skill ngay
              </button>
            </div>
          ) : (
            /* Split layout: Enrolled skills navigation list & detailed interactive document reader */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in pb-12">
              
              {/* Left Column: Enrolled skills checklist selection with percentages (lg-span 4) */}
              <div className="lg:col-span-4 space-y-4">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest font-display">Kỹ năng đang ghi danh</h3>
                <div className="space-y-3">
                  {enrolledSkills.map((skill) => {
                    const percent = getPercentOfSkill(skill);
                    const isActive = currentActiveSkill?.id === skill.id;

                    return (
                      <button
                        key={skill.id}
                        onClick={() => {
                          onSelectSkillDetail(skill.id);
                          setSelectedStepId(null); // Reset active step to step 1
                        }}
                        className={`w-full p-4 h-auto text-left rounded-2xl transition-all border flex flex-col gap-2.5 cursor-pointer ${
                          isActive
                            ? 'bg-primary text-white border-primary shadow-md transform translate-x-1'
                            : 'bg-white text-gray-800 border-gray-100 hover:border-gray-250 hover:bg-gray-50/50'
                        }`}
                        id={`p-skill-selector-${skill.id}`}
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className={`text-[9px] px-2 py-0.5 rounded-md font-bold leading-none shrink-0 ${
                            isActive ? 'bg-[#21352E] text-emerald-300' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {skill.category}
                          </span>
                          <span className="text-[10px] font-mono leading-none">{percent}%</span>
                        </div>

                        <h4 className="text-xs font-bold font-sans line-clamp-1">{skill.title}</h4>

                        {/* Progress slider bar container */}
                        <div className="w-full bg-gray-200/50 rounded-full h-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isActive ? 'bg-emerald-400' : 'bg-primary'
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Test History widget */}
                {quizHistory.length > 0 && (
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider font-display flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-amber-500" /> Lịch sử làm trắc nghiệm
                    </h3>
                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                      {quizHistory.map((hist) => {
                        const isPassed = hist.score >= 50;
                        return (
                          <div
                            key={hist.id}
                            className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between text-xs"
                          >
                            <div className="space-y-0.5">
                              <p className="font-semibold text-gray-800 line-clamp-1">{hist.skillTitle}</p>
                              <p className="text-xxs text-gray-400 font-mono">{hist.date}</p>
                            </div>
                            <div className="text-right">
                              <span className={`font-mono font-bold font-sm ${isPassed ? 'text-emerald-700' : 'text-red-600'}`}>
                                {hist.score}%
                              </span>
                              <p className="text-xxs text-gray-450 text-[10px]">({hist.correctAnswersCount}/{hist.totalQuestions} đúng)</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Active Lesson Reader Area (lg-span 8) */}
              <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-6">
                {currentActiveSkill ? (
                  <>
                    {/* Skill Detail Header */}
                    <div className="border-b border-gray-100 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-primary uppercase bg-[#1D2E28]/5 px-2.5 py-0.5 rounded-md">
                            {currentActiveSkill.category}
                          </span>
                        </div>
                        <h2 className="text-lg md:text-xl font-bold font-display text-gray-850">
                          {currentActiveSkill.title}
                        </h2>
                      </div>

                      {/* Launch Quiz module shortcut action button */}
                      <button
                        onClick={() => onNavigateToQuiz(currentActiveSkill.id)}
                        className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-primary font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                        id={`p-take-quiz-action-${currentActiveSkill.id}`}
                      >
                        <Sparkles className="w-4 h-4 text-primary fill-none shrink-0" /> Chinh phục trắc nghiệm (+100 EXP)
                      </button>
                    </div>

                    {/* Checklists layout and body viewer */}
                    {currentActiveSkill.content.length === 0 ? (
                      <div className="text-center py-12 text-gray-500 space-y-2">
                        <AlertCircle className="w-8 h-8 text-gray-300 mx-auto" />
                        <p className="text-sm font-semibold">Bài học sắp ra mắt!</p>
                        <p className="text-xs text-gray-400">Admin chưa bổ sung sườn chương trình học thuyết này.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[400px]">
                        
                        {/* Outline Outline Left panel list (md-4/12) */}
                        <div className="md:col-span-4 border-r border-gray-100 md:pr-4 space-y-2">
                          <p className="text-xxs font-bold text-gray-400 uppercase tracking-wider mb-2.5">Nội dung sườn khóa:</p>
                          <div className="space-y-1">
                            {currentActiveSkill.content.map((step, idx) => {
                              const isDone = isStepChecked(currentActiveSkill.id, step.id);
                              const isCurrentReading = activeStep?.id === step.id;

                              return (
                                <div
                                  key={step.id}
                                  className={`w-full group flex items-start gap-2 p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                                    isCurrentReading 
                                      ? 'bg-[#1D2E28]/5 border border-[#1D2E28]/10 text-[#1D2E28]' 
                                      : 'hover:bg-gray-50 border border-transparent'
                                  }`}
                                  onClick={() => setSelectedStepId(step.id)}
                                  id={`p-lesson-step-btn-${step.id}`}
                                >
                                  {/* Step Done Checkbox check */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onToggleStepCompleted(currentActiveSkill.id, step.id);
                                    }}
                                    className="mt-0.5 flex-shrink-0 text-[#1D2E28] hover:scale-115 transition-transform cursor-pointer"
                                    id={`p-check-step-${step.id}`}
                                  >
                                    {isDone ? (
                                      <CheckSquare className="w-4 h-4 text-emerald-600 fill-emerald-50" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-gray-300 hover:text-primary" />
                                    )}
                                  </button>

                                  <div className="space-y-0.5 min-w-0">
                                    <p className="text-[9px] font-bold text-gray-400 leading-none">Bài {idx + 1}</p>
                                    <p className="text-xs font-semibold line-clamp-2 leading-snug">
                                      {step.title}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Core reader view pane segment (md-8/12) */}
                        <div className="md:col-span-8 flex flex-col justify-between space-y-6">
                          {activeStep ? (
                            <>
                              <div className="space-y-4">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-100/60 px-2 py-0.5 rounded">
                                  Học tập tích lũy +10 EXP
                                </span>
                                <h3 className="text-base font-bold font-display text-gray-800 border-b border-gray-50 pb-2">
                                  {activeStep.title}
                                </h3>
                                <div className="text-xs font-sans text-gray-600 leading-relaxed space-y-3 whitespace-pre-wrap">
                                  {activeStep.body}
                                </div>
                              </div>

                              <div className="bg-[#1D2E28]/5 border border-[#1D2E28]/10 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-6">
                                <div>
                                  <p className="text-xs font-bold text-primary">Bạn đã hoàn tất bài học này?</p>
                                  <p className="text-[10px] text-gray-400">Đánh dấu để theo dõi tiến trình và tích lũy EXP.</p>
                                </div>

                                <button
                                  onClick={() => onToggleStepCompleted(currentActiveSkill.id, activeStep.id)}
                                  className={`px-4 py-2 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                                    isStepChecked(currentActiveSkill.id, activeStep.id)
                                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                      : 'bg-primary hover:bg-[#1C3029] text-white'
                                  }`}
                                  id={`p-toggle-completion-big-${activeStep.id}`}
                                >
                                  {isStepChecked(currentActiveSkill.id, activeStep.id) ? (
                                    <>
                                      <CheckSquare className="w-4 h-4 stroke-[3px]" /> Nhật ký học hoàn tất
                                    </>
                                  ) : (
                                    <>
                                      <Circle className="w-4 h-4" /> Đánh dấu hoàn thành
                                    </>
                                  )}
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="text-center py-20 text-gray-400">
                              <PlayCircle className="w-10 h-10 mx-auto mb-2" />
                              <p className="text-sm font-semibold">Chọn một đề mục bài học từ cột bên trái.</p>
                            </div>
                          )}
                        </div>

                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-20 text-gray-450">
                    <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold">Kỹ năng chưa tải về</p>
                    <p className="text-xs text-gray-400">Chọn kỹ năng phía bên trái để phân tích.</p>
                  </div>
                )}
              </div>

            </div>
          )}
        </>
      )}

    </div>
  );
}
