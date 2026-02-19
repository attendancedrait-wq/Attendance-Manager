import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Student, Role, ClassStatus, AttendanceRecord } from "@/data/mock";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface AuthState {
  user: Student | null;
  isAdmin: boolean;
}

interface AppContextType {
  auth: AuthState;
  login: (usn: string, password: string) => Promise<boolean>;
  adminLogin: (username: string, password: string) => boolean;
  register: (student: Omit<Student, "role">) => Promise<boolean>;
  logout: () => void;
  students: Student[];
  classStatuses: ClassStatus[];
  attendance: AttendanceRecord[];
  assignCR: (usn: string) => Promise<boolean>;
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

  // Convex Queries
  const convexStudents = useQuery(api.students.getStudents);
  const convexClasses = useQuery(api.main.getClasses);
  const convexClassStatuses = useQuery(api.main.getClassStatuses);
  const convexAttendance = useQuery(api.main.getAttendance);

  // Convex Mutations
  const registerMutation = useMutation(api.students.register);
  const loginMutation = useMutation(api.students.login);
  const updateRoleMutation = useMutation(api.students.updateRole);
  const updateClassStatusMutation = useMutation(api.main.updateClassStatus);
  const markAttendanceMutation = useMutation(api.main.markAttendance);

  // Derived State (Mapping Convex Types to App Types if needed)
  const students = (convexStudents as Student[]) || [];
  const classStatuses = (convexClassStatuses as any[] || []).map(cs => ({
    classId: cs.classId,
    date: cs.date,
    status: cs.status, // "normal" | "cancelled" | "swapped" | "delayed"
    swappedTo: cs.swappedTo,
    delayedTime: cs.delayedTime,
  })) as ClassStatus[];

  const attendance = (convexAttendance as any[] || []).map(a => ({
    usn: a.usn,
    classId: a.classId,
    date: a.date,
    present: a.present
  })) as AttendanceRecord[];

  const login = useCallback(async (usn: string, password: string) => {
    // Check locally first for simple admin check or rely on server
    const user = await loginMutation({ usn, password });
    if (user) {
      setAuth({ user: user as Student, isAdmin: false });
      return true;
    }
    return false;
  }, [loginMutation]);

  const adminLogin = useCallback((username: string, password: string) => {
    if (username === "admin" && password === "admin123") {
      setAuth({ user: null, isAdmin: true });
      return true;
    }
    return false;
  }, []);

  const register = useCallback(async (student: Omit<Student, "role">) => {
    const result = await registerMutation(student);
    return !!result;
  }, [registerMutation]);

  const logout = useCallback(() => setAuth({ user: null, isAdmin: false }), []);

  const getCRsForSection = useCallback((section: string) =>
    students.filter(s => s.section === section && s.role === "cr"),
    [students]);

  const assignCR = useCallback(async (usn: string) => {
    const student = students.find(s => s.usn === usn);
    if (!student) return false;
    const crs = students.filter(s => s.section === student.section && s.role === "cr");
    if (crs.length >= 2) return false;

    await updateRoleMutation({ usn, role: "cr" });
    return true;
  }, [students, updateRoleMutation]);

  const removeCR = useCallback(async (usn: string) => {
    await updateRoleMutation({ usn, role: "student" });
  }, [updateRoleMutation]);

  const updateClassStatus = useCallback((status: ClassStatus) => {
    // Need to map frontend ClassStatus to backend args. 
    // This is tricky because frontend ClassStatus.classId is currently a string like "cls1" locally, 
    // but in Convex it should be a Record ID.
    // For now assuming we are passing the ID string which might need casting.
    updateClassStatusMutation({
      classId: status.classId as Id<"classes">,
      date: status.date,
      status: status.status,
      swappedTo: status.swappedTo,
      delayedTime: status.delayedTime
    });
  }, [updateClassStatusMutation]);

  const markAttendance = useCallback((record: AttendanceRecord) => {
    markAttendanceMutation({
      usn: record.usn,
      classId: record.classId as Id<"classes">,
      date: record.date,
      present: record.present
    });
  }, [markAttendanceMutation]);

  return (
    <AppContext.Provider value={{
      auth, login, adminLogin, register, logout,
      students, classStatuses, attendance,
      assignCR, removeCR, updateClassStatus, markAttendance, getCRsForSection,
    }}>
      {children}
    </AppContext.Provider>
  );
};
