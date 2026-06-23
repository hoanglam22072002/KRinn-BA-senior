import React from 'react';
import { Announcement, BASkill, UserProgress } from '../types';
import { BookOpen, Award, Bell, Shield, ArrowRight, MessageSquare, Flame, CheckCircle } from 'lucide-react';
import SibLogo from './SibLogo';

interface HomeSectionProps {
  announcements: Announcement[];
  skills: BASkill[];
  progress: UserProgress[];
  onNavigate: (tab: string) => void;
}

export default function HomeSection({ announcements, skills, progress, onNavigate }: HomeSectionProps) {
  // Calculate quick stats
  const totalSkills = skills.length;
  const learningSkillsCount = progress.length;
  const completedSkillsCount = progress.filter(p => {
    const skill = skills.find(s => s.id === p.skillId);
    if (!skill) return false;
    return p.completedSteps.length === skill.content.length && skill.content.length > 0;
  }).length;

  const totalVotesCount = skills.reduce((sum, s) => sum + s.votesCount, 0);
  const averageAllRating = totalVotesCount > 0 
    ? (skills.reduce((sum, s) => sum + s.votesSum, 0) / totalVotesCount).toFixed(1)
    : '5.0';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Banner Section */}
      <div className="relative overflow-hidden bg-primary text-white rounded-3xl p-8 md:p-12 shadow-xl border border-emerald-990">
        <div className="absolute inset-0 bg-radial-gradient from-primary-soft/30 to-transparent pointer-events-none" />
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Main content Area */}
          <div className="lg:col-span-8 space-y-4 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-soft/50 border border-primary-accent/30 rounded-full text-xs font-mono font-medium text-emerald-100 uppercase tracking-widest">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" /> Cổng thông tin & Học tập BA thực chiến (KRin SIB)
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight font-display leading-tight bg-gradient-to-r from-white via-emerald-100 to-emerald-300 bg-clip-text text-transparent">
              Senior Intern BA
            </h1>
            <p className="text-emerald-100/95 text-xs md:text-sm leading-relaxed max-w-2xl">
              Nơi xóa nhòa khoảng cách giữa lý thuyết sách giáo khoa và thực hành dự án thực tế. Hệ thống cung cấp lộ trình tinh gọn, giúp các Business Analyst tương lai nắm bắt nhanh mọi mô hình chuyển giao như <strong>Waterfall (Thác nước)</strong>, <strong>Agile / Scrum linh hoạt</strong>, cho tới các mô hình <strong>Hybrid lai thế mạnh</strong>. Bạn sẽ rèn luyện kỹ năng khơi gợi yêu cầu, viết User Stories, quản lý quy trình BPMN, và SQL trực chiến.
            </p>
            <div className="pt-2 flex flex-wrap gap-3.5">
              <button
                onClick={() => onNavigate('skills')}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-450 text-primary font-bold rounded-xl flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-0.5 shadow-lg shadow-emerald-950/30 cursor-pointer"
                id="h-explore-skills-btn"
              >
                Học kỹ năng BA <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('profile')}
                className="px-5 py-3 bg-primary-light border border-emerald-800 hover:bg-primary-soft text-white font-semibold rounded-xl transition-all duration-300 cursor-pointer"
                id="h-my-learning-btn"
              >
                Lộ trình của tôi ({learningSkillsCount})
              </button>
            </div>
          </div>
          
          {/* Large Interactive SIB Logo on Desktop */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center bg-primary-light/40 p-6 rounded-2xl border border-emerald-900/60 shadow-inner md:scale-105">
            <SibLogo size="lg" className="scale-105" showText={false} />
            <div className="text-center mt-3 select-none">
              <span className="text-xs bg-emerald-900/80 text-emerald-300 border border-emerald-800 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                Thương hiệu SIB - KRin
              </span>
              <p className="text-[11px] text-gray-300 italic mt-2">
                "Ý tưởng <span className="text-emerald-400 font-bold">=</span> Thực tế"
              </p>
              <p className="text-[9px] text-emerald-500 mt-1 font-mono">
                Thác nước • Agile • Hybrid Deliveries
              </p>
            </div>
          </div>

        </div>
        
        {/* Subtle decorative elements */}
        <div className="absolute bottom-[-10%] right-[-5%] w-64 h-64 bg-emerald-800/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-[-20%] right-[10%] w-48 h-48 bg-emerald-600/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-primary-tint rounded-xl text-primary">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Kho kỹ năng</p>
            <p className="text-xl font-bold text-gray-800 font-display">{totalSkills} Skills</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Đang chinh phục</p>
            <p className="text-xl font-bold text-gray-800 font-display">{learningSkillsCount} Skills</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Đã hoàn thành</p>
            <p className="text-xl font-bold text-gray-800 font-display">{completedSkillsCount} Skills</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-rose-50 rounded-xl text-rose-600">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium font-sans">Đánh giá chung</p>
            <p className="text-xl font-bold text-gray-800 font-display">{averageAllRating} ★ ({totalVotesCount})</p>
          </div>
        </div>
      </div>

      {/* Core Body: Info + Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 cols: Announcements feed */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-gray-800">Bản Tin & Thông Báo Quan Trọng</h2>
            </div>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
              {announcements.length} tin tức mới nhất
            </span>
          </div>

          <div className="space-y-4">
            {announcements.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-200">
                <Bell className="w-8 h-8 text-gray-350 mx-auto mb-2" />
                <p className="text-gray-500">Chưa có thông báo nào từ Ban quản lý.</p>
              </div>
            ) : (
              announcements.map((ann) => (
                <div
                  key={ann.id}
                  className={`bg-white p-6 rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${
                    ann.type === 'must-read' 
                      ? 'border-l-4 border-l-rose-500 border-gray-100' 
                      : ann.type === 'tip'
                      ? 'border-l-4 border-l-amber-500 border-gray-100'
                      : ann.type === 'course'
                      ? 'border-l-4 border-l-emerald-500 border-gray-100'
                      : 'border-l-4 border-l-primary-accent border-gray-100'
                  }`}
                  id={`ann-card-${ann.id}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                      ann.type === 'must-read'
                        ? 'bg-rose-50 text-rose-700'
                        : ann.type === 'tip'
                        ? 'bg-amber-50 text-amber-700'
                        : ann.type === 'course'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-indigo-50 text-indigo-700'
                    }`}>
                      {ann.type === 'must-read' && '🔥 QUAN TRỌNG'}
                      {ann.type === 'tip' && '💡 BÍ QÔYẾT BA'}
                      {ann.type === 'course' && '📘 BÀI HỌC MỚI'}
                      {ann.type === 'news' && '📰 TIN TỨC'}
                    </span>
                    <span className="text-xs text-gray-400 font-mono">{ann.date}</span>
                  </div>
                  <h3 className="text-base font-bold text-gray-800 mb-2 hover:text-primary transition-colors">
                    {ann.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                    {ann.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right col: Learning tips & Guidelines */}
        <div className="space-y-6">
          <div className="bg-primary-tint/50 border border-primary-tint p-6 rounded-2xl space-y-4">
            <h3 className="font-display font-bold text-primary flex items-center gap-2 text-base">
              <Award className="w-5 h-5 text-primary-accent" /> Lộ Trình SIB Intern
            </h3>
            <p className="text-xs text-primary-light leading-relaxed">
              Để thăng tiến từ một BA tập sự lên người độc lập điều phối nghiệp vụ dự án, hãy tuân theo 3 bước vàng:
            </p>
            
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">1</span>
                <div>
                  <h4 className="text-xs font-semibold text-gray-800">Chọn lọc Skill phù hợp</h4>
                  <p className="text-xxs text-gray-500 leading-snug">Tìm hiểu các kỹ năng cốt lõi hoặc nghiệp vụ kỹ thuật tại thẻ "Skill" và ấn "Học Skill này".</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">2</span>
                <div>
                  <h4 className="text-xs font-semibold text-gray-800">Thực hành & Đo lường</h4>
                  <p className="text-xxs text-gray-500 leading-snug">Theo dõi lộ trình tự học chi tiết tại vùng "Cá nhân", đánh dấu tích hoàn thành từng bài.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">3</span>
                <div>
                  <h4 className="text-xs font-semibold text-gray-800">Vượt qua Trắc nghiệm</h4>
                  <p className="text-xxs text-gray-500 leading-snug">Truy cập "Kiểm tra" để vượt qua các bộ câu hỏi tình huống thực tế của Senior BA biên soạn.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-gray-800">Góp ý định hướng Skill?</h4>
              <p className="text-xs text-gray-500">Bạn muốn SIB cập nhật thêm kỹ năng hoặc chủ đề nào mới?</p>
            </div>
            <p className="text-xs text-primary bg-primary-tint/30 py-2 px-3 rounded-lg font-medium inline-block border border-primary-tint/50">
              Hãy bấm Bình Bình chọn hoặc đề xuất ở tab Skill!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
