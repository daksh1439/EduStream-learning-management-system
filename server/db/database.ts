import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  User,
  Course,
  Enrollment,
  LessonProgress,
  TimestampedNote,
  LessonDiscussion,
  OrderTransaction,
  InstructorPayout,
  AdminRevenueReport,
} from '../../src/types/index';
import {
  initialUsers,
  initialCourses,
  initialEnrollments,
  initialLessonProgress,
  initialNotes,
  initialDiscussions,
  initialTransactions,
  initialPayouts,
  initialAdminReport,
} from '../../src/data/mockData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface DatabaseSchema {
  users: User[];
  courses: Course[];
  enrollments: Enrollment[];
  progress: LessonProgress[];
  notes: TimestampedNote[];
  discussions: LessonDiscussion[];
  transactions: OrderTransaction[];
  payouts: InstructorPayout[];
  adminReport: AdminRevenueReport;
}

class JsonDatabase {
  private data: DatabaseSchema;

  constructor() {
    this.ensureDirectoryExists();
    this.data = this.load();
  }

  private ensureDirectoryExists() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private getInitialData(): DatabaseSchema {
    return {
      users: JSON.parse(JSON.stringify(initialUsers)),
      courses: JSON.parse(JSON.stringify(initialCourses)),
      enrollments: JSON.parse(JSON.stringify(initialEnrollments)),
      progress: JSON.parse(JSON.stringify(initialLessonProgress)),
      notes: JSON.parse(JSON.stringify(initialNotes)),
      discussions: JSON.parse(JSON.stringify(initialDiscussions)),
      transactions: JSON.parse(JSON.stringify(initialTransactions)),
      payouts: JSON.parse(JSON.stringify(initialPayouts)),
      adminReport: JSON.parse(JSON.stringify(initialAdminReport)),
    };
  }

  private load(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && parsed.courses && parsed.users) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Error reading db.json, re-initializing with seed data:', err);
    }

    const initial = this.getInitialData();
    this.saveDirect(initial);
    return initial;
  }

  private saveTimeout: NodeJS.Timeout | null = null;

  private saveDirect(dataToSave: DatabaseSchema) {
    try {
      this.ensureDirectoryExists();
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving db.json to disk:', err);
    }
  }

  public save() {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    this.saveTimeout = setTimeout(() => {
      this.saveDirect(this.data);
      this.saveTimeout = null;
    }, 5000);
  }

  public saveImmediate() {
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
      this.saveTimeout = null;
    }
    this.saveDirect(this.data);
  }

  public resetToDefault() {
    this.data = this.getInitialData();
    this.save();
    return this.data;
  }

  // Getters for collections
  get users(): User[] {
    return this.data.users;
  }

  get courses(): Course[] {
    return this.data.courses;
  }

  get enrollments(): Enrollment[] {
    return this.data.enrollments;
  }

  get progress(): LessonProgress[] {
    return this.data.progress;
  }

  get notes(): TimestampedNote[] {
    return this.data.notes;
  }

  get discussions(): LessonDiscussion[] {
    return this.data.discussions;
  }

  get transactions(): OrderTransaction[] {
    return this.data.transactions;
  }

  get payouts(): InstructorPayout[] {
    return this.data.payouts;
  }

  get adminReport(): AdminRevenueReport {
    return this.data.adminReport;
  }
}

export const db = new JsonDatabase();
