import React from 'react';
import { Video, ShieldCheck, Heart, Sparkles, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2 text-white font-extrabold text-xl">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <Video size={18} />
              </div>
              <span>EduStream LMS</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Enterprise-grade Learning Management System featuring signed CloudFront URL streaming,
              asynchronous BullMQ video transcoding pipelines, interactive quizzes, automated PDF
              certificate verification, and double-entry instructor payouts.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-slate-800/80 px-3 py-1.5 rounded-full w-fit border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>All Systems Operational • CloudFront Streaming Active</span>
            </div>
          </div>

          {/* Architecture Highlights */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider text-xs">
              Platform Features
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>• Signed URL Media Protection</li>
              <li>• Adaptive HLS Video Transcoding</li>
              <li>• Throttled Watch Heartbeats (10s)</li>
              <li>• Auto-Graded Quiz Engine</li>
              <li>• Cryptographic PDF Certificates</li>
            </ul>
          </div>

          {/* Roles & Portals */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider text-xs">
              Three-Tier Portals
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <span className="text-emerald-400 font-medium">Student:</span> Resumable playback, notes, Q&A
              </li>
              <li>
                <span className="text-indigo-400 font-medium">Instructor:</span> Drag-and-drop curriculum, payouts
              </li>
              <li>
                <span className="text-purple-400 font-medium">Admin:</span> Course approvals & financial audit
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} EduStream LMS Platform. Final-Year Advanced Engineering Capstone.</p>
          <div className="flex items-center gap-4">
            <span>React 18 / 19 + TypeScript + Vite + Tailwind CSS</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
