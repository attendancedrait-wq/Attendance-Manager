import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { ClassEntry, subjectsForSection } from "@/data/mock";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Ban, ArrowRightLeft, Clock, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Props {
  classes: ClassEntry[];
  section: string;
}

export const CRControlPanel = ({ classes, section }: Props) => {
  const { updateClassStatus, classStatuses } = useApp();
  const today = new Date().toISOString().split("T")[0];

  const [cancelTarget, setCancelTarget] = useState<ClassEntry | null>(null);
  const [swapTarget, setSwapTarget] = useState<ClassEntry | null>(null);
  const [swapTo, setSwapTo] = useState("");
  const [delayTarget, setDelayTarget] = useState<ClassEntry | null>(null);
  const [delayTime, setDelayTime] = useState("");

  const sectionClasses = classes.filter(c => c.section === section);
  const subjects = subjectsForSection[section] || [];

  const getStatus = (classId: string) =>
    classStatuses.find(s => s.classId === classId && s.date === today);

  const handleCancel = () => {
    if (!cancelTarget) return;
    updateClassStatus({ classId: cancelTarget.id, date: today, status: "cancelled" });
    toast.success(`${cancelTarget.subject} cancelled for today`);
    setCancelTarget(null);
  };

  const handleSwap = () => {
    if (!swapTarget || !swapTo) return;
    updateClassStatus({ classId: swapTarget.id, date: today, status: "swapped", swappedTo: swapTo });
    toast.success(`${swapTarget.subject} swapped to ${swapTo}`);
    setSwapTarget(null);
    setSwapTo("");
  };

  const handleDelay = () => {
    if (!delayTarget || !delayTime) return;
    updateClassStatus({ classId: delayTarget.id, date: today, status: "delayed", delayedTime: delayTime });
    toast.success(`${delayTarget.subject} delayed to ${delayTime}`);
    setDelayTarget(null);
    setDelayTime("");
  };

  return (
    <div className="rounded-xl border bg-card p-4 shadow-card sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <h2 className="text-lg font-semibold text-card-foreground">Class Controls</h2>
        <Badge className="bg-warning/15 text-warning border border-warning/30 text-xs">CR Only</Badge>
      </div>

      <div className="space-y-3">
        {sectionClasses.map(cls => {
          const status = getStatus(cls.id);
          const modified = !!status;

          return (
            <div key={cls.id} className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-card-foreground">{cls.subject}</p>
                <p className="text-sm text-muted-foreground">{cls.time}</p>
                {modified && (
                  <Badge variant="outline" className="mt-1 text-xs">
                    <AlertTriangle className="mr-1 h-3 w-3" /> Section-wide change
                  </Badge>
                )}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => setCancelTarget(cls)} disabled={modified}>
                  <Ban className="h-3 w-3" /> Cancel
                </Button>
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => setSwapTarget(cls)} disabled={modified}>
                  <ArrowRightLeft className="h-3 w-3" /> Swap
                </Button>
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => setDelayTarget(cls)} disabled={modified}>
                  <Clock className="h-3 w-3" /> Delay
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cancel Modal */}
      <Dialog open={!!cancelTarget} onOpenChange={() => setCancelTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Class</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to cancel <strong>{cancelTarget?.subject}</strong> for today? This affects the entire section.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>No, keep</Button>
            <Button variant="destructive" onClick={handleCancel}>Yes, cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Swap Modal */}
      <Dialog open={!!swapTarget} onOpenChange={() => { setSwapTarget(null); setSwapTo(""); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Swap Class</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>From</Label>
              <Input value={swapTarget?.subject || ""} disabled />
            </div>
            <div>
              <Label>To</Label>
              <Select value={swapTo} onValueChange={setSwapTo}>
                <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                <SelectContent>
                  {subjects.filter(s => s !== swapTarget?.subject).map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setSwapTarget(null); setSwapTo(""); }}>Cancel</Button>
            <Button onClick={handleSwap} disabled={!swapTo}>Confirm Swap</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delay Modal */}
      <Dialog open={!!delayTarget} onOpenChange={() => { setDelayTarget(null); setDelayTime(""); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delay Class</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Current time: {delayTarget?.time}
            </p>
            <div>
              <Label>New Time</Label>
              <Input placeholder="e.g. 15:30 - 16:30" value={delayTime} onChange={e => setDelayTime(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDelayTarget(null); setDelayTime(""); }}>Cancel</Button>
            <Button onClick={handleDelay} disabled={!delayTime}>Confirm Delay</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
