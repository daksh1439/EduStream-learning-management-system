import React, { useState } from 'react';
import { Section, Lesson, LessonType } from '../../types';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  Plus,
  Trash2,
  Video,
  HelpCircle,
  FileText,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight,
  Clock,
  Sparkles,
  Save,
} from 'lucide-react';

interface CurriculumBuilderProps {
  sections: Section[];
  onSave: (sections: Section[]) => void;
}

// Sortable Lesson Item
const SortableLessonItem: React.FC<{
  lesson: Lesson;
  sectionId: string;
  onUpdate: (updated: Lesson) => void;
  onDelete: (id: string) => void;
}> = ({ lesson, sectionId, onUpdate, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lesson.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const typeIconMap: Record<LessonType, React.ReactNode> = {
    video: <Video size={14} className="text-indigo-600" />,
    quiz: <HelpCircle size={14} className="text-amber-600" />,
    assignment: <FileText size={14} className="text-purple-600" />,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3 shadow-2xs hover:border-indigo-300 transition-all text-xs"
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 p-1 rounded"
          title="Drag to reorder lesson"
        >
          <GripVertical size={15} />
        </button>

        <div className="p-1.5 rounded-lg bg-slate-100 shrink-0">
          {typeIconMap[lesson.type]}
        </div>

        <input
          type="text"
          value={lesson.title}
          onChange={(e) => onUpdate({ ...lesson, title: e.target.value })}
          className="font-medium text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-white outline-none px-1.5 py-0.5 rounded transition-colors flex-1 truncate"
        />
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Lesson type badge */}
        <span className="capitalize px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
          {lesson.type}
        </span>

        {/* Duration input */}
        <div className="flex items-center gap-1 text-slate-500 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
          <Clock size={11} />
          <input
            type="number"
            min={1}
            value={Math.round(lesson.durationSec / 60)}
            onChange={(e) =>
              onUpdate({ ...lesson, durationSec: Math.max(1, parseInt(e.target.value) || 1) * 60 })
            }
            className="w-10 text-center font-mono font-bold bg-transparent outline-none text-slate-800"
          />
          <span>min</span>
        </div>

        {/* Free Preview Toggle */}
        <button
          onClick={() => onUpdate({ ...lesson, isPreview: !lesson.isPreview })}
          className={`px-2 py-1 rounded-lg border font-semibold flex items-center gap-1 transition-all ${
            lesson.isPreview
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
              : 'border-slate-200 text-slate-400 hover:text-slate-600'
          }`}
          title="Toggle free preview access for unenrolled prospective students"
        >
          {lesson.isPreview ? <Eye size={12} /> : <EyeOff size={12} />}
          <span>{lesson.isPreview ? 'Preview' : 'Locked'}</span>
        </button>

        {/* Delete */}
        <button
          onClick={() => onDelete(lesson.id)}
          className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition-colors"
          title="Delete lesson"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

// Section Component
const SortableSectionCard: React.FC<{
  section: Section;
  onUpdateSection: (updated: Section) => void;
  onDeleteSection: (sectionId: string) => void;
  onAddLesson: (sectionId: string, type: LessonType) => void;
}> = ({ section, onUpdateSection, onDeleteSection, onAddLesson }) => {
  const [collapsed, setCollapsed] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleLessonUpdate = (updatedLesson: Lesson) => {
    onUpdateSection({
      ...section,
      lessons: section.lessons.map((l) => (l.id === updatedLesson.id ? updatedLesson : l)),
    });
  };

  const handleLessonDelete = (lessonId: string) => {
    onUpdateSection({
      ...section,
      lessons: section.lessons.filter((l) => l.id !== lessonId),
    });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 p-1"
            title="Drag section to reorder"
          >
            <GripVertical size={16} />
          </button>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-slate-500 hover:text-slate-800 p-1"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
          </button>

          <input
            type="text"
            value={section.title}
            onChange={(e) => onUpdateSection({ ...section, title: e.target.value })}
            className="font-bold text-slate-900 text-sm bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-white outline-none px-2 py-0.5 rounded transition-all flex-1"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">
            {section.lessons.length} {section.lessons.length === 1 ? 'lesson' : 'lessons'}
          </span>
          <button
            onClick={() => onDeleteSection(section.id)}
            className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-200 transition-colors"
            title="Delete section"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Lessons Sortable List */}
      {!collapsed && (
        <div className="space-y-2 pt-2 pl-4 border-l-2 border-indigo-200/60 ml-3">
          <SortableContext
            items={section.lessons.map((l) => l.id)}
            strategy={verticalListSortingStrategy}
          >
            {section.lessons.map((lesson) => (
              <SortableLessonItem
                key={lesson.id}
                lesson={lesson}
                sectionId={section.id}
                onUpdate={handleLessonUpdate}
                onDelete={handleLessonDelete}
              />
            ))}
          </SortableContext>

          {/* Add Lesson Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs text-slate-400 font-medium">Add to section:</span>
            <button
              onClick={() => onAddLesson(section.id, 'video')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 text-indigo-700 border border-slate-200 hover:border-indigo-300 text-xs font-semibold transition-colors"
            >
              <Video size={12} />
              <span>+ Video Lesson</span>
            </button>
            <button
              onClick={() => onAddLesson(section.id, 'quiz')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 text-amber-700 border border-slate-200 hover:border-amber-300 text-xs font-semibold transition-colors"
            >
              <HelpCircle size={12} />
              <span>+ Quiz</span>
            </button>
            <button
              onClick={() => onAddLesson(section.id, 'assignment')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-purple-50 text-purple-700 border border-slate-200 hover:border-purple-300 text-xs font-semibold transition-colors"
            >
              <FileText size={12} />
              <span>+ Assignment</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const CurriculumBuilder: React.FC<CurriculumBuilderProps> = ({ sections, onSave }) => {
  const [curriculum, setCurriculum] = useState<Section[]>(sections);
  const [hasChanges, setHasChanges] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    // Check if dragging a section
    const activeSectionIndex = curriculum.findIndex((s) => s.id === active.id);
    const overSectionIndex = curriculum.findIndex((s) => s.id === over.id);

    if (activeSectionIndex >= 0 && overSectionIndex >= 0) {
      const updated = arrayMove(curriculum, activeSectionIndex, overSectionIndex).map(
        (sec, idx) => ({ ...sec, order: idx + 1 })
      );
      setCurriculum(updated);
      setHasChanges(true);
      return;
    }

    // Check if dragging a lesson within a section
    for (const section of curriculum) {
      const activeLessonIdx = section.lessons.findIndex((l) => l.id === active.id);
      const overLessonIdx = section.lessons.findIndex((l) => l.id === over.id);

      if (activeLessonIdx >= 0 && overLessonIdx >= 0) {
        const updatedLessons = arrayMove(section.lessons, activeLessonIdx, overLessonIdx).map(
          (les, idx) => ({ ...les, order: idx + 1 })
        );
        const updatedSections = curriculum.map((s) =>
          s.id === section.id ? { ...s, lessons: updatedLessons } : s
        );
        setCurriculum(updatedSections);
        setHasChanges(true);
        return;
      }
    }
  };

  const handleAddSection = () => {
    const newSection: Section = {
      id: `sec-${Date.now()}`,
      courseId: curriculum[0]?.courseId || 'course-draft',
      title: `Section ${curriculum.length + 1}: New Curriculum Module`,
      order: curriculum.length + 1,
      lessons: [],
    };
    setCurriculum([...curriculum, newSection]);
    setHasChanges(true);
  };

  const handleAddLesson = (sectionId: string, type: LessonType) => {
    const updated = curriculum.map((sec) => {
      if (sec.id !== sectionId) return sec;
      const newLesson: Lesson = {
        id: `les-${Date.now()}`,
        sectionId: sec.id,
        courseId: sec.courseId,
        title: `${type === 'video' ? 'Video' : type === 'quiz' ? 'Quiz' : 'Assignment'}: Untitled Lesson`,
        type,
        durationSec: type === 'video' ? 600 : 900,
        order: sec.lessons.length + 1,
        isPreview: false,
        streamUrl:
          type === 'video'
            ? 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
            : undefined,
      };
      return {
        ...sec,
        lessons: [...sec.lessons, newLesson],
      };
    });
    setCurriculum(updated);
    setHasChanges(true);
  };

  const handleUpdateSection = (updatedSection: Section) => {
    const updated = curriculum.map((s) => (s.id === updatedSection.id ? updatedSection : s));
    setCurriculum(updated);
    setHasChanges(true);
  };

  const handleDeleteSection = (sectionId: string) => {
    const updated = curriculum.filter((s) => s.id !== sectionId);
    setCurriculum(updated);
    setHasChanges(true);
  };

  const handleSave = () => {
    onSave(curriculum);
    setHasChanges(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">Interactive Curriculum Builder</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Drag to reorder sections and lessons. Toggle free previews for promotional lessons.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleAddSection}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            <Plus size={14} />
            <span>Add New Section</span>
          </button>

          <button
            onClick={handleSave}
            disabled={!hasChanges}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20 transition-all disabled:opacity-40"
          >
            <Save size={14} />
            <span>Save Curriculum</span>
          </button>
        </div>
      </div>

      {/* DndContext */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={curriculum.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {curriculum.map((section) => (
              <SortableSectionCard
                key={section.id}
                section={section}
                onUpdateSection={handleUpdateSection}
                onDeleteSection={handleDeleteSection}
                onAddLesson={handleAddLesson}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};
