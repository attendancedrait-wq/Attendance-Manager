import React, { createContext, useContext, useState, useCallback } from "react";
import {
  Student, Role, ClassStatus, AttendanceRecord,
  students as mockStudents,
  initialClassStatuses,
  initialAttendance,
} from "@/data/mock";

interface AuthState {
  user: Student | null;
  isAdmin: boolean;
}

interface AppContextType {
  auth: AuthState;
  login: (usn: string, password: string) => boolean;
  adminLogin: (username: string, password: string) => boolean;
  register: (student: Omit<Student, "role">) => boolean;
  logout: () => void;
  students: Student[];
  classStatuses: ClassStatus[];
  attendance: AttendanceRecord[];
  assignCR: (usn: string) => boolean;
  removeCR: (usn: string) => void;
  updateClassStatus: (status: ClassStatus) => void;
  markAttendance: (record: AttendanceRecord) => void;
  getCRsForSection: (section: string) => Student[];
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState>({ user: null, isAdmin: false });
  const [studentList, setStudentList] = useState<Student[]>(mockStudents);
  const [classStatuses, setClassStatuses] = useState<ClassStatus[]>(initialClassStatuses);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(initialAttendance);

  const login = useCallback((usn: string, password: string) => {
    const found = studentList.find(s => s.usn === usn && s.password === password);
    if (found) { setAuth({ user: found, isAdmin: false }); return true; }
    return false;
  }, [studentList]);

  const adminLogin = useCallback((username: string, password: string) => {
    if (username === "admin" && password === "admin123") {
      setAuth({ user: null, isAdmin: true });
      return true;
    }
    return false;
  }, []);

  const register = useCallback((student: Omit<Student, "role">) => {
    if (studentList.find(s => s.usn === student.usn)) return false;
    const newStudent: Student = { ...student, role: "student" };
    setStudentList(prev => [...prev, newStudent]);
    return true;
  }, [studentList]);

  const logout = useCallback(() => setAuth({ user: null, isAdmin: false }), []);

  const getCRsForSection = useCallback((section: string) =>
    studentList.filter(s => s.section === section && s.role === "cr"),
  [studentList]);

  const assignCR = useCallback((usn: string) => {
    const student = studentList.find(s => s.usn === usn);
    if (!student) return false;
    const crs = studentList.filter(s => s.section === student.section && s.role === "cr");
    if (crs.length >= 2) return false;
    setStudentList(prev => prev.map(s => s.usn === usn ? { ...s, role: "cr" as Role } : s));
    return true;
  }, [studentList]);

  const removeCR = useCallback((usn: string) => {
    setStudentList(prev => prev.map(s => s.usn === usn ? { ...s, role: "student" as Role } : s));
  }, []);

  const updateClassStatus = useCallback((status: ClassStatus) => {
    setClassStatuses(prev => {
      const idx = prev.findIndex(s => s.classId === status.classId && s.date === status.date);
      if (idx >= 0) { const n = [...prev]; n[idx] = status; return n; }
      return [...prev, status];
    });
  }, []);

  const markAttendance = useCallback((record: AttendanceRecord) => {
    setAttendance(prev => {
      const idx = prev.findIndex(r => r.usn === record.usn && r.classId === record.classId && r.date === record.date);
      if (idx >= 0) { const n = [...prev]; n[idx] = record; return n; }
      return [...prev, record];
    });
  }, []);

  return (
    <AppContext.Provider value={{
      auth, login, adminLogin, register, logout,
      students: studentList, classStatuses, attendance,
      assignCR, removeCR, updateClassStatus, markAttendance, getCRsForSection,
    }}>
      {children}
    </AppContext.Provider>
  );
};
