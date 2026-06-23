import React, { useState } from 'react';
import { BASkill, Announcement, LessonStep, QuizQuestion, LevelUpQuote } from '../types';
import { 
  Plus, Edit2, Trash2, BookOpen, Bell, Save, X, RefreshCw, 
  HelpCircle, ChevronDown, ChevronUp, AlertCircle, FileText, Sparkles 
} from 'lucide-react';

interface AdminSectionProps {
  skills: BASkill[];
  announcements: Announcement[];
  levelUpQuotes?: LevelUpQuote[]; // optional fallback if undefined
  onUpdateSkills: (newSkills: BASkill[]) => void;
  onUpdateAnnouncements: (newAnns: Announcement[]) => void;
  onUpdateLevelUpQuotes?: (newQuotes: LevelUpQuote[]) => void;
  onResetToDefaults: () => void;
}

export default function AdminSection({
  skills,
  announcements,
  levelUpQuotes = [],
  onUpdateSkills,
  onUpdateAnnouncements,
  onUpdateLevelUpQuotes,
  onResetToDefaults,
}: AdminSectionProps) {
  // Navigation inside Admin Panel
  const [adminTab, setAdminTab] = useState<'skills' | 'announcements' | 'popups'>('skills');

  // Skill Editor State
  const [editingSkill, setEditingSkill] = useState<BASkill | null>(null);
  const [isCreatingNewSkill, setIsCreatingNewSkill] = useState(false);

  // Announcement Editor State
  const [editingAnn, setEditingAnn] = useState<Announcement | null>(null);
  const [isCreatingNewAnn, setIsCreatingNewAnn] = useState(false);

  // Level Up Quotes Editor State
  const [editingQuote, setEditingQuote] = useState<LevelUpQuote | null>(null);
  const [isCreatingNewQuote, setIsCreatingNewQuote] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  const [quoteAuthor, setQuoteAuthor] = useState('');

  // Skill state buffers
  const [skillTitle, setSkillTitle] = useState('');
  const [skillCategory, setSkillCategory] = useState('');
  const [skillDescription, setSkillDescription] = useState('');
  const [skillContent, setSkillContent] = useState<LessonStep[]>([]);
  const [skillQuizzes, setSkillQuizzes] = useState<QuizQuestion[]>([]);

  // Announcement state buffers
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annType, setAnnType] = useState<'must-read' | 'tip' | 'news' | 'course'>('news');
  const [annDate, setAnnDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Collapsible management for editing child parts
  const [openLessonIndex, setOpenLessonIndex] = useState<number | null>(null);
  const [openQuizIndex, setOpenQuizIndex] = useState<number | null>(null);

  // Handlers for Skills CRUD
  const handleOpenEditSkill = (skill: BASkill) => {
    setEditingSkill(skill);
    setIsCreatingNewSkill(false);
    setSkillTitle(skill.title);
    setSkillCategory(skill.category);
    setSkillDescription(skill.description);
    setSkillContent([...skill.content]);
    setSkillQuizzes([...skill.quizzes]);
  };

  const handleOpenCreateSkill = () => {
    setEditingSkill(null);
    setIsCreatingNewSkill(true);
    setSkillTitle('');
    setSkillCategory('Core Requirements');
    setSkillDescription('');
    setSkillContent([
      { id: 'step-' + Date.now() + '-1', title: 'Bài học 1: Giới thiệu cơ bản', body: 'Hãy điền nội dung chi tiết bài học vào đây...' }
    ]);
    setSkillQuizzes([
      {
        id: 'quiz-' + Date.now() + '-1',
        question: 'Điền câu hỏi tình huống mẫu tại đây?',
        options: ['Phương án A', 'Phương án B đúng', 'Phương án C', 'Phương án D'],
        correctAnswer: 1,
        explanation: 'Nhập giải trí lý thuyết hoặc giải thích đáp án đúng vào đây...'
      }
    ]);
  };

  const handleSaveSkill = () => {
    if (!skillTitle.trim() || !skillCategory.trim()) {
      alert('Vui lòng điền thông tin Tên Skill và Danh mục!');
      return;
    }

    if (isCreatingNewSkill) {
      const newSkill: BASkill = {
        id: 'skill-' + Date.now(),
        title: skillTitle,
        category: skillCategory,
        description: skillDescription,
        content: skillContent,
        quizzes: skillQuizzes,
        votesCount: 0,
        votesSum: 0,
        averageRating: 5.0,
        createdTime: new Date().toISOString().split('T')[0]
      };
      onUpdateSkills([newSkill, ...skills]);
    } else if (editingSkill) {
      const updated = skills.map((s) => 
        s.id === editingSkill.id 
          ? {
              ...s,
              title: skillTitle,
              category: skillCategory,
              description: skillDescription,
              content: skillContent,
              quizzes: skillQuizzes
            }
          : s
      );
      onUpdateSkills(updated);
    }

    // Reset view
    setEditingSkill(null);
    setIsCreatingNewSkill(false);
  };

  const handleDeleteSkill = (skillId: string) => {
    if (confirm('Bạn chắc chắn muốn xóa kỹ năng này khỏi hệ thống SIB?')) {
      const updated = skills.filter((s) => s.id !== skillId);
      onUpdateSkills(updated);
    }
  };

  // Lesson actions inside skill editor
  const handleAddLessonStep = () => {
    const newStep: LessonStep = {
      id: 'step-' + Date.now() + '-' + (skillContent.length + 1),
      title: `Bài học mới ${skillContent.length + 1}`,
      body: 'Nội dung kiến thức nghiệp vụ thực chiến...'
    };
    setSkillContent([...skillContent, newStep]);
    setOpenLessonIndex(skillContent.length); // Open new lesson item
  };

  const handleUpdateLessonField = (idx: number, field: keyof LessonStep, value: string) => {
    const updated = skillContent.map((step, i) => 
      i === idx ? { ...step, [field]: value } : step
    );
    setSkillContent(updated);
  };

  const handleDeleteLessonStep = (idx: number) => {
    const updated = skillContent.filter((_, i) => i !== idx);
    setSkillContent(updated);
    if (openLessonIndex === idx) setOpenLessonIndex(null);
  };

  // Quiz actions inside skill editor
  const handleAddQuizQuestion = () => {
    const newQ: QuizQuestion = {
      id: 'quiz-' + Date.now() + '-' + (skillQuizzes.length + 1),
      question: 'Nhập tiêu đề hoặc tình huống câu hỏi thực tiễn...',
      options: ['Lựa chọn A', 'Lựa chọn B', 'Lựa chọn C', 'Lựa chọn D'],
      correctAnswer: 0,
      explanation: 'Tại sao đáp án này lại tối ưu hơn trong thực tế?'
    };
    setSkillQuizzes([...skillQuizzes, newQ]);
    setOpenQuizIndex(skillQuizzes.length);
  };

  const handleUpdateQuizField = (idx: number, field: keyof QuizQuestion, value: any) => {
    const updated = skillQuizzes.map((q, i) => 
      i === idx ? { ...q, [field]: value } : q
    );
    setSkillQuizzes(updated);
  };

  const handleUpdateQuizOption = (quizIdx: number, optIdx: number, value: string) => {
    const updated = skillQuizzes.map((q, i) => {
      if (i === quizIdx) {
        const newOpts = [...q.options];
        newOpts[optIdx] = value;
        return { ...q, options: newOpts };
      }
      return q;
    });
    setSkillQuizzes(updated);
  };

  const handleDeleteQuizQuestion = (idx: number) => {
    const updated = skillQuizzes.filter((_, i) => i !== idx);
    setSkillQuizzes(updated);
    if (openQuizIndex === idx) setOpenQuizIndex(null);
  };


  // Handlers for Announcements CRUD
  const handleOpenEditAnn = (ann: Announcement) => {
    setEditingAnn(ann);
    setIsCreatingNewAnn(false);
    setAnnTitle(ann.title);
    setAnnContent(ann.content);
    setAnnType(ann.type);
    setAnnDate(ann.date);
  };

  const handleOpenCreateAnn = () => {
    setEditingAnn(null);
    setIsCreatingNewAnn(true);
    setAnnTitle('');
    setAnnContent('');
    setAnnType('news');
    setAnnDate(new Date().toISOString().split('T')[0]);
  };

  const handleSaveAnn = () => {
    if (!annTitle.trim() || !annContent.trim()) {
      alert('Vui lòng điền thông tin Tiêu đề và Nội dung thông báo!');
      return;
    }

    if (isCreatingNewAnn) {
      const newAnn: Announcement = {
        id: 'ann-' + Date.now(),
        title: annTitle,
        content: annContent,
        type: annType,
        date: annDate
      };
      onUpdateAnnouncements([newAnn, ...announcements]);
    } else if (editingAnn) {
      const updated = announcements.map((a) => 
        a.id === editingAnn.id 
          ? { ...a, title: annTitle, content: annContent, type: annType, date: annDate }
          : a
      );
      onUpdateAnnouncements(updated);
    }

    setEditingAnn(null);
    setIsCreatingNewAnn(false);
  };

  const handleDeleteAnn = (annId: string) => {
    if (confirm('Bạn có thật sự muốn xóa thông báo này?')) {
      const updated = announcements.filter((a) => a.id !== annId);
      onUpdateAnnouncements(updated);
    }
  };

  // Quote items CRUD Handlers
  const handleOpenEditQuote = (quoteItem: LevelUpQuote) => {
    setEditingQuote(quoteItem);
    setIsCreatingNewQuote(false);
    setQuoteText(quoteItem.quote);
    setQuoteAuthor(quoteItem.author);
  };

  const handleOpenCreateQuote = () => {
    setEditingQuote(null);
    setIsCreatingNewQuote(true);
    setQuoteText('');
    setQuoteAuthor('Khuyết danh Thượng Tiên');
  };

  const handleSaveQuote = () => {
    if (!quoteText.trim()) {
      alert('Vui lòng điền nội dung câu phát ngôn sấm truyền thăng cấp!');
      return;
    }

    if (!onUpdateLevelUpQuotes) return;

    if (isCreatingNewQuote) {
      const newQuote: LevelUpQuote = {
        id: 'quote-' + Date.now(),
        quote: quoteText.trim(),
        author: quoteAuthor.trim() || 'Ẩn Danh Cao Nhân'
      };
      onUpdateLevelUpQuotes([newQuote, ...levelUpQuotes]);
    } else if (editingQuote) {
      const updated = levelUpQuotes.map((q) => 
        q.id === editingQuote.id 
          ? { ...q, quote: quoteText.trim(), author: quoteAuthor.trim() || 'Ẩn Danh Cao Nhân' }
          : q
      );
      onUpdateLevelUpQuotes(updated);
    }

    setEditingQuote(null);
    setIsCreatingNewQuote(false);
  };

  const handleDeleteQuote = (quoteId: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa phát ngôn sấm ngôn thăng cấp này?')) {
      if (onUpdateLevelUpQuotes) {
        onUpdateLevelUpQuotes(levelUpQuotes.filter((q) => q.id !== quoteId));
      }
    }
  };


  return (
    <div className="space-y-6 animate-fade-in text-gray-800">
      
      {/* Header Panel with Sub-navigation */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-primary flex items-center gap-2">
            <X className="w-5 h-5 text-indigo-700 bg-indigo-50 rounded p-0.5 max-w-none spin-none rotate-45" /> Quản trị Viên SIB (Văn phòng Admin)
          </h2>
          <p className="text-xs text-gray-500">
            Thực hiện quản trị, thêm mới, sửa đổi kỹ năng BA học tập, cập nhật giáo trình và quản thông tin bảng tin tức.
          </p>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setAdminTab('skills')}
            className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
              adminTab === 'skills'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }`}
          >
            Quản lý Skills ({skills.length})
          </button>
          <button
            onClick={() => setAdminTab('announcements')}
            className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
              adminTab === 'announcements'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }`}
          >
            Quản lý Bảng tin ({announcements.length})
          </button>
          <button
            onClick={() => setAdminTab('popups')}
            className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
              adminTab === 'popups'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }`}
          >
            Quản lý Popups ({levelUpQuotes.length})
          </button>
          <button
            onClick={() => {
              if (confirm('Hành động này phục hồi toàn bộ dữ liệu mẫu ban đầu của Senior Intern BA và xóa hết chỉnh sửa hiện tại. Bạn chắc chắn?')) {
                onResetToDefaults();
                setEditingSkill(null);
                setIsCreatingNewSkill(false);
                setEditingAnn(null);
                setIsCreatingNewAnn(false);
                setEditingQuote(null);
                setIsCreatingNewQuote(false);
              }
            }}
            className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl transition-colors text-xs font-bold font-sans flex items-center gap-1.5"
            title="Reset to default seed data"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Khởi tạo lại SIB
          </button>
        </div>
      </div>

      {/* DETAILED FORMS OR MANAGEMENT VIEWS */}

      {/* SECTION 1: SKILLS CRUD MANAGEMENT */}
      {adminTab === 'skills' && !isCreatingNewSkill && !editingSkill && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden whitespace-normal">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-gray-750 uppercase tracking-wider font-display flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-emerald-700" /> Bảng kỹ năng hệ thống ({skills.length})
            </h3>
            <button
              onClick={handleOpenCreateSkill}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1"
              id="admin-add-skill-btn"
            >
              <Plus className="w-4 h-4" /> Tạo Kỹ năng mới
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold font-mono">
                  <th className="p-4">Tên kỹ năng</th>
                  <th className="p-4">Danh mục</th>
                  <th className="p-4 text-center">Bài học</th>
                  <th className="p-4 text-center">Câu trắc nghiệm</th>
                  <th className="p-4 text-center">Xóa/Sửa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {skills.map((skill) => (
                  <tr key={skill.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-semibold text-gray-900">
                      <div>
                        <p>{skill.title}</p>
                        <p className="text-xxs text-gray-400 font-normal line-clamp-1 mt-0.5">{skill.description}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded font-medium text-xxs">
                        {skill.category}
                      </span>
                    </td>
                    <td className="p-4 text-center font-mono font-bold text-gray-650">
                      {skill.content.length}
                    </td>
                    <td className="p-4 text-center font-mono font-bold text-gray-650">
                      {skill.quizzes.length}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEditSkill(skill)}
                          className="p-1 px-2.5 bg-primary/10 hover:bg-primary/20 text-primary font-bold rounded-lg transition-all"
                          id={`admin-edit-skill-${skill.id}`}
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDeleteSkill(skill.id)}
                          className="p-1 px-2.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-all font-semibold"
                          id={`admin-delete-skill-${skill.id}`}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SKILL CREATION OR EDITING FORM IN ADMIN PANEL */}
      {(isCreatingNewSkill || editingSkill) && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div className="border-b border-gray-150 pb-4 flex items-center justify-between">
            <h3 className="font-bold text-base text-gray-800 font-display">
              {isCreatingNewSkill ? 'Thêm Kỹ năng BA Mới' : `Sửa Kỹ năng: ${editingSkill?.title}`}
            </h3>
            <button
              onClick={() => {
                setEditingSkill(null);
                setIsCreatingNewSkill(false);
              }}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">Tên kỹ năng:</label>
              <input
                type="text"
                placeholder="Ví dụ: Sử dụng AI trong phân tích nghiệp vụ"
                value={skillTitle}
                onChange={(e) => setSkillTitle(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                id="edit-skill-title-input"
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">Danh mục nghiệp vụ:</label>
              <input
                type="text"
                placeholder="Ví dụ: Core BA, Technical BA,Soft Skills..."
                value={skillCategory}
                onChange={(e) => setSkillCategory(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                id="edit-skill-category-input"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase">Mô tả ngắn gọn (hiển thị ở thẻ giới thiệu):</label>
              <textarea
                rows={3}
                placeholder="Mô tả tóm quát những gì học viên đạt được sau khi học xong kỹ lý này..."
                value={skillDescription}
                onChange={(e) => setSkillDescription(e.target.value)}
                className="w-full p-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                id="edit-skill-desc-input"
              />
            </div>
          </div>

          {/* INTERNAL LESSON STEPS BUILDER */}
          <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/50 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2.5">
              <div className="space-y-0.5">
                <h4 className="font-bold text-sm text-gray-800 flex items-center gap-1">
                  <FileText className="w-4 h-4 text-emerald-800" /> Biên soạn Giáo trình ({skillContent.length} Bài học)
                </h4>
                <p className="text-xxs text-gray-400">Thiết kế lộ trình học tuần tự cho từng chủ đề.</p>
              </div>

              <button
                type="button"
                onClick={handleAddLessonStep}
                className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xxs rounded-lg transition-colors flex items-center gap-1"
                id="admin-add-lesson-step-btn"
              >
                <Plus className="w-3 h-3" /> Thêm bài mới
              </button>
            </div>

            {skillContent.length === 0 ? (
              <p className="text-xs text-gray-400 italic text-center py-4">Chưa có bài học nào. Hãy nhấp thêm bài học mới!</p>
            ) : (
              <div className="space-y-2">
                {skillContent.map((step, idx) => {
                  const isOpen = openLessonIndex === idx;
                  return (
                    <div key={idx} className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-xs">
                      {/* Accordion Toggle Row */}
                      <div 
                        onClick={() => setOpenLessonIndex(isOpen ? null : idx)}
                        className="p-3 bg-white hover:bg-gray-50 flex items-center justify-between cursor-pointer text-xs"
                      >
                        <span className="font-semibold text-gray-700">
                          {idx + 1}. {step.title || '(Chưa điền tiêu đề)'}
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteLessonStep(idx);
                            }}
                            className="text-red-500 hover:text-red-700"
                            title="Xóa bài học này"
                            id={`delete-step-btn-${idx}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>

                      {/* Editing fields */}
                      {isOpen && (
                        <div className="p-4 border-t border-gray-50 bg-gray-50/20 space-y-3">
                          <div>
                            <input
                              type="text"
                              value={step.title}
                              onChange={(e) => handleUpdateLessonField(idx, 'title', e.target.value)}
                              placeholder="Tiêu đề mục bài học"
                              className="w-full p-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                              id={`edit-step-title-${idx}`}
                            />
                          </div>
                          <div>
                            <textarea
                              rows={5}
                              value={step.body}
                              onChange={(e) => handleUpdateLessonField(idx, 'body', e.target.value)}
                              placeholder="Nội dung bài học..."
                              className="w-full p-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none font-sans"
                              id={`edit-step-body-${idx}`}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* INTERNAL QUIZ QUESTIONS BUILDER */}
          <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/50 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2.5">
              <div className="space-y-0.5">
                <h4 className="font-bold text-sm text-gray-800 flex items-center gap-1">
                  <HelpCircle className="w-4 h-4 text-emerald-800" /> Biên soạn Bộ đề trắc nghiệm ({skillQuizzes.length} Câu hỏi)
                </h4>
                <p className="text-xxs text-gray-400">Các tình huống thực chiến giúp ôn tập kỹ năng tương ứng.</p>
              </div>

              <button
                type="button"
                onClick={handleAddQuizQuestion}
                className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xxs rounded-lg transition-colors flex items-center gap-1"
                id="admin-add-quiz-q-btn"
              >
                <Plus className="w-3 h-3" /> Thêm câu hỏi
              </button>
            </div>

            {skillQuizzes.length === 0 ? (
              <p className="text-xs text-gray-400 italic text-center py-4">Chưa có câu hỏi trắc nghiệm nào.</p>
            ) : (
              <div className="space-y-2">
                {skillQuizzes.map((q, idx) => {
                  const isOpen = openQuizIndex === idx;
                  return (
                    <div key={idx} className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-xs">
                      {/* Accordion Toggle Row */}
                      <div 
                        onClick={() => setOpenQuizIndex(isOpen ? null : idx)}
                        className="p-3 bg-white hover:bg-gray-50 flex items-center justify-between cursor-pointer text-xs"
                      >
                        <span className="font-semibold text-gray-700 line-clamp-1">
                          Câu {idx + 1}: {q.question || '(Chưa nhập tiêu đề)'}
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteQuizQuestion(idx);
                            }}
                            className="text-red-500 hover:text-red-700"
                            title="Xóa câu hỏi này"
                            id={`delete-quiz-q-${idx}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>

                      {/* Question Details Editor */}
                      {isOpen && (
                        <div className="p-4 border-t border-gray-50 bg-gray-50/20 space-y-4 text-xs">
                          {/* Question Prompt */}
                          <div className="space-y-1">
                            <label className="font-bold text-gray-500">Nội dung câu hỏi/tình huống:</label>
                            <input
                              type="text"
                              value={q.question}
                              onChange={(e) => handleUpdateQuizField(idx, 'question', e.target.value)}
                              placeholder="Ví dụ: Kỹ thuật nào thích hợp khi..."
                              className="w-full p-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                              id={`edit-q-question-${idx}`}
                            />
                          </div>

                          {/* Options Grid (4 Options) */}
                          <div className="space-y-2">
                            <label className="font-bold text-gray-500 block">Các phương án lựa chọn:</label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {q.options.map((opt, optIdx) => (
                                <div key={optIdx} className="flex items-center gap-2">
                                  <span className="font-bold font-mono text-gray-400 bg-gray-100 w-5 h-5 rounded flex items-center justify-center">
                                    {String.fromCharCode(65 + optIdx)}
                                  </span>
                                  <input
                                    type="text"
                                    value={opt}
                                    onChange={(e) => handleUpdateQuizOption(idx, optIdx, e.target.value)}
                                    placeholder={`Lựa chọn ${optIdx + 1}`}
                                    className="flex-grow p-1.5 border border-gray-150 rounded-lg text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                                    id={`edit-q-option-${idx}-${optIdx}`}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Correct option index & Explanation */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="font-bold text-gray-500 block">Phương án chính xác:</label>
                              <select
                                value={q.correctAnswer}
                                onChange={(e) => handleUpdateQuizField(idx, 'correctAnswer', parseInt(e.target.value))}
                                className="w-full p-1.5 border border-gray-200 rounded-lg text-xs bg-white"
                                id={`edit-q-correct-${idx}`}
                              >
                                {q.options.map((_, oIdx) => (
                                  <option key={oIdx} value={oIdx}>
                                    Phương án {String.fromCharCode(65 + oIdx)}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="md:col-span-2 space-y-1">
                              <label className="font-bold text-gray-500">Giải thích chi tiết vì sao đúng:</label>
                              <input
                                type="text"
                                value={q.explanation}
                                onChange={(e) => handleUpdateQuizField(idx, 'explanation', e.target.value)}
                                placeholder="Ghi nhận lý luận để giúp BA nắm bắt cốt lõi..."
                                className="w-full p-1.5 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                                id={`edit-q-explain-${idx}`}
                              />
                            </div>
                          </div>

                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Save & Cancel Row */}
          <div className="flex justify-end gap-3.5 border-t border-gray-100 pt-4">
            <button
              onClick={() => {
                setEditingSkill(null);
                setIsCreatingNewSkill(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-gray-800 transition-colors"
            >
              Hủy bỏ thay đổi
            </button>
            <button
              onClick={handleSaveSkill}
              className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl flex items-center gap-1 transition-all"
              id="admin-save-skill-btn"
            >
              <Save className="w-4 h-4" /> Lưu thông tin kỹ năng
            </button>
          </div>
        </div>
      )}

      {/* SECTION 2: ANNOUNCEMENTS CRUD MANAGEMENT */}
      {adminTab === 'announcements' && !isCreatingNewAnn && !editingAnn && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-gray-750 uppercase tracking-wider font-display flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-emerald-700" /> Quản lý Bản tin & Thông báo ({announcements.length})
            </h3>
            <button
              onClick={handleOpenCreateAnn}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1"
              id="admin-add-ann-btn"
            >
              <Plus className="w-4 h-4" /> Đăng tin tư thế mới
            </button>
          </div>

          <div className="divide-y divide-gray-100 p-2 text-xs">
            {announcements.length === 0 ? (
              <p className="text-center text-gray-400 p-8 italic">Chưa có thông báo nào được đăng tải.</p>
            ) : (
              announcements.map((ann) => (
                <div key={ann.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 rounded-xl">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-xxs font-bold ${
                        ann.type === 'must-read'
                          ? 'bg-rose-50 text-rose-700'
                          : ann.type === 'tip'
                          ? 'bg-amber-50 text-amber-700'
                          : ann.type === 'course'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}>
                        {ann.type}
                      </span>
                      <span className="text-xxs text-gray-400 font-mono">{ann.date}</span>
                    </div>
                    <h4 className="font-bold text-gray-800 text-sm">{ann.title}</h4>
                    <p className="text-xxs text-gray-500 line-clamp-2 leading-relaxed">{ann.content}</p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => handleOpenEditAnn(ann)}
                      className="px-2.5 py-1 hover:bg-slate-100 border border-gray-250 rounded text-gray-600"
                      id={`edit-ann-btn-${ann.id}`}
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDeleteAnn(ann.id)}
                      className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded"
                      id={`delete-ann-btn-${ann.id}`}
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ANNOUNCEMENT CREATING OR EDITING FORM IN ADMIN PANEL */}
      {(isCreatingNewAnn || editingAnn) && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <h3 className="font-bold text-base text-gray-850 border-b border-gray-50 pb-3 font-display">
            {isCreatingNewAnn ? 'Tạo tin thông báo mới' : `Sửa đổi tin thông báo`}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {/* Title */}
            <div className="sm:col-span-2 space-y-1.5">
              <label className="font-bold text-gray-500">Tiêu đề thông báo:</label>
              <input
                type="text"
                placeholder="Ví dụ: Thông báo dồn lịch nộp tiêu chí BA..."
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                className="w-full p-2.5 border border-gray-250 rounded-xl focus:ring-1 focus:ring-primary focus:outline-none text-xs sm:text-sm"
                id="edit-ann-title"
              />
            </div>

            {/* Type */}
            <div className="space-y-1.5">
              <label className="font-bold text-gray-500 block">Phân nhóm thông báo:</label>
              <select
                value={annType}
                onChange={(e) => setAnnType(e.target.value as any)}
                className="w-full p-2.5 bg-white border border-gray-250 rounded-xl focus:ring-1 focus:ring-primary focus:outline-none text-xs"
                id="edit-ann-type"
              >
                <option value="must-read">🔥 QUAN TRỌNG (Canh phòng cảnh báo)</option>
                <option value="tip">💡 MẸO BA (Bí quyết hay)</option>
                <option value="course">📘 KHÓA HỌC/GIÁO TRÌNH MỚI</option>
                <option value="news">📰 TIN TỨC</option>
              </select>
            </div>

            {/* Date */}
            <div className="space-y-1.5">
              <label className="font-bold text-gray-500">Ngày đăng tải:</label>
              <input
                type="date"
                value={annDate}
                onChange={(e) => setAnnDate(e.target.value)}
                className="w-full p-2 bg-white border border-gray-250 rounded-xl focus:ring-1 focus:ring-primary focus:outline-none text-xs"
                id="edit-ann-date"
              />
            </div>

            {/* Announcement content */}
            <div className="sm:col-span-3 space-y-1.5">
              <label className="font-bold text-gray-500">Nội dung văn bản chi tiết:</label>
              <textarea
                rows={5}
                placeholder="Nhập nội dung chia sẻ hoặc nhắc nhở chi tiết tại đây..."
                value={annContent}
                onChange={(e) => setAnnContent(e.target.value)}
                className="w-full p-2.5 border border-gray-250 rounded-xl focus:ring-1 focus:ring-primary focus:outline-none text-xs sm:text-sm font-sans"
                id="edit-ann-content"
              />
            </div>
          </div>

          {/* Action trigger row */}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-3">
            <button
              onClick={() => {
                setEditingAnn(null);
                setIsCreatingNewAnn(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-gray-700"
            >
              Hủy bỏ thay đổi
            </button>
            <button
              onClick={handleSaveAnn}
              className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl flex items-center gap-1"
              id="admin-save-ann-btn"
            >
              <Save className="w-4 h-4" /> Đăng tin thông báo
            </button>
          </div>
        </div>
      )}

      {/* SECTION 3: LEVEL-UP POPUPS CRUD MANAGEMENT */}
      {adminTab === 'popups' && !isCreatingNewQuote && !editingQuote && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-fade-in" id="quotes-management-panel">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-gray-750 uppercase tracking-wider font-display flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-700" /> Quản lý Popup Thăng cấp & Sấm truyền ({levelUpQuotes.length})
            </h3>
            <button
              onClick={handleOpenCreateQuote}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1 cursor-pointer"
              id="admin-add-quote-btn"
            >
              <Plus className="w-4 h-4" /> Thêm câu sấm ngôn mới
            </button>
          </div>

          <div className="divide-y divide-gray-100 p-2 text-xs">
            {levelUpQuotes.length === 0 ? (
              <p className="text-center text-gray-400 p-8 italic">Chưa có câu sấm ngôn nào trong kho lưu trữ.</p>
            ) : (
              levelUpQuotes.map((q) => (
                <div key={q.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 rounded-xl transition-colors">
                  <div className="space-y-1 max-w-2xl">
                    <p className="font-semibold text-gray-800 text-sm italic font-sans leading-relaxed">
                      "{q.quote}"
                    </p>
                    <p className="text-xxs text-emerald-600 font-bold">— {q.author}</p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => handleOpenEditQuote(q)}
                      className="px-2.5 py-1 hover:bg-slate-100 border border-gray-250 rounded text-gray-600 cursor-pointer text-[11px] font-semibold"
                      id={`edit-quote-btn-${q.id}`}
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDeleteQuote(q.id)}
                      className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-250 rounded cursor-pointer text-[11px] font-semibold"
                      id={`delete-quote-btn-${q.id}`}
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* QUOTE CREATING OR EDITING FORM IN ADMIN PANEL */}
      {adminTab === 'popups' && (isCreatingNewQuote || editingQuote) && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6 animate-fade-in" id="quote-editor-form">
          <h3 className="font-bold text-base text-gray-850 border-b border-gray-50 pb-3 font-display">
            {isCreatingNewQuote ? 'Tạo câu sấm ngôn thăng cấp mới' : `Sửa đổi câu sấm ngôn`}
          </h3>

          <div className="space-y-4 text-xs">
            {/* Quote content */}
            <div className="space-y-1.5">
              <label className="font-bold text-gray-500">Nội dung câu trích dẫn/sấm ngôn thăng cấp:</label>
              <textarea
                rows={4}
                placeholder="Ví dụ: Chúc mừng Thượng Tiên đạt cấp bậc mới!..."
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                className="w-full p-2.5 border border-gray-250 rounded-xl focus:ring-1 focus:ring-primary focus:outline-none text-xs sm:text-sm font-sans"
                id="edit-quote-text"
              />
            </div>

            {/* Quote author */}
            <div className="space-y-1.5 max-w-md">
              <label className="font-bold text-gray-500">Tác giả/Danh xưng:</label>
              <input
                type="text"
                placeholder="Ví dụ: Lão Tổ SIB, KRin Thượng Nhân,..."
                value={quoteAuthor}
                onChange={(e) => setQuoteAuthor(e.target.value)}
                className="w-full p-2.5 border border-gray-250 rounded-xl focus:ring-1 focus:ring-primary focus:outline-none text-xs sm:text-sm font-semibold"
                id="edit-quote-author"
              />
            </div>
          </div>

          {/* Action trigger row */}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-3">
            <button
              onClick={() => {
                setEditingQuote(null);
                setIsCreatingNewQuote(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              Hủy bỏ thay đổi
            </button>
            <button
              onClick={handleSaveQuote}
              className="px-5 py-2.5 bg-primary hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
              id="admin-save-quote-btn"
            >
              <Save className="w-4 h-4" /> Lưu sấm ngôn
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
