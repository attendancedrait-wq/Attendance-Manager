export type Role = "student" | "cr" | "admin";

export interface Student {
  usn: string;
  name: string;
  branch: string;
  section: string;
  phone: string;
  password: string;
  role: Role;
}

export interface ClassEntry {
  id: string;
  subject: string;
  time: string;
  section: string;
}

export type ClassStatusType = "normal" | "cancelled" | "swapped" | "delayed";

export interface ClassStatus {
  classId: string;
  date: string;
  status: ClassStatusType;
  swappedTo?: string;
  delayedTime?: string;
}

export interface AttendanceRecord {
  usn: string;
  classId: string;
  date: string;
  present: boolean;
}

export const branches = ["CSE", "ECE", "ME", "CE", "EEE", "ISE"];
export const sections = ["A", "B", "C", "D"];

export const students: Student[] = [
  { usn: "1RV21CS001", name: "Aarav Sharma", branch: "CSE", section: "A", phone: "9876543210", password: "pass123", role: "student" },
  { usn: "1RV21CS002", name: "Priya Patel", branch: "CSE", section: "A", phone: "9876543211", password: "pass123", role: "cr" },
  { usn: "1RV21CS003", name: "Rahul Kumar", branch: "CSE", section: "A", phone: "9876543212", password: "pass123", role: "cr" },
  { usn: "1RV21CS004", name: "Sneha Reddy", branch: "CSE", section: "A", phone: "9876543213", password: "pass123", role: "student" },
  { usn: "1RV21CS005", name: "Vikram Singh", branch: "CSE", section: "B", phone: "9876543214", password: "pass123", role: "student" },
  { usn: "1RV21CS006", name: "Ananya Gupta", branch: "CSE", section: "B", phone: "9876543215", password: "pass123", role: "cr" },
  { usn: "1RV21EC001", name: "Karthik Nair", branch: "ECE", section: "A", phone: "9876543216", password: "pass123", role: "student" },
  { usn: "1RV21EC002", name: "Meera Iyer", branch: "ECE", section: "A", phone: "9876543217", password: "pass123", role: "cr" },
];

export const classes: ClassEntry[] = [
  { id: "cls1", subject: "Data Structures", time: "09:00 - 10:00", section: "A" },
  { id: "cls2", subject: "Operating Systems", time: "10:00 - 11:00", section: "A" },
  { id: "cls3", subject: "Database Systems", time: "11:15 - 12:15", section: "A" },
  { id: "cls4", subject: "Computer Networks", time: "13:00 - 14:00", section: "A" },
  { id: "cls5", subject: "Software Engineering", time: "14:00 - 15:00", section: "A" },
  { id: "cls6", subject: "Digital Electronics", time: "09:00 - 10:00", section: "B" },
  { id: "cls7", subject: "Signal Processing", time: "10:00 - 11:00", section: "B" },
];

const today = new Date().toISOString().split("T")[0];

export const initialClassStatuses: ClassStatus[] = [
  { classId: "cls2", date: today, status: "cancelled" },
  { classId: "cls4", date: today, status: "swapped", swappedTo: "Machine Learning" },
  { classId: "cls5", date: today, status: "delayed", delayedTime: "15:30 - 16:30" },
];

export const initialAttendance: AttendanceRecord[] = [
  { usn: "1RV21CS001", classId: "cls1", date: "2026-02-16", present: true },
  { usn: "1RV21CS001", classId: "cls2", date: "2026-02-16", present: true },
  { usn: "1RV21CS001", classId: "cls3", date: "2026-02-16", present: false },
  { usn: "1RV21CS001", classId: "cls4", date: "2026-02-16", present: true },
  { usn: "1RV21CS001", classId: "cls1", date: "2026-02-17", present: true },
  { usn: "1RV21CS001", classId: "cls2", date: "2026-02-17", present: true },
  { usn: "1RV21CS001", classId: "cls3", date: "2026-02-17", present: true },
  { usn: "1RV21CS001", classId: "cls1", date: "2026-02-18", present: false },
  { usn: "1RV21CS001", classId: "cls3", date: "2026-02-18", present: true },
];

export const subjectsForSection: Record<string, string[]> = {
  A: ["Data Structures", "Operating Systems", "Database Systems", "Computer Networks", "Software Engineering", "Machine Learning", "Compiler Design"],
  B: ["Digital Electronics", "Signal Processing", "Microprocessors", "VLSI Design", "Communication Systems"],
};
