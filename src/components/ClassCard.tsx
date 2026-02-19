import { motion } from "framer-motion";
import { ClassEntry, ClassStatus, ClassStatusType } from "@/data/mock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, Ban, ArrowRightLeft, Clock } from "lucide-react";
import { useState } from "react";

interface Props {
  cls: ClassEntry;
  status?: ClassStatus;
  onMark?: (present: boolean) => void;
  alreadyMarked?: boolean;
  markedPresent?: boolean;
}

const statusConfig: Record<ClassStatusType, { label: string; color: string; icon: React.ElementType }> = {
  normal: { label: "Scheduled", color: "bg-secondary text-secondary-foreground", icon: Check },
  cancelled: { label: "Cancelled", color: "bg-muted text-muted-foreground", icon: Ban },
  swapped: { label: "Swapped", color: "bg-warning/15 text-warning border border-warning/30", icon: ArrowRightLeft },
  delayed: { label: "Delayed", color: "bg-info/15 text-info border border-info/30", icon: Clock },
};

export const ClassCard = ({ cls, status, onMark, alreadyMarked, markedPresent }: Props) => {
  const [justMarked, setJustMarked] = useState(false);
  const st = status?.status || "normal";
  const cfg = statusConfig[st];
  const Icon = cfg.icon;
  const isCancelled = st === "cancelled";

  const handleMark = (present: boolean) => {
    onMark?.(present);
    setJustMarked(true);
  };

  const displaySubject = st === "swapped" ? status?.swappedTo : cls.subject;
  const displayTime = st === "delayed" ? status?.delayedTime : cls.time;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border bg-card p-4 shadow-card transition-shadow hover:shadow-card-hover ${isCancelled ? "opacity-60" : ""}`}
    >
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-card-foreground">{displaySubject}</h3>
          <p className="text-sm text-muted-foreground">{displayTime}</p>
          {st === "swapped" && (
            <p className="mt-1 text-xs text-muted-foreground">
              Originally: {cls.subject}
            </p>
          )}
        </div>
        <Badge className={`${cfg.color} gap-1 text-xs`}>
          <Icon className="h-3 w-3" />
          {cfg.label}
        </Badge>
      </div>

      {onMark && !isCancelled && (
        <div className="flex gap-2">
          {alreadyMarked || justMarked ? (
            <div className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-success" />
              <span className="text-muted-foreground">
                Marked {(markedPresent ?? true) ? "Present" : "Absent"}
              </span>
            </div>
          ) : (
            <>
              <Button size="sm" className="flex-1 gap-1 bg-success hover:bg-success/90 text-success-foreground" onClick={() => handleMark(true)}>
                <Check className="h-4 w-4" /> Present
              </Button>
              <Button size="sm" variant="outline" className="flex-1 gap-1 border-destructive/30 text-destructive hover:bg-destructive/10" onClick={() => handleMark(false)}>
                <X className="h-4 w-4" /> Absent
              </Button>
            </>
          )}
        </div>
      )}
    </motion.div>
  );
};
