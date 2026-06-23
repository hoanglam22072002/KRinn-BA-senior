import React, { useState } from 'react';
import { BASkill, UserProgress, QuizHistory } from '../types';
import { 
  Award, Sparkles, BookOpenCheck, HelpCircle, ArrowRight, RotateCcw, 
  CheckCircle, XCircle, AlertCircle, CheckSquare, RefreshCw 
} from 'lucide-react';

interface QuizSectionProps {
  skills: BASkill[];
  progress: UserProgress[];
  onSaveQuizResult: (historyItem: QuizHistory) => void;
  preSelectedSkillId: string | null;
}

export default function QuizSection({
  skills,
  progress,
  onSaveQuizResult,
  preSelectedSkillId
}: QuizSectionProps) {
  // Enrolled skills that have at least 1 quiz question
  const eligibleSkills = skills.filter(
    (skill) => progress.some((p) => p.skillId === skill.id) && skill.quizzes.length > 0
  );

  // States
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(preSelectedSkillId || (eligibleSkills[0]?.id || null));
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [completedQuizzesCount, setCompletedQuizzesCount] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [questionId: string]: number }>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const activeSkill = skills.find((s) => s.id === selectedSkillId);
  const questions = activeSkill?.quizzes || [];
  const currentQuestion = questions[currentQuestionIndex];

  // Actions
  const handleStartQuiz = () => {
    if (!activeSkill || questions.length === 0) return;
    setQuizStarted(true);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setUserAnswers({});
    setQuizFinished(false);
  };

  const handleSelectOption = (index: number) => {
    if (isAnswerSubmitted) return; // Prevent changing after submit
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    
    setIsAnswerSubmitted(true);
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: selectedOption,
    }));

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setIsAnswerSubmitted(false);

    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // Quiz completed!
      const finalScorePercentage = Math.round(( (score + (selectedOption === currentQuestion.correctAnswer ? 1 : 0)) / questions.length) * 100);
      const correctAnswersCount = score + (selectedOption === currentQuestion.correctAnswer ? 1 : 0);
      
      const newHistoryItem: QuizHistory = {
        id: 'hist-' + Date.now(),
        skillId: activeSkill?.id || '',
        skillTitle: activeSkill?.title || '',
        score: finalScorePercentage,
        totalQuestions: questions.length,
        date: new Date().toLocaleString('vi-VN'),
        correctAnswersCount: correctAnswersCount,
      };

      onSaveQuizResult(newHistoryItem);
      setQuizFinished(true);
      setQuizStarted(false);
    }
  };

  const handleResetQuiz = () => {
    setQuizStarted(false);
    setQuizFinished(false);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setUserAnswers({});
  };

  // Render view
  return (
    <div className="space-y-6 animate-fade-in text-gray-800">
      
      {/* Quiz Introduction Banner */}
      {!quizStarted && !quizFinished && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="border-b border-gray-50 pb-4">
            <h2 className="text-xl font-bold font-display text-primary flex items-center gap-2">
              <BookOpenCheck className="w-5 h-5 text-emerald-700" /> Trung tâm Sát hạch Kiến thức BA
            </h2>
            <p className="text-xs text-gray-500">
              Chọn một trong các kỹ năng nghiệp vụ bạn đang thực hành để làm trắc nghiệm kiểm tra trình độ BA thực chiến đa mô hình (Waterfall, Agile, Hybrid).
            </p>
          </div>

          {eligibleSkills.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-600">Bạn chưa có kỹ năng nào đủ điều kiện kiểm tra!</p>
              <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                Vui lòng đi đến thẻ "Skill", chọn đăng ký tham gia một vài khóa học cốt lõi để bắt đầu quá trình ôn luyện & sát hạch.
              </p>
            </div>
          ) : (
            <div className="space-y-4 max-w-xl">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase">Chọn kỹ năng sát hạch:</label>
                <select
                  value={selectedSkillId || ''}
                  onChange={(e) => setSelectedSkillId(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                  id="quiz-skill-select"
                >
                  {eligibleSkills.map((sk) => (
                    <option key={sk.id} value={sk.id}>
                      {sk.title} ({sk.quizzes.length} câu hỏi)
                    </option>
                  ))}
                </select>
              </div>

              {activeSkill && (
                <div className="p-4 bg-primary-tint/30 border border-primary-tint/55 rounded-xl space-y-2 text-xs">
                  <p className="font-bold text-primary">Thông tin đề thi:</p>
                  <ul className="space-y-1 text-gray-600 font-medium list-disc pl-4 leading-relaxed">
                    <li>Kỹ năng: <strong className="text-gray-800">{activeSkill.title}</strong></li>
                    <li>Danh mục: <strong className="text-gray-800">{activeSkill.category}</strong></li>
                    <li>Tổng lượng câu hỏi: <strong className="text-gray-800">{activeSkill.quizzes.length} Câu tình huống</strong></li>
                    <li>Ngưỡng đạt tiêu chuẩn: <strong className="text-emerald-700">50% trở lên</strong></li>
                  </ul>
                </div>
              )}

              <button
                onClick={handleStartQuiz}
                disabled={!selectedSkillId}
                className="px-6 py-3 bg-primary hover:bg-primary-hover text-white font-bold text-sm rounded-xl transition-all shadow-sm flex items-center gap-2"
                id="start-quiz-btn"
              >
                Bắt đầu làm bài thi <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ACTIVE QUIZ SESSION */}
      {quizStarted && currentQuestion && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-6 max-w-2xl mx-auto">
          {/* Progress Header */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <p className="text-xxs font-bold text-gray-400 uppercase tracking-wider">Đang kiểm tra kỹ năng</p>
              <h3 className="text-base font-bold text-primary font-display">{activeSkill?.title}</h3>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-gray-500 font-mono">
                Câu hỏi {currentQuestionIndex + 1} / {questions.length}
              </span>
              <div className="w-24 bg-gray-100 rounded-full h-1.5 mt-1 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Question Text */}
          <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
            <h4 className="text-sm font-bold text-gray-800 leading-relaxed font-sans flex gap-2">
              <HelpCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              {currentQuestion.question}
            </h4>
          </div>

          {/* Answer Options Grid */}
          <div className="space-y-2.5">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOpt = idx === currentQuestion.correctAnswer;

              let optionStyle = 'border-gray-150 hover:bg-gray-50 hover:border-gray-300';
              if (isSelected) {
                optionStyle = 'border-primary bg-primary/5 text-primary ring-1 ring-primary';
              }

              if (isAnswerSubmitted) {
                if (isCorrectOpt) {
                  optionStyle = 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold ring-1 ring-emerald-500';
                } else if (isSelected && !isCorrectOpt) {
                  optionStyle = 'border-red-500 bg-red-50 text-red-800 ring-1 ring-red-400';
                } else {
                  optionStyle = 'border-gray-100 bg-white text-gray-400 opacity-60 pointer-events-none';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  disabled={isAnswerSubmitted}
                  className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm font-medium transition-all duration-200 flex items-center justify-between gap-4 ${optionStyle}`}
                  id={`quiz-option-${idx}`}
                >
                  <span className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-lg text-xs font-bold font-mono flex items-center justify-center border ${
                      isSelected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {option}
                  </span>

                  {/* Icon indicators */}
                  {isAnswerSubmitted && (
                    <span>
                      {isCorrectOpt && <CheckCircle className="w-5 h-5 text-emerald-600" />}
                      {isSelected && !isCorrectOpt && <XCircle className="w-5 h-5 text-red-500" />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback & Explanations panel */}
          {isAnswerSubmitted && (
            <div className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-1.5 ${
              selectedOption === currentQuestion.correctAnswer
                ? 'bg-emerald-50/50 border-emerald-100 text-emerald-950'
                : 'bg-amber-50/50 border-amber-100 text-amber-950'
            }`}>
              <div className="flex items-center gap-1.5 font-bold">
                {selectedOption === currentQuestion.correctAnswer ? (
                  <span className="text-emerald-700 flex items-center gap-1">🎉 TRẢ LỜI CHÍNH XÁC!</span>
                ) : (
                  <span className="text-amber-700 flex items-center gap-1">😅 CHƯA ĐÚNG RỒI!</span>
                )}
              </div>
              <p className="text-gray-600 leading-relaxed font-normal whitespace-pre-wrap">
                <strong className="font-semibold text-gray-800">Giải thích:</strong> {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Actions row */}
          <div className="flex justify-between items-center pt-2.5 border-t border-gray-100">
            <button
              onClick={handleResetQuiz}
              className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-red-500 transition-colors flex items-center gap-1"
            >
              Hủy bài thi
            </button>

            {!isAnswerSubmitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className="px-5 py-2.5 bg-primary disabled:opacity-50 hover:bg-primary-hover text-white font-bold text-xs rounded-xl transition-all shadow-sm"
                id="submit-answer-btn"
              >
                Khóa phương án trả lời
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-primary hover:text-black font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1"
                id="next-question-btn"
              >
                {currentQuestionIndex + 1 === questions.length ? 'Xem kết quả' : 'Câu tiếp theo'} <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* QUIZ SCOREBOARD AND REVIEW */}
      {quizFinished && activeSkill && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-6 max-w-xl mx-auto text-center">
          <div className="mx-auto w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
            <Award className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl md:text-2xl font-bold font-display text-gray-800">Kết quả bài sát hạch</h2>
            <p className="text-xs text-gray-500">
              Bạn vừa hoàn thành đề kiểm tra của kỹ năng <strong className="text-gray-700">{activeSkill.title}</strong>
            </p>
          </div>

          {/* Score percentage card */}
          <div className="bg-primary/5 border border-primary-tint/50 p-6 rounded-2xl max-w-xs mx-auto space-y-1">
            <p className="text-xxs font-bold text-primary-soft uppercase font-sans tracking-widest">Tỉ lệ chính xác</p>
            <p className="text-4xl font-extrabold text-primary font-display">
              {Math.round((score / questions.length) * 100)}%
            </p>
            <p className="text-xs text-gray-500">
              Đúng {score} trên tổng số {questions.length} câu hỏi
            </p>
          </div>

          <p className="text-sm text-gray-600 max-w-md mx-auto">
            { (score / questions.length) >= 0.5 ? (
              <span className="text-emerald-700 font-semibold">🎉 Xuất sắc! Bạn đã vượt qua bài sát hạch kiến thức nghiệp vụ thực tế của kỹ năng này! Hãy duy trì kỹ năng này vào dự án chạy thực tế nhé.</span>
            ) : (
              <span className="text-amber-700 font-semibold">💡 Chưa đạt mốc tiêu chuẩn. Bạn hãy ghé lại trang "Cá nhân/Học tập" đọc thêm giáo trình và tích lũy phản xạ thực tế để thi lại nhé.</span>
            )}
          </p>

          <div className="flex justify-center gap-3 pt-4 border-t border-gray-50">
            <button
              onClick={handleStartQuiz}
              className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Thi lại đề này
            </button>
            <button
              onClick={handleResetQuiz}
              className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Thử kỹ năng khác
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
