import React, { useState, useEffect } from 'react';
import { LessonDiscussion } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { SafeImage } from '../common/SafeImage';
import {
  MessageSquare,
  ThumbsUp,
  Clock,
  Send,
  Sparkles,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

interface DiscussionPanelProps {
  courseId: string;
  lessonId: string;
  currentTime: number;
  onSeek: (timestampSec: number) => void;
}

export const DiscussionPanel: React.FC<DiscussionPanelProps> = ({
  courseId,
  lessonId,
  currentTime,
  onSeek,
}) => {
  const { currentOrGuestUser } = useAuth();
  const [discussions, setDiscussions] = useState<LessonDiscussion[]>([]);
  const [filterScope, setFilterScope] = useState<'current' | 'all'>('current');
  const [isAsking, setIsAsking] = useState(false);

  // New question form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [includeTimestamp, setIncludeTimestamp] = useState(true);

  // Reply state
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  useEffect(() => {
    loadDiscussions();
  }, [courseId, lessonId, filterScope]);

  const loadDiscussions = async () => {
    const data = await api.discussions.listDiscussions(
      courseId,
      filterScope === 'current' ? lessonId : undefined
    );
    setDiscussions(data);
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    await api.discussions.createQuestion({
      courseId,
      lessonId,
      user: currentOrGuestUser,
      title: title.trim(),
      content: content.trim(),
      timestampSec: includeTimestamp ? currentTime : undefined,
    });

    setTitle('');
    setContent('');
    setIsAsking(false);
    loadDiscussions();
  };

  const handlePostReply = async (questionId: string) => {
    if (!replyText.trim()) return;
    await api.discussions.addReply(questionId, currentOrGuestUser, replyText.trim());
    setReplyText('');
    setReplyOpenId(null);
    loadDiscussions();
  };

  const handleUpvote = async (questionId: string) => {
    await api.discussions.toggleUpvote(questionId);
    loadDiscussions();
  };

  return (
    <div className="space-y-5">
      {/* Scope Selector & Ask Question CTA */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setFilterScope('current')}
            className={`px-3 py-1 rounded-lg transition-colors ${
              filterScope === 'current'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            This Lesson Q&A
          </button>
          <button
            onClick={() => setFilterScope('all')}
            className={`px-3 py-1 rounded-lg transition-colors ${
              filterScope === 'all'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Course Discussions
          </button>
        </div>

        {!isAsking && (
          <button
            onClick={() => setIsAsking(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            <HelpCircle size={14} />
            <span>Ask a Question</span>
          </button>
        )}
      </div>

      {/* Ask Question Card */}
      {isAsking && (
        <form
          onSubmit={handleAskQuestion}
          className="bg-white border-2 border-indigo-200 rounded-2xl p-5 shadow-lg space-y-4 animate-in fade-in"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-sm">Ask Question to Instructor & Peers</h4>
            <label className="flex items-center gap-2 text-xs text-indigo-600 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={includeTimestamp}
                onChange={(e) => setIncludeTimestamp(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              <span>Tag Video Timestamp ({formatTime(currentTime)})</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Question Title</label>
            <input
              type="text"
              placeholder="e.g. Why does the signed CloudFront URL require an RSA key pair?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Details & Context</label>
            <textarea
              rows={3}
              placeholder="Provide background, error logs, or code details..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div className="flex justify-end gap-2 text-xs">
            <button
              type="button"
              onClick={() => setIsAsking(false)}
              className="px-3 py-1.5 text-slate-600 hover:text-slate-800 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl"
            >
              Post Question
            </button>
          </div>
        </form>
      )}

      {/* Discussions Feed */}
      {discussions.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200/80 p-6">
          <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
            <MessageSquare size={22} />
          </div>
          <h4 className="font-bold text-slate-800 text-sm">No discussions yet</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Have a question regarding this lesson or system design concepts? Be the first to start a conversation.
          </p>
          <button
            onClick={() => setIsAsking(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-50 text-indigo-700 font-semibold rounded-xl text-xs hover:bg-indigo-100 transition-colors"
          >
            <HelpCircle size={14} />
            <span>Ask a Question</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {discussions.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3"
            >
              {/* Question Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <SafeImage
                    src={item.userAvatar}
                    alt={item.userName}
                    fallbackType="avatar"
                    className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{item.userName}</span>
                      {item.userRole === 'instructor' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-700">
                          Instructor
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {item.timestampSec !== undefined && (
                  <button
                    onClick={() => onSeek(item.timestampSec!)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-mono text-xs font-bold transition-colors cursor-pointer"
                    title="Jump to video time where question was asked"
                  >
                    <Clock size={12} />
                    <span>{formatTime(item.timestampSec)}</span>
                  </button>
                )}
              </div>

              {/* Title & Content */}
              <div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">{item.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{item.content}</p>
              </div>

              {/* Actions row: Upvote, Replies toggle */}
              <div className="flex items-center gap-3 pt-2 text-xs">
                <button
                  onClick={() => handleUpvote(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
                    item.hasUpvoted
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-bold'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <ThumbsUp size={13} className={item.hasUpvoted ? 'fill-indigo-600' : ''} />
                  <span>{item.upvotes}</span>
                </button>

                <button
                  onClick={() => setReplyOpenId(replyOpenId === item.id ? null : item.id)}
                  className="text-slate-500 hover:text-indigo-600 font-medium"
                >
                  Reply ({item.replies.length})
                </button>
              </div>

              {/* Replies Thread */}
              {item.replies.length > 0 && (
                <div className="mt-3 pl-4 border-l-2 border-indigo-100 space-y-2.5 pt-2">
                  {item.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className={`p-3 rounded-xl text-xs space-y-1 ${
                        reply.isInstructorResponse
                          ? 'bg-indigo-50/70 border border-indigo-200'
                          : 'bg-slate-50 border border-slate-200/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <SafeImage
                            src={reply.userAvatar}
                            alt={reply.userName}
                            fallbackType="avatar"
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          <span className="font-semibold text-slate-800">{reply.userName}</span>
                          {reply.isInstructorResponse && (
                            <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-600 text-white">
                              <ShieldCheck size={11} />
                              <span>Instructor Response</span>
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {new Date(reply.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed pl-6">{reply.content}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Input Form */}
              {replyOpenId === item.id && (
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    placeholder={`Reply as ${currentOrGuestUser.name} (${currentOrGuestUser.role})...`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handlePostReply(item.id);
                    }}
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => handlePostReply(item.id)}
                    className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 flex items-center gap-1"
                  >
                    <Send size={12} />
                    <span>Post</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
