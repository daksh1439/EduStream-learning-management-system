import React, { useState, useEffect } from 'react';
import { TimestampedNote } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Bookmark, Clock, Trash2, Download, Plus, FileText } from 'lucide-react';

interface NotesPanelProps {
  courseId: string;
  lessonId: string;
  currentTime: number;
  onSeek: (timestampSec: number) => void;
}

export const NotesPanel: React.FC<NotesPanelProps> = ({
  courseId,
  lessonId,
  currentTime,
  onSeek,
}) => {
  const { currentOrGuestUser } = useAuth();
  const [notes, setNotes] = useState<TimestampedNote[]>([]);
  const [noteText, setNoteText] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [filterScope, setFilterScope] = useState<'current' | 'all'>('current');

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  useEffect(() => {
    loadNotes();
  }, [courseId, lessonId, filterScope]);

  const loadNotes = async () => {
    const data = await api.notes.listNotes(courseId, filterScope === 'current' ? lessonId : undefined);
    setNotes(data);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    await api.notes.addNote({
      userId: currentOrGuestUser.id,
      courseId,
      lessonId,
      timestampSec: currentTime,
      text: noteText.trim(),
    });

    setNoteText('');
    setIsAdding(false);
    loadNotes();
  };

  const handleDeleteNote = async (noteId: string) => {
    await api.notes.deleteNote(noteId);
    loadNotes();
  };

  const handleExportNotes = () => {
    const content = notes
      .map(
        (n, i) =>
          `${i + 1}. [${formatTime(n.timestampSec)}] ${n.text} (${new Date(n.createdAt).toLocaleDateString()})`
      )
      .join('\n\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EduStream_Notes_${courseId}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Top action row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setFilterScope('current')}
            className={`px-3 py-1 rounded-lg transition-colors ${
              filterScope === 'current'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Current Lesson
          </button>
          <button
            onClick={() => setFilterScope('all')}
            className={`px-3 py-1 rounded-lg transition-colors ${
              filterScope === 'all'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Course Notes
          </button>
        </div>

        <div className="flex items-center gap-2">
          {notes.length > 0 && (
            <button
              onClick={handleExportNotes}
              className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-600 font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-indigo-200 transition-colors"
            >
              <Download size={13} />
              <span>Export</span>
            </button>
          )}

          {!isAdding && (
            <button
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              <Plus size={14} />
              <span>Capture Note at {formatTime(currentTime)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Adding Note Card */}
      {isAdding && (
        <form
          onSubmit={handleAddNote}
          className="bg-white border-2 border-indigo-200 rounded-2xl p-4 shadow-md space-y-3 animate-in fade-in"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-indigo-700 flex items-center gap-1">
              <Clock size={14} />
              Timestamp: {formatTime(currentTime)}
            </span>
            <span className="text-slate-400">Clicking this note later will jump to this time</span>
          </div>

          <textarea
            autoFocus
            rows={3}
            placeholder="Type your architectural notes, code snippets, or key takeaways..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="w-full text-sm p-3 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
          />

          <div className="flex justify-end gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNoteText('');
              }}
              className="px-3 py-1.5 text-slate-600 hover:text-slate-800 font-medium rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!noteText.trim()}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              Save Note
            </button>
          </div>
        </form>
      )}

      {/* Notes List */}
      {notes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200/80 p-6">
          <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto mb-3">
            <Bookmark size={22} />
          </div>
          <h4 className="font-bold text-slate-800 text-sm">No notes recorded yet</h4>
          <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 mb-4">
            Click the "Capture Note" button while watching any video to record timestamped takeaways.
          </p>
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-50 text-indigo-700 font-semibold rounded-xl text-xs hover:bg-indigo-100 transition-colors"
          >
            <Plus size={14} />
            <span>Add First Note at {formatTime(currentTime)}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notes.map((note) => (
            <div
              key={note.id}
              className="group bg-white rounded-xl border border-slate-200/80 p-3.5 hover:border-indigo-300 transition-all flex items-start justify-between gap-3 shadow-xs"
            >
              <div className="flex-1">
                <button
                  onClick={() => onSeek(note.timestampSec)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-mono text-xs font-bold transition-colors mb-1.5 cursor-pointer"
                  title="Jump video playback to this timestamp"
                >
                  <Clock size={12} />
                  <span>{formatTime(note.timestampSec)}</span>
                </button>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">{note.text}</p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {new Date(note.createdAt).toLocaleDateString()}
                </span>
              </div>

              <button
                onClick={() => handleDeleteNote(note.id)}
                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-slate-100 transition-all"
                title="Delete note"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
