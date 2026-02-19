import { useMemo } from "react";
import { Navigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { Navbar } from "@/components/Navbar";
import { ClassCard } from "@/components/ClassCard";
import { AttendanceProgress } from "@/components/AttendanceProgress";
import { CalendarView } from "@/components/CalendarView";
import { CRControlPanel } from "@/components/CRControlPanel";
import { classes } from "@/data/mock";
import { motion } from "framer-motion";

const Dashboard = () => {
  const { auth, classStatuses, attendance, markAttendance } = useApp();

  const user = auth.user;
  const today = new Date().toISOString().split("T")[0];
  const sectionClasses = useMemo(() => user ? classes.filter(c => c.section === user.section) : [], [user]);

  const subjectStats = useMemo(() => {
    if (!user) return [];
    const subjects = [...new Set(sectionClasses.map(c => c.subject))];
    return subjects.map(subject => {
      const classIds = sectionClasses.filter(c => c.subject === subject).map(c => c.id);
      const records = attendance.filter(a => a.usn === user.usn && classIds.includes(a.classId));
      const total = records.length;
      const present = records.filter(r => r.present).length;
      const pct = total > 0 ? Math.round((present / total) * 100) : 100;
      return { subject, percentage: pct };
    });
  }, [attendance, sectionClasses, user]);

  if (!user) return <Navigate to="/login" replace />;

  const getStatus = (classId: string) =>
    classStatuses.find(s => s.classId === classId && s.date === today);

  const getAttendance = (classId: string) =>
    attendance.find(a => a.usn === user.usn && a.classId === classId && a.date === today);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-6 lg:grid-cols-5">
          {/* Left: Today's Classes */}
          <div className="space-y-6 lg:col-span-3">
            <div>
              <h2 className="mb-4 text-xl font-bold text-foreground">Today's Classes</h2>
              <div className="space-y-3">
                {sectionClasses.map(cls => {
                  const status = getStatus(cls.id);
                  const rec = getAttendance(cls.id);
                  return (
                    <ClassCard
                      key={cls.id}
                      cls={cls}
                      status={status}
                      alreadyMarked={!!rec}
                      markedPresent={rec?.present}
                      onMark={!rec ? (present) => markAttendance({ usn: user.usn, classId: cls.id, date: today, present }) : undefined}
                    />
                  );
                })}
                {sectionClasses.length === 0 && (
                  <div className="rounded-xl border bg-card p-8 text-center shadow-card">
                    <p className="text-muted-foreground">No classes for your section today</p>
                  </div>
                )}
              </div>
            </div>

            {/* CR Controls */}
            {user.role === "cr" && (
              <CRControlPanel classes={classes} section={user.section} />
            )}

            {/* Calendar */}
            <div>
              <h2 className="mb-4 text-xl font-bold text-foreground">Attendance Calendar</h2>
              <CalendarView section={user.section} classes={classes} />
            </div>
          </div>

          {/* Right: Attendance Summary */}
          <div className="lg:col-span-2">
            <h2 className="mb-4 text-xl font-bold text-foreground">Attendance Summary</h2>
            <div className="space-y-3">
              {subjectStats.map(s => (
                <AttendanceProgress key={s.subject} subject={s.subject} percentage={s.percentage} />
              ))}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Dashboard;
