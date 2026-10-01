import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CurrentUser, UserRole } from '../types';
import { tokenStorage } from '../services/apiClient';
import apiClient from '../services/apiClient';

// ===================== Types =====================

export interface AuthInstitute {
  id: string;
  name: string;
  code: string;
  academicYear: string;
  collegeWorkingDays?: number;
  warningThreshold?: number;
  criticalThreshold?: number;
}

interface AuthContextType {
  currentUser: CurrentUser | null;
  institute: AuthInstitute | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (instituteCode: string, identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const INSTITUTE_STORAGE_KEY = 'aits_institute';

// ===================== Provider =====================

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [institute, setInstitute] = useState<AuthInstitute | null>(() => {
    const raw = localStorage.getItem(INSTITUTE_STORAGE_KEY);
    if (raw) {
      try { return JSON.parse(raw); } catch { return null; }
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await apiClient.get('/auth/me');
      const { user, institute: inst } = res.data.data;
      setCurrentUser({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as UserRole,
        teacherId: user.teacherId,
        departmentId: user.departmentId,
      });
      const instData: AuthInstitute = {
        id: inst.id,
        name: inst.name,
        code: inst.code,
        academicYear: inst.academicYear,
        collegeWorkingDays: inst.collegeWorkingDays,
        warningThreshold: inst.warningThreshold,
        criticalThreshold: inst.criticalThreshold,
      };
      setInstitute(instData);
      localStorage.setItem(INSTITUTE_STORAGE_KEY, JSON.stringify(instData));
    } catch {
      // Token is invalid/expired and refresh failed → clear
      tokenStorage.clearTokens();
      setCurrentUser(null);
      setInstitute(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const login = async (instituteCode: string, identifier: string, password: string): Promise<void> => {
    const res = await apiClient.post('/auth/login', { instituteCode, identifier, password });
    const { accessToken, refreshToken, user, institute: inst } = res.data.data;
    tokenStorage.setTokens(accessToken, refreshToken);

    setCurrentUser({
      id: user.userId,
      name: user.name,
      email: user.email,
      role: user.role as UserRole,
      teacherId: user.teacherId,
      departmentId: user.departmentId,
    });

    const instData: AuthInstitute = {
      id: inst.id,
      name: inst.name,
      code: inst.code,
      academicYear: inst.academicYear,
    };
    setInstitute(instData);
    localStorage.setItem(INSTITUTE_STORAGE_KEY, JSON.stringify(instData));
  };

  const logout = async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Even if server call fails, clear local state
    } finally {
      tokenStorage.clearTokens();
      setCurrentUser(null);
      setInstitute(null);
    }
  };

  const refreshUserProfile = async (): Promise<void> => {
    await loadProfile();
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        institute,
        role: currentUser?.role ?? null,
        isAuthenticated: !!currentUser,
        isLoading,
        login,
        logout,
        refreshUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
