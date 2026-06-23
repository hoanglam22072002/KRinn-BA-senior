import React, { useState } from 'react';
import { BASkill, UserProgress } from '../types';
import { Search, Star, BookOpen, HelpCircle, Check, Award, PlusCircle, ArrowUpRight } from 'lucide-react';

interface SkillsSectionProps {
  skills: BASkill[];
  progress: UserProgress[];
  onEnrollSkill: (skillId: string) => void;
  onVoteSkill: (skillId: string, rating: number) => void;
  onSelectSkillDetail: (skillId: string) => void;
}

export default function SkillsSection({
  skills,
  progress,
  onEnrollSkill,
  onVoteSkill,
  onSelectSkillDetail,
}: SkillsSectionProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [hoveredStars, setHoveredStars] = useState<{ [skillId: string]: number }>({});

  // Extract unique categories
  const categories = ['All', ...Array.from(new Set(skills.map((s) => s.category)))];

  // Filter skills
  const filteredSkills = skills.filter((skill) => {
    const matchesSearch =
      skill.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      skill.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || skill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getEnrollmentProgress = (skillId: string) => {
    const p = progress.find((item) => item.skillId === skillId);
    if (!p) return null;
    
    const skill = skills.find((s) => s.id === skillId);
    if (!skill || skill.content.length === 0) return 0;
    
    return Math.round((p.completedSteps.length / skill.content.length) * 100);
  };

  return (
    <div className="space-y-6 animate-fade-in text-gray-800">
      {/* Search Header and filters */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-display text-primary flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-700" /> Hệ thống Kỹ năng BA thực chiến
            </h2>
            <p className="text-xs text-gray-500">
              Tìm kiếm các kỹ năng cần thiết cho hành trình từ Intern lên Senior BA. Hãy bình chọn cho kỹ năng giúp ích bạn nhất!
            </p>
          </div>
          
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm tên skill, nội dung..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              id="skill-search-input"
            />
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-50">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                selectedCategory === cat
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
              }`}
            >
              {cat === 'All' ? 'Tất cả ({count})'.replace('{count}', skills.length.toString()) : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of skill cards */}
      {filteredSkills.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-600">Không tìm thấy kỹ năng phù hợp</h3>
          <p className="text-xs text-gray-400 mt-1">Hãy thử sử dụng từ khóa tìm kiếm hoặc danh mục khác.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((skill) => {
            const enrollProgress = getEnrollmentProgress(skill.id);
            const isEnrolled = enrollProgress !== null;
            const currentRating = skill.averageRating || 5;

            return (
              <div
                key={skill.id}
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group justify-between"
                id={`skill-card-${skill.id}`}
              >
                {/* Visual Accent top of card */}
                <div className="h-2 bg-primary" />
                
                <div className="p-6 flex-grow space-y-4">
                  {/* Category & Ratings row */}
                  <div className="flex items-center justify-between">
                    <span className="text-xxs font-mono uppercase bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                      {skill.category}
                    </span>
                    
                    {/* Compact rating display */}
                    <div className="flex items-center gap-1.5 text-amber-500 bg-amber-50/50 px-2 py-0.5 rounded-md">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span className="text-xs font-bold">{currentRating.toFixed(1)}</span>
                      <span className="text-xxs text-gray-400">({skill.votesCount})</span>
                    </div>
                  </div>

                  {/* Title & Desc */}
                  <div>
                    <h3 className="font-display font-bold text-gray-800 text-base group-hover:text-primary transition-colors line-clamp-1">
                      {skill.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1.5 leading-relaxed line-clamp-3 h-14">
                      {skill.description}
                    </p>
                  </div>

                  {/* Lessons and Quizzes quick status indicators */}
                  <div className="flex items-center gap-4 text-xs text-gray-400 font-mono py-1">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-gray-400" />
                      {skill.content.length} bài học
                    </span>
                    <span className="flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-gray-400" />
                      {skill.quizzes.length} câu trắc nghiệm
                    </span>
                  </div>

                  {/* Rate this skill panel (interactive voting) */}
                  <div className="pt-2.5 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-xxs text-gray-400 font-medium">Bình chọn đánh giá:</span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((starValue) => {
                        const isHovered = (hoveredStars[skill.id] || 0) >= starValue;
                        const isSelectedByAverage = Math.round(currentRating) >= starValue;
                        const isFilled = isHovered || (!hoveredStars[skill.id] && isSelectedByAverage);

                        return (
                          <button
                            key={starValue}
                            onMouseEnter={() => setHoveredStars(prev => ({ ...prev, [skill.id]: starValue }))}
                            onMouseLeave={() => setHoveredStars(prev => ({ ...prev, [skill.id]: 0 }))}
                            onClick={() => onVoteSkill(skill.id, starValue)}
                            className="p-0.5 hover:scale-125 transition-transform"
                            title={`Đánh giá ${starValue} sao`}
                            id={`vote-btn-${skill.id}-${starValue}`}
                          >
                            <Star
                              className={`w-3.5 h-3.5 transition-colors ${
                                isFilled
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-gray-200'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Footer interactive banner */}
                <div className="border-t border-gray-100 p-4 bg-gray-50/50 flex items-center gap-3">
                  {isEnrolled ? (
                    // Currently Enrolled
                    <div className="w-full flex items-center justify-between">
                      <div className="text-left">
                        <span className="text-xxs text-emerald-700 font-semibold flex items-center gap-0.5">
                          <Check className="w-3 h-3 stroke-[3px]" /> ĐÃ CHỌN HỌC
                        </span>
                        <div className="text-xxs text-gray-500 font-medium font-mono mt-0.5">
                          Tiến độ học tập: {enrollProgress}%
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectSkillDetail(skill.id)}
                        className="px-3.5 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary hover:text-primary-hover font-medium text-xs rounded-lg transition-all flex items-center gap-1"
                        id={`view-detail-btn-${skill.id}`}
                      >
                        Vào học <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    // Unenrolled
                    <>
                      <button
                        onClick={() => {
                          onEnrollSkill(skill.id);
                          // Automatically open detail screen right after enrolling to get started
                          onSelectSkillDetail(skill.id);
                        }}
                        className="w-full py-2 bg-primary hover:bg-primary-hover text-white font-medium text-xs rounded-xl transition-all duration-300 flex items-center justify-center gap-2"
                        id={`enroll-btn-${skill.id}`}
                      >
                        <PlusCircle className="w-4 h-4 text-emerald-400" /> Chọn học skill này
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
