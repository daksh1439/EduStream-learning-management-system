import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { initialUsers } from '../data/mockData';

export const GUEST_USER: User = {
  id: 'user-guest',
  name: 'Guest Learner',
  email: 'guest@edustream.io',
  role: 'student',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  bio: 'Guest exploring courses on EduStream',
  headline: 'Prospective Engineer',
  createdAt: '2025-01-01T00:00:00.000Z',
};

interface AuthContextType {
  currentUser: User | null;
  currentOrGuestUser: User;
  users: User[];
  isAuthenticated: boolean;
  login: (email: string, password?: string, role?: UserRole) => { success: boolean; error?: string };
  register: (params: { name: string; email: string; password?: string; role: UserRole }) => { success: boolean; error?: string };
  logout: () => void;
  switchRole: (role: UserRole) => void;
  switchUserById: (userId: string) => void;
  updateCurrentUserProfile: (updates: Partial<User>) => void;
}

const STORAGE_AUTH_USER = 'edustream_auth_current_user';
const STORAGE_USERS = 'edustream_users';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_USERS);
      return stored ? JSON.parse(stored) : initialUsers;
    } catch {
      return initialUsers;
    }
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_AUTH_USER);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    // Default logged in as Alex Morgan (Student) for instant ready-to-test presentation
    return users[0] || initialUsers[0];
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_AUTH_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_AUTH_USER);
    }
  }, [currentUser]);

  const login = (
    email: string,
    _password?: string,
    role?: UserRole
  ): { success: boolean; error?: string } => {
    const trimmedEmail = email.trim().toLowerCase();
    const found = users.find(
      (u) => u.email.toLowerCase() === trimmedEmail && (!role || u.role === role)
    );

    // Sync with backend API
    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: trimmedEmail, role }),
    }).catch(() => {});

    if (found) {
      setCurrentUser(found);
      return { success: true };
    }

    // Auto-create on the fly if new email is used in login
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: email.split('@')[0],
      email: trimmedEmail,
      role: role || 'student',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(trimmedEmail)}`,
      createdAt: new Date().toISOString(),
      bio: role === 'instructor' ? 'Course Instructor' : 'Software Engineering Student',
      headline: role === 'instructor' ? 'Instructor @ EduStream' : 'Student',
    };

    // Sync with backend API
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email: trimmedEmail, role }),
    }).catch(() => {});

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem(STORAGE_USERS, JSON.stringify(updatedUsers));
    setCurrentUser(newUser);
    return { success: true };
  };

  const register = ({
    name,
    email,
    role,
  }: {
    name: string;
    email: string;
    password?: string;
    role: UserRole;
  }): { success: boolean; error?: string } => {
    const trimmedEmail = email.trim().toLowerCase();
    const existing = users.find((u) => u.email.toLowerCase() === trimmedEmail);

    if (existing) {
      return {
        success: false,
        error: 'An account with this email address already exists. Please sign in instead.',
      };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: trimmedEmail,
      role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      createdAt: new Date().toISOString(),
      bio: role === 'instructor' ? 'Course Instructor & Mentor' : 'Software Engineering Student',
      headline: role === 'instructor' ? 'Instructor @ EduStream' : 'Student',
    };

    // Sync with backend API
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email: trimmedEmail, role }),
    }).catch(() => {});

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem(STORAGE_USERS, JSON.stringify(updatedUsers));
    setCurrentUser(newUser);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_AUTH_USER);
  };

  const switchRole = (role: UserRole) => {
    const match = users.find((u) => u.role === role);
    if (match) {
      setCurrentUser(match);
    }
  };

  const switchUserById = (userId: string) => {
    const match = users.find((u) => u.id === userId);
    if (match) {
      setCurrentUser(match);
    }
  };

  const updateCurrentUserProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updated : u)));
  };

  const currentOrGuestUser = currentUser || GUEST_USER;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentOrGuestUser,
        users,
        isAuthenticated: !!currentUser,
        login,
        register,
        logout,
        switchRole,
        switchUserById,
        updateCurrentUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
