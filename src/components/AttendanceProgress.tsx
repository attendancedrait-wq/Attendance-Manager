import { motion } from "framer-motion";
import { useMemo } from "react";

interface Props {
  subject: string;
  percentage: number;
}

export const AttendanceProgress = ({ subject, percentage }: Props) => {
  const color = useMemo(() => {
    if (percentage >= 75) return "bg-success";
    if (percentage >= 60) return "bg-warning";
    return "bg-destructive";
  }, [percentage]);

  const textColor = useMemo(() => {
    if (percentage >= 75) return "text-success";
    if (percentage >= 60) return "text-warning";
    return "text-destructive";
  }, [percentage]);

  return (
    <div className="rounded-xl border bg-card p-4 shadow-card">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-card-foreground">{subject}</span>
        <span className={`text-sm font-bold ${textColor}`}>{percentage}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};
