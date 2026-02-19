import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ClassEntry, ClassStatus } from "@/data/mock";
import { ClassCard } from "./ClassCard";
import { useApp } from "@/contexts/AppContext";

interface Props {
  section: string;
  classes: ClassEntry[];
}

export const CalendarView = ({ section, classes }: Props) => {
  const { classStatuses, attendance, auth, markAttendance } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const days = useMemo(() => {
    const arr: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) arr.push(null);
    for (let i = 1; i <= daysInMonth; i++) arr.push(i);
    return arr;
  }, [firstDayOfWeek, daysInMonth]);

  const fmt = (d: number) => `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const isPast = (d: number) => {
    const date = new Date(year, month, d);
    date.setHours(0, 0, 0, 0);
    return date < today;
  };

  const isToday = (d: number) => {
    const date = new Date(year, month, d);
    date.setHours(0, 0, 0, 0);
    return date.getTime() === today.getTime();
  };

  const getStatusForClass = (classId: string, date: string): ClassStatus | undefined =>
    classStatuses.find(s => s.classId === classId && s.date === date);

  const isWithin48h = (dateStr: string) => {
    const diff = today.getTime() - new Date(dateStr).getTime();
    return diff <= 48 * 60 * 60 * 1000 && diff >= 0;
  };

  const sectionClasses = classes.filter(c => c.section === section);

  return (
    <div className="rounded-xl border bg-card p-4 shadow-card sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => setCurrentDate(new Date(year, month - 1))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="font-semibold text-card-foreground">
          {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </h3>
        <Button variant="ghost" size="icon" onClick={() => setCurrentDate(new Date(year, month + 1))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;
          const dateStr = fmt(day);
          const past = isPast(day);
          const td = isToday(day);
          const future = !past && !td;

          return (
            <button
              key={day}
              disabled={future}
              onClick={() => (past || td) && setSelectedDate(dateStr)}
              className={`
                aspect-square rounded-lg text-sm transition-colors
                ${td ? "bg-primary font-bold text-primary-foreground" : ""}
                ${past ? "hover:bg-accent text-card-foreground cursor-pointer" : ""}
                ${future ? "text-muted-foreground/40 cursor-not-allowed" : ""}
              `}
            >
              {day}
            </button>
          );
        })}
      </div>

      <Dialog open={!!selectedDate} onOpenChange={() => setSelectedDate(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Classes on {selectedDate && new Date(selectedDate + "T00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {sectionClasses.map(cls => {
              const status = getStatusForClass(cls.id, selectedDate || "");
              const rec = attendance.find(
                a => a.usn === auth.user?.usn && a.classId === cls.id && a.date === selectedDate
              );
              const canEdit = selectedDate ? (!rec && isWithin48h(selectedDate)) : false;

              return (
                <ClassCard
                  key={cls.id}
                  cls={cls}
                  status={status}
                  alreadyMarked={!!rec}
                  markedPresent={rec?.present}
                  onMark={canEdit ? (present) => {
                    if (auth.user && selectedDate) {
                      markAttendance({ usn: auth.user.usn, classId: cls.id, date: selectedDate, present });
                    }
                  } : undefined}
                />
              );
            })}
            {sectionClasses.length === 0 && (
              <p className="py-8 text-center text-muted-foreground">No classes scheduled</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
