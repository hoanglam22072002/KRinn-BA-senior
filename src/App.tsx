import React, { useState, useEffect } from 'react';
import { 
  BASkill, Announcement, UserProgress, QuizHistory, 
  INITIAL_ANNOUNCEMENTS, INITIAL_SKILLS,
  CharacterConfig, calculateUserExp, TU_TIEN_LEVELS, BA_LEVELS,
  AVATAR_PRESETS, getAvatarFrameStyle, LevelUpQuote, INITIAL_LEVEL_UP_QUOTES
} from './types';
import HomeSection from './components/HomeSection';
import SkillsSection from './components/SkillsSection';
import ProfileSection from './components/ProfileSection';
import QuizSection from './components/QuizSection';
import AdminSection from './components/AdminSection';
import AvatarFrame from './components/AvatarFrame';
import SibLogo from './components/SibLogo';
import { 
  BookOpen, Trophy, Sparkles, Home, Shield, 
  Menu, X, Laptop2, LogOut, CheckSquare, ChevronRight
} from 'lucide-react';

const DEFAULT_CHARACTER: CharacterConfig = {
  name: 'Đạo Sĩ BA',
  gender: 'agile_ba',
  avatarId: 'avatar-1',
  frameId: 'frame-angel-emerald',
  pathType: 'ba'
};

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab ] = useState<string>('home');
  // Sidebar state for mobile layout responsiveness
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Character State
  const [character, setCharacter] = useState<CharacterConfig>(DEFAULT_CHARACTER);

  // Core App states
  const [skills, setSkills] = useState<BASkill[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [quizHistory, setQuizHistory] = useState<QuizHistory[]>([]);
  const [levelUpQuotes, setLevelUpQuotes] = useState<LevelUpQuote[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<LevelUpQuote | null>(null);

  // Selection state when jumping from profile to quiz or vice-versa
  const [selectedSkillIdForQuiz, setSelectedSkillIdForQuiz] = useState<string | null>(null);
  const [activeSkillIdInProfile, setActiveSkillIdInProfile] = useState<string | null>(null);

  // Initialize and load states from localStorage on component mount
  useEffect(() => {
    // Skills
    const storedSkills = localStorage.getItem('sib_skills');
    if (storedSkills) {
      try {
        setSkills(JSON.parse(storedSkills));
      } catch (e) {
        setSkills(INITIAL_SKILLS);
      }
    } else {
      setSkills(INITIAL_SKILLS);
      localStorage.setItem('sib_skills', JSON.stringify(INITIAL_SKILLS));
    }

    // Announcements
    const storedAnns = localStorage.getItem('sib_announcements');
    if (storedAnns) {
      try {
        setAnnouncements(JSON.parse(storedAnns));
      } catch (e) {
        setAnnouncements(INITIAL_ANNOUNCEMENTS);
      }
    } else {
      setAnnouncements(INITIAL_ANNOUNCEMENTS);
      localStorage.setItem('sib_announcements', JSON.stringify(INITIAL_ANNOUNCEMENTS));
    }

    // Progress
    const storedProgress = localStorage.getItem('sib_progress');
    if (storedProgress) {
      try {
        setProgress(JSON.parse(storedProgress));
      } catch (e) {}
    }

    // Quiz History
    const storedHistory = localStorage.getItem('sib_quiz_history');
    if (storedHistory) {
      try {
        setQuizHistory(JSON.parse(storedHistory));
      } catch (e) {}
    }

    // Character
    const storedCharacter = localStorage.getItem('sib_character');
    if (storedCharacter) {
      try {
        setCharacter(JSON.parse(storedCharacter));
      } catch (e) {
        setCharacter(DEFAULT_CHARACTER);
      }
    } else {
      setCharacter(DEFAULT_CHARACTER);
    }

    // Level Up Quotes
    const storedQuotes = localStorage.getItem('sib_level_up_quotes');
    if (storedQuotes) {
      try {
        setLevelUpQuotes(JSON.parse(storedQuotes));
      } catch (e) {
        setLevelUpQuotes(INITIAL_LEVEL_UP_QUOTES);
      }
    } else {
      setLevelUpQuotes(INITIAL_LEVEL_UP_QUOTES);
      localStorage.setItem('sib_level_up_quotes', JSON.stringify(INITIAL_LEVEL_UP_QUOTES));
    }
  }, []);

  const { level: currentLevel, totalExp } = calculateUserExp(progress, quizHistory, skills);
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{ oldLevel: number; newLevel: number } | null>(null);

  useEffect(() => {
    if (skills.length === 0) return;
    const savedLevelStr = localStorage.getItem('sib_last_seen_level');
    
    // Read the current set of quotes
    const currentQuotes = levelUpQuotes.length > 0 ? levelUpQuotes : INITIAL_LEVEL_UP_QUOTES;
    
    if (savedLevelStr) {
      const savedLevel = parseInt(savedLevelStr, 10);
      if (currentLevel > savedLevel) {
        setLevelUpData({ oldLevel: savedLevel, newLevel: currentLevel });
        
        // Pick a random quote
        if (currentQuotes.length > 0) {
          const randomIndex = Math.floor(Math.random() * currentQuotes.length);
          setSelectedQuote(currentQuotes[randomIndex]);
        } else {
          setSelectedQuote(null);
        }
        
        setShowLevelUpModal(true);
        localStorage.setItem('sib_last_seen_level', currentLevel.toString());
      } else if (currentLevel < savedLevel) {
        localStorage.setItem('sib_last_seen_level', currentLevel.toString());
      }
    } else {
      localStorage.setItem('sib_last_seen_level', currentLevel.toString());
    }
  }, [currentLevel, skills.length, levelUpQuotes]);

  // Save updates to localStorage on change
  const saveSkillsToStorage = (newSkills: BASkill[]) => {
    setSkills(newSkills);
    localStorage.setItem('sib_skills', JSON.stringify(newSkills));
  };

  const saveAnnouncementsToStorage = (newAnns: Announcement[]) => {
    setAnnouncements(newAnns);
    localStorage.setItem('sib_announcements', JSON.stringify(newAnns));
  };

  const saveProgressToStorage = (newProgress: UserProgress[]) => {
    setProgress(newProgress);
    localStorage.setItem('sib_progress', JSON.stringify(newProgress));
  };

  const saveQuizHistoryToStorage = (newHistory: QuizHistory[]) => {
    setQuizHistory(newHistory);
    localStorage.setItem('sib_quiz_history', JSON.stringify(newHistory));
  };

  const saveCharacterToStorage = (newChar: CharacterConfig) => {
    setCharacter(newChar);
    localStorage.setItem('sib_character', JSON.stringify(newChar));
  };

  // Actions
  const handleEnrollSkill = (skillId: string) => {
    const alreadyEnrolled = progress.some((p) => p.skillId === skillId);
    if (alreadyEnrolled) return;

    const newEnrollment: UserProgress = {
      skillId,
      completedSteps: [],
      isCompleted: false,
      addedDate: new Date().toISOString().split('T')[0]
    };

    const updated = [...progress, newEnrollment];
    saveProgressToStorage(updated);
  };

  const handleVoteSkill = (skillId: string, rating: number) => {
    const updated = skills.map((s) => {
      if (s.id === skillId) {
        const votesCount = s.votesCount + 1;
        const votesSum = s.votesSum + rating;
        const averageRating = Number((votesSum / votesCount).toFixed(1));
        return { ...s, votesCount, votesSum, averageRating };
      }
      return s;
    });
    saveSkillsToStorage(updated);
  };

  const handleToggleStepCompleted = (skillId: string, stepId: string) => {
    const foundProgress = progress.find((p) => p.skillId === skillId);
    const targetSkill = skills.find((s) => s.id === skillId);
    if (!targetSkill) return;

    let updatedProgress: UserProgress[];

    if (!foundProgress) {
      // Lazy enroll
      const newEnrollment: UserProgress = {
        skillId,
        completedSteps: [stepId],
        isCompleted: targetSkill.content.length === 1,
        addedDate: new Date().toISOString().split('T')[0]
      };
      updatedProgress = [...progress, newEnrollment];
    } else {
      const isCompletedStep = foundProgress.completedSteps.includes(stepId);
      const newCompletedSteps = isCompletedStep
        ? foundProgress.completedSteps.filter((id) => id !== stepId)
        : [...foundProgress.completedSteps, stepId];

      const isSkillFinished = newCompletedSteps.length === targetSkill.content.length && targetSkill.content.length > 0;

      updatedProgress = progress.map((p) =>
        p.skillId === skillId
          ? { ...p, completedSteps: newCompletedSteps, isCompleted: isSkillFinished }
          : p
      );
    }

    saveProgressToStorage(updatedProgress);
  };

  const handleSaveQuizResult = (historyItem: QuizHistory) => {
    const updated = [historyItem, ...quizHistory];
    saveQuizHistoryToStorage(updated);
  };

  const saveLevelUpQuotesToStorage = (newQuotes: LevelUpQuote[]) => {
    setLevelUpQuotes(newQuotes);
    localStorage.setItem('sib_level_up_quotes', JSON.stringify(newQuotes));
  };

  const handleResetToDefaults = () => {
    setSkills(INITIAL_SKILLS);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setProgress([]);
    setQuizHistory([]);
    setLevelUpQuotes(INITIAL_LEVEL_UP_QUOTES);
    setCharacter(DEFAULT_CHARACTER);
    localStorage.setItem('sib_skills', JSON.stringify(INITIAL_SKILLS));
    localStorage.setItem('sib_announcements', JSON.stringify(INITIAL_ANNOUNCEMENTS));
    localStorage.setItem('sib_level_up_quotes', JSON.stringify(INITIAL_LEVEL_UP_QUOTES));
    localStorage.removeItem('sib_progress');
    localStorage.removeItem('sib_quiz_history');
    localStorage.removeItem('sib_character');
    localStorage.removeItem('sib_last_seen_level');
  };

  const handleNavigateToQuiz = (skillId: string) => {
    setSelectedSkillIdForQuiz(skillId);
    setActiveTab('quiz');
  };

  const handleSelectSkillDetail = (skillId: string | null) => {
    setActiveSkillIdInProfile(skillId);
    setActiveTab('profile');
  };

  const currentAvatar = AVATAR_PRESETS.find((a) => a.id === character.avatarId) || AVATAR_PRESETS[0];
  const frameStyle = getAvatarFrameStyle(currentLevel);
  const userRank = character.pathType === 'tu_tien'
    ? (TU_TIEN_LEVELS[Math.min(currentLevel - 1, TU_TIEN_LEVELS.length - 1)] || 'Phàm nhân')
    : (BA_LEVELS[Math.min(currentLevel - 1, BA_LEVELS.length - 1)] || 'Intern BA lỏd');

  return (
    <div className="min-h-screen bg-[#fbfcfa] font-sans flex flex-col justify-between">
      
      {/* Dynamic Navigation Bar with custom Primary Color background #1D2E28 */}
      <header className="sticky top-0 z-50 bg-primary border-b border-[#2A423A] shadow-md text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Title / Logo brand */}
            <div 
              className="flex items-center gap-3 cursor-pointer select-none py-1.5"
              onClick={() => { setActiveTab('home'); }}
              id="brand-logo"
            >
              <SibLogo size="sm" showText={false} />
              <div>
                <h1 className="text-sm md:text-base font-bold font-display tracking-tight leading-none text-emerald-300 flex items-center gap-1.5">
                  Senior Intern BA 
                  <span className="text-[10px] bg-emerald-900/50 border border-emerald-700 text-emerald-400 font-extrabold px-1.5 py-0.2 rounded font-mono">SIB</span>
                </h1>
                <p className="text-[9px] text-gray-300 font-mono tracking-wider uppercase mt-0.5">
                  Ý tưởng = Thực tế • Đa mô hình
                </p>
              </div>
            </div>

            {/* Desktop Navigation Link Tabs */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => { setActiveTab('home'); }}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                  activeTab === 'home' ? 'bg-[#2D443B] text-emerald-400' : 'text-gray-200 hover:bg-[#2D443B]/60'
                }`}
                id="tab-home"
              >
                <Home className="w-3.5 h-3.5" /> Trang chủ
              </button>

              <button
                onClick={() => { setActiveTab('skills'); }}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                  activeTab === 'skills' ? 'bg-[#2D443B] text-emerald-400' : 'text-gray-200 hover:bg-[#2D443B]/60'
                }`}
                id="tab-skills"
              >
                <BookOpen className="w-3.5 h-3.5" /> Skill
              </button>

              <button
                onClick={() => { setActiveTab('profile'); }}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                  activeTab === 'profile' ? 'bg-[#2D443B] text-emerald-400' : 'text-gray-200 hover:bg-[#2D443B]/60'
                }`}
                id="tab-profile"
              >
                <Trophy className="w-3.5 h-3.5" /> Cá nhân
              </button>

              <button
                onClick={() => { 
                  setSelectedSkillIdForQuiz(null); // Clear selected shortcut
                  setActiveTab('quiz'); 
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                  activeTab === 'quiz' ? 'bg-[#2D443B] text-emerald-400' : 'text-gray-200 hover:bg-[#2D443B]/60'
                }`}
                id="tab-quiz"
              >
                <Sparkles className="w-3.5 h-3.5" /> Kiểm tra
              </button>
            </nav>

            {/* Desktop Personalization User Indicator */}
            <div 
              onClick={() => { setActiveTab('profile'); }}
              className="hidden md:flex items-center gap-2.5 bg-[#1F332C] hover:bg-[#253D35] px-3.5 py-1.5 rounded-xl border border-emerald-800 cursor-pointer text-left transition-all max-w-[210px] mr-2"
              title="Xem Chi Tiết Cá Nhân"
              id="header-user-indicator"
            >
              <div className="relative shrink-0 flex items-center justify-center">
                <AvatarFrame character={character} size="sm" />
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-[#121F1A] font-extrabold text-[8px] scale-90 w-4 h-4 rounded-full flex items-center justify-center border border-primary shadow-sm leading-none z-30">
                  {currentLevel}
                </div>
              </div>
              <div className="min-w-0 pr-1 select-none">
                <p className="text-xs font-bold font-display text-emerald-300 truncate leading-tight">
                  {character.name}
                </p>
                <p className="text-[9px] font-medium font-mono text-gray-300 truncate leading-none mt-0.5" title={userRank}>
                  {userRank}
                </p>
              </div>
            </div>

            {/* Separator & Admin Mode Switch Trigger */}
            <div className="hidden md:flex items-center border-l border-emerald-800 pl-4">
              <button
                onClick={() => { setActiveTab('admin'); }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ring-1 ${
                  activeTab === 'admin' 
                    ? 'bg-emerald-500 text-primary ring-emerald-400' 
                    : 'bg-[#2D443B] text-emerald-300 ring-[#3A564C] hover:bg-[#3D5A4E]'
                }`}
                id="tab-admin"
              >
                <Shield className="w-3.5 h-3.5" /> Phòng Admin
              </button>
            </div>

            {/* Mobile Hamburger menu button */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={() => { setActiveTab('admin'); }}
                className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'admin' ? 'bg-emerald-500 text-primary' : 'bg-primary-light text-emerald-300'
                }`}
                title="Admin Workspace"
                id="mobile-admin-shortcut"
              >
                <Shield className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-1.5 hover:bg-primary-light rounded-lg transition-colors"
                id="mobile-hamburger-btn"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Dropdown Area */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-[#2A423A] bg-primary px-4 py-3 space-y-2">
            <button
              onClick={() => { setActiveTab('home'); setIsMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 ${
                activeTab === 'home' ? 'bg-[#2D443B] text-emerald-300' : 'text-gray-200'
              }`}
            >
              <Home className="w-4 h-4" /> Trang chủ
            </button>
            <button
              onClick={() => { setActiveTab('skills'); setIsMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 ${
                activeTab === 'skills' ? 'bg-[#2D443B] text-emerald-300' : 'text-gray-200'
              }`}
            >
              <BookOpen className="w-4 h-4" /> Skill
            </button>
            <button
              onClick={() => { setActiveTab('profile'); setIsMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 ${
                activeTab === 'profile' ? 'bg-[#2D443B] text-emerald-300' : 'text-gray-200'
              }`}
            >
              <Trophy className="w-4 h-4" /> Cá nhân
            </button>
            <button
              onClick={() => { setSelectedSkillIdForQuiz(null); setActiveTab('quiz'); setIsMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 ${
                activeTab === 'quiz' ? 'bg-[#2D443B] text-emerald-300' : 'text-gray-200'
              }`}
            >
              <Sparkles className="w-4 h-4" /> Kiểm tra
            </button>
          </div>
        )}
      </header>

      {/* CORE BODY CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
        {activeTab === 'home' && (
          <HomeSection 
            announcements={announcements} 
            skills={skills} 
            progress={progress}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'skills' && (
          <SkillsSection 
            skills={skills} 
            progress={progress}
            onEnrollSkill={handleEnrollSkill}
            onVoteSkill={handleVoteSkill}
            onSelectSkillDetail={handleSelectSkillDetail}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSection 
            skills={skills} 
            progress={progress}
            quizHistory={quizHistory}
            activeSkillId={activeSkillIdInProfile}
            onSelectSkillDetail={handleSelectSkillDetail}
            onToggleStepCompleted={handleToggleStepCompleted}
            onNavigateToQuiz={handleNavigateToQuiz}
            onNavigateTab={(tab) => setActiveTab(tab)}
            character={character}
            onUpdateCharacter={saveCharacterToStorage}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizSection 
            skills={skills} 
            progress={progress}
            onSaveQuizResult={handleSaveQuizResult}
            preSelectedSkillId={selectedSkillIdForQuiz}
          />
        )}

        {activeTab === 'admin' && (
          <AdminSection 
            skills={skills} 
            announcements={announcements} 
            levelUpQuotes={levelUpQuotes}
            onUpdateSkills={saveSkillsToStorage}
            onUpdateAnnouncements={saveAnnouncementsToStorage}
            onUpdateLevelUpQuotes={saveLevelUpQuotesToStorage}
            onResetToDefaults={handleResetToDefaults}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-primary hover:bg-[#131E1A] text-gray-350 border-t border-[#2A423A] py-6 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <p className="text-gray-400">© 2026 Senior Intern BA — Đồng hành đột phá kỹ năng thực chiến.</p>
          </div>
          <div className="flex items-center gap-4 text-gray-400 font-medium">
            <span>Phiên bản v2.1.0</span>
            <span className="text-emerald-500 font-semibold">Ý tưởng = Thực tế (Waterfall / Agile / Hybrid)</span>
          </div>
        </div>
      </footer>

      {/* LEVEL UP CELEBRATION MODAL */}
      {showLevelUpModal && levelUpData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0d1613]/85 backdrop-blur-md" id="level-up-modal">
          <div className="relative bg-white border border-emerald-500/20 rounded-3xl p-8 max-w-md w-full text-center shadow-[0_20px_50px_rgba(16,185,129,0.35)] overflow-hidden scale-up-anim">
            
            {/* Background glowing rings */}
            <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-amber-500/10 blur-3xl" />

            {/* Glowing Icon */}
            <div className="w-20 h-20 bg-gradient-to-tr from-amber-400 via-yellow-500 to-emerald-500 rounded-2xl flex items-center justify-center text-primary font-black text-3xl shadow-[0_0_30px_rgba(245,158,11,0.5)] mx-auto animate-bounce mb-6">
              👑
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#10b981] bg-emerald-50 px-3 py-1 rounded-full">
                {character.pathType === 'tu_tien' ? 'Đột Phá Cảnh Giới!' : 'Thăng Tiến Vượt Bậc!'}
              </span>
              <h3 className="text-2xl font-black text-gray-900 leading-tight">
                CẤP ĐỘ {levelUpData.newLevel} ĐẠT ĐƯỢC!
              </h3>
            </div>

            {/* Path specific humorous descriptions */}
            <div className="mt-5 p-4 rounded-2xl bg-gray-50 border border-gray-100 text-xs leading-relaxed text-gray-600 italic">
              {character.pathType === 'tu_tien' ? (
                <>
                  "Linh khí chấn động, đỉnh đầu hiện mây ngũ sắc! Chúc mừng đạo hữu <span className="font-bold text-gray-900">{character.name}</span> đã phá tan giam cầm cũ, tiến một bước dài trên con đường đi lên <span className="font-bold text-emerald-600">Senior Intern BA</span>."
                </>
              ) : (
                <>
                  "Sprint kết thúc mĩ mãn! Chúc mừng Intern <span className="font-bold text-gray-900">{character.name}</span> đã hoàn thành chỉ tiêu KPI ảo và được bổ nhiệm cấp bậc mới trên hành trình hướng tới <span className="font-bold text-emerald-600">Chúa Tể Intern BA</span>."
                </>
              )}
            </div>

            {/* Random custom level-up popup quote from SIB Admin system */}
            {selectedQuote && (
              <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-emerald-50 text-left border border-emerald-100 text-xs leading-relaxed text-emerald-900 shadow-xs relative">
                <span className="absolute -top-2.5 -left-1 bg-amber-400 text-[#121F1A] text-[9px] font-black px-2 py-0.5 rounded-full select-none shadow-xs">
                  SẤM NGÔN SIB
                </span>
                <p className="font-semibold text-gray-800 italic mt-1 font-sans">"{selectedQuote.quote}"</p>
                <p className="text-[10px] text-emerald-700 font-black mt-2 text-right">— {selectedQuote.author}</p>
              </div>
            )}

            {/* Grade comparison */}
            <div className="mt-5 flex items-center justify-center gap-3 bg-emerald-50 px-4 py-3 rounded-2xl border border-emerald-100">
              <div className="text-right">
                <p className="text-[10px] text-gray-400 uppercase font-mono">Trước</p>
                <p className="text-xs font-bold text-gray-600">
                  {character.pathType === 'tu_tien' 
                    ? (TU_TIEN_LEVELS[levelUpData.oldLevel - 1] || 'Phàm nhân') 
                    : (BA_LEVELS[levelUpData.oldLevel - 1] || 'Intern BA lỏd')}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-emerald-500 stroke-[3px]" />
              <div className="text-left">
                <p className="text-[10px] text-emerald-600 uppercase font-mono">Bây giờ</p>
                <p className="text-xs font-black text-emerald-700">
                  {character.pathType === 'tu_tien' 
                    ? (TU_TIEN_LEVELS[levelUpData.newLevel - 1] || 'Senior Intern BA') 
                    : (BA_LEVELS[levelUpData.newLevel - 1] || 'Chúa tể Intern BA')}
                </p>
              </div>
            </div>

            {/* Unlocked rewards list */}
            <div className="mt-6 text-left space-y-2">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Phần thưởng thăng cấp nhận được:</p>
              <div className="space-y-1.5 font-sans text-[11px]">
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="text-emerald-500 font-bold">✓</span>
                  <span>Mở khóa Huy hiệu Cấp độ mới tương ứng</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="text-emerald-500 font-bold">✓</span>
                  <span>Nâng cấp Khung viền Avatar: <span className="font-semibold text-emerald-600">{getAvatarFrameStyle(levelUpData.newLevel).label}</span></span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="text-emerald-500 font-bold">✓</span>
                  <span>Giao diện khung phát quang rực rỡ hiển thị trên thanh tiêu đề!</span>
                </div>
              </div>
            </div>

            {/* Accept action */}
            <button
              onClick={() => {
                setShowLevelUpModal(false);
              }}
              className="mt-8 w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-primary font-bold rounded-2xl transition-all shadow-[0_4px_12px_rgba(16,185,129,0.3)] hover:shadow-lg hover:scale-[1.02] cursor-pointer"
              id="close-levelup-modal-btn"
            >
              Nhận Lễ Tất & Tiếp Tục Tu Luyện
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
