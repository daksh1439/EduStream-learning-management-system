import React, { useState } from 'react';
import { Assignment } from '../../types';
import { UploadCloud, CheckCircle2, FileText, Send, Sparkles, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AssignmentViewerProps {
  assignment: Assignment;
  onSubmitted?: () => void;
}

export const AssignmentViewer: React.FC<AssignmentViewerProps> = ({ assignment, onSubmitted }) => {
  const [submissionText, setSubmissionText] = useState('');
  const [fileName, setFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSimulatedFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionText.trim() && !fileName) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      confetti({
        particleCount: 60,
        spread: 60,
      });
      if (onSubmitted) onSubmitted();
    }, 800);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-100 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
            Practical Engineering Assignment
          </span>
          <span className="text-xs text-slate-500 font-medium">Max Score: {assignment.maxScore} pts</span>
        </div>
        <h3 className="text-xl font-extrabold text-slate-900">{assignment.title}</h3>
      </div>

      {/* Instructions */}
      <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-5 space-y-3 text-xs leading-relaxed text-slate-700">
        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
          <FileText size={16} className="text-indigo-600" />
          <span>Assignment Prompt & Requirements</span>
        </h4>
        <div className="whitespace-pre-line text-slate-600">{assignment.instructions}</div>
        <div className="pt-3 border-t border-slate-200 text-slate-500">
          <strong className="text-slate-800">Grading Rubric:</strong> {assignment.rubric}
        </div>
      </div>

      {/* Submission Form */}
      {submitted ? (
        <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 size={32} />
          </div>
          <h4 className="text-lg font-bold">Solution Submitted Successfully!</h4>
          <p className="text-xs text-slate-600 max-w-sm mx-auto">
            Your assignment has been logged into the review queue. Your progress has been updated and your instructor will provide line-by-line feedback.
          </p>
          <div className="text-xs font-mono bg-white px-3 py-1.5 rounded-lg border border-emerald-200 inline-block text-slate-600">
            Submission Hash: sub_assign_{Date.now().toString(36)}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <h4 className="font-bold text-slate-900 text-sm">Submit Your Solution</h4>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Architecture Summary & Code Walkthrough
            </label>
            <textarea
              rows={4}
              placeholder="Describe your design choices, trade-offs made, and how to execute your test suite..."
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
            />
          </div>

          {/* File Upload Box */}
          <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-6 text-center cursor-pointer transition-colors relative">
            <input
              type="file"
              onChange={handleSimulatedFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <UploadCloud size={30} className="mx-auto text-indigo-500 mb-2" />
            <p className="text-xs font-semibold text-slate-700">
              {fileName ? (
                <span className="text-indigo-600 font-bold">{fileName}</span>
              ) : (
                'Drop your source archive (.zip, .tar.gz) or project link here'
              )}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Supports files up to 50MB</p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting || (!submissionText.trim() && !fileName)}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2 disabled:opacity-40"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Send size={14} />
                  <span>Submit Assignment</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
