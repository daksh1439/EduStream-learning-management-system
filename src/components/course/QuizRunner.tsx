import React, { useState } from 'react';
import { Quiz, QuizAttempt } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Award,
  RotateCcw,
  Sparkles,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuizRunnerProps {
  quiz: Quiz;
  onQuizCompleted?: (attempt: QuizAttempt) => void;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({ quiz, onQuizCompleted }) => {
  const { currentOrGuestUser } = useAuth();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [attemptResult, setAttemptResult] = useState<QuizAttempt | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (attemptResult) return; // Prevent changing after submission
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = quiz.questions.length;
  const isAllAnswered = answeredCount === totalQuestions;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const attempt = await api.quizzes.submitAttempt({
        lessonId: quiz.lessonId,
        userId: currentOrGuestUser.id,
        answers: selectedAnswers,
        quiz: {
          questions: quiz.questions.map((q) => ({
            id: q.id,
            correctOptionIndex: q.correctOptionIndex,
          })),
          passingScorePercent: quiz.passingScorePercent,
        },
      });

      setAttemptResult(attempt);
      setIsSubmitting(false);

      if (attempt.passed) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }

      if (onQuizCompleted) onQuizCompleted(attempt);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setAttemptResult(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-6">
      {/* Quiz Header */}
      <div className="border-b border-slate-100 pb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
              Auto-Graded Assessment
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Passing Threshold: {quiz.passingScorePercent}%
            </span>
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">{quiz.title}</h3>
          <p className="text-xs text-slate-500 mt-1">{quiz.description}</p>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-2">
          {!attemptResult && (
            <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700">
              Answered {answeredCount} / {totalQuestions}
            </div>
          )}
        </div>
      </div>

      {/* Result Evaluation Banner (After submission) */}
      {attemptResult && (
        <div
          className={`p-6 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in ${
            attemptResult.passed
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 shadow-inner ${
                attemptResult.passed ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
              }`}
            >
              {attemptResult.passed ? <Award size={36} /> : <XCircle size={36} />}
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h4 className="text-lg font-bold">
                  {attemptResult.passed ? 'Assessment Passed!' : 'Assessment Incomplete'}
                </h4>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    attemptResult.passed ? 'bg-emerald-200 text-emerald-800' : 'bg-rose-200 text-rose-800'
                  }`}
                >
                  Score: {attemptResult.score}%
                </span>
              </div>
              <p className="text-xs mt-1 text-slate-600">
                {attemptResult.passed
                  ? `Great job! You achieved ${attemptResult.score}% (Passing criteria: ${quiz.passingScorePercent}%). Your progress has been updated.`
                  : `You scored ${attemptResult.score}%, which is below the ${quiz.passingScorePercent}% passing threshold. Review the explanations below and retake.`}
              </p>
            </div>
          </div>

          <button
            onClick={handleRetake}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 bg-white shadow-xs hover:shadow-md border border-slate-200 text-slate-800"
          >
            <RotateCcw size={14} />
            <span>Retake Assessment</span>
          </button>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-6">
        {quiz.questions.map((q, qIndex) => {
          const selected = selectedAnswers[q.id];
          const isSubmitted = !!attemptResult;
          const isCorrect = isSubmitted && selected === q.correctOptionIndex;

          return (
            <div
              key={q.id}
              className={`p-5 rounded-2xl border transition-all ${
                isSubmitted
                  ? isCorrect
                    ? 'border-emerald-200 bg-emerald-50/20'
                    : 'border-rose-200 bg-rose-50/20'
                  : 'border-slate-200/80 bg-slate-50/40'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <span className="font-extrabold text-xs uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  Question {qIndex + 1} of {totalQuestions}
                </span>
                {isSubmitted && (
                  <span
                    className={`flex items-center gap-1 text-xs font-bold ${
                      isCorrect ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 size={15} /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle size={15} /> Incorrect
                      </>
                    )}
                  </span>
                )}
              </div>

              <h4 className="font-bold text-slate-900 text-sm mb-4 leading-relaxed">{q.question}</h4>

              {/* Options */}
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selected === optIdx;
                  const isTheCorrectOption = q.correctOptionIndex === optIdx;

                  let optionClasses = 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300';

                  if (isSubmitted) {
                    if (isTheCorrectOption) {
                      optionClasses = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold ring-1 ring-emerald-500';
                    } else if (isSelected && !isTheCorrectOption) {
                      optionClasses = 'border-rose-400 bg-rose-50 text-rose-950 font-medium';
                    } else {
                      optionClasses = 'border-slate-200 bg-slate-50 opacity-60 text-slate-500';
                    }
                  } else if (isSelected) {
                    optionClasses = 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-semibold ring-2 ring-indigo-500/30';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all flex items-start gap-3 cursor-pointer disabled:cursor-default ${optionClasses}`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold ${
                          isSelected
                            ? isSubmitted && !isTheCorrectOption
                              ? 'border-rose-500 bg-rose-500 text-white'
                              : 'border-indigo-600 bg-indigo-600 text-white'
                            : isSubmitted && isTheCorrectOption
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-slate-300 text-slate-500'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span className="flex-1 leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation (revealed after submission) */}
              {isSubmitted && (
                <div className="mt-4 p-3.5 rounded-xl bg-slate-100/90 border border-slate-200 text-xs text-slate-700 space-y-1">
                  <div className="font-bold flex items-center gap-1 text-slate-900">
                    <HelpCircle size={13} className="text-indigo-600" />
                    <span>Explanation:</span>
                  </div>
                  <p className="leading-relaxed">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Button */}
      {!attemptResult && (
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {isAllAnswered ? 'All questions answered.' : `${totalQuestions - answeredCount} questions remaining`}
          </span>
          <button
            onClick={handleSubmit}
            disabled={!isAllAnswered || isSubmitting}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2 disabled:opacity-40"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Submit & Auto-Grade Assessment</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
