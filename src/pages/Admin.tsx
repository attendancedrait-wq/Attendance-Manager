import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { Navbar } from "@/components/Navbar";
import { sections, students as allStudentData } from "@/data/mock";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RoleBadge } from "@/components/RoleBadge";
import { Users, UserPlus, X, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const Admin = () => {
  const { auth, students, assignCR, removeCR, getCRsForSection } = useApp();
  const [assignSection, setAssignSection] = useState<string | null>(null);
  const [selectedUsn, setSelectedUsn] = useState("");

  if (!auth.isAdmin) return <Navigate to="/admin-login" replace />;

  const handleAssign = () => {
    if (!selectedUsn) return;
    const ok = assignCR(selectedUsn);
    if (ok) toast.success("CR assigned successfully");
    else toast.error("Failed — max 2 CRs per section");
    setAssignSection(null);
    setSelectedUsn("");
  };

  const handleRemove = (usn: string) => {
    removeCR(usn);
    toast.success("CR role removed");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="mb-6 text-2xl font-bold text-foreground">Admin Dashboard</h1>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map(sec => {
              const crs = getCRsForSection(sec);
              const full = crs.length >= 2;
              const sectionStudents = students.filter(s => s.section === sec);

              return (
                <div key={sec} className="rounded-xl border bg-card p-5 shadow-card">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
                        <Users className="h-5 w-5 text-accent-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-card-foreground">Section {sec}</h3>
                        <p className="text-xs text-muted-foreground">{sectionStudents.length} students</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">{crs.length}/2 CRs</Badge>
                  </div>

                  {crs.length > 0 && (
                    <div className="mb-3 space-y-2">
                      {crs.map(cr => (
                        <div key={cr.usn} className="flex items-center justify-between rounded-lg bg-accent/50 px-3 py-2">
                          <div>
                            <p className="text-sm font-medium text-card-foreground">{cr.name}</p>
                            <p className="text-xs text-muted-foreground">{cr.usn}</p>
                          </div>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => handleRemove(cr.usn)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {full ? (
                    <div className="flex items-center gap-1.5 text-xs text-warning">
                      <AlertTriangle className="h-3 w-3" /> Max CRs assigned
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" className="w-full gap-1" onClick={() => setAssignSection(sec)}>
                      <UserPlus className="h-4 w-4" /> Assign CR
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          {/* All Students Table */}
          <div className="mt-8 rounded-xl border bg-card p-5 shadow-card">
            <h2 className="mb-4 text-lg font-semibold text-card-foreground">All Students</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4">USN</th>
                    <th className="pb-2 pr-4">Name</th>
                    <th className="pb-2 pr-4">Branch</th>
                    <th className="pb-2 pr-4">Section</th>
                    <th className="pb-2">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => (
                    <tr key={s.usn} className="border-b last:border-0">
                      <td className="py-2.5 pr-4 font-mono text-xs">{s.usn}</td>
                      <td className="py-2.5 pr-4">{s.name}</td>
                      <td className="py-2.5 pr-4">{s.branch}</td>
                      <td className="py-2.5 pr-4">{s.section}</td>
                      <td className="py-2.5"><RoleBadge role={s.role} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {/* Assign CR Modal */}
        <Dialog open={!!assignSection} onOpenChange={() => { setAssignSection(null); setSelectedUsn(""); }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign CR — Section {assignSection}</DialogTitle>
            </DialogHeader>
            <Select value={selectedUsn} onValueChange={setSelectedUsn}>
              <SelectTrigger><SelectValue placeholder="Select a student" /></SelectTrigger>
              <SelectContent>
                {students
                  .filter(s => s.section === assignSection && s.role === "student")
                  .map(s => (
                    <SelectItem key={s.usn} value={s.usn}>{s.name} ({s.usn})</SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setAssignSection(null); setSelectedUsn(""); }}>Cancel</Button>
              <Button onClick={handleAssign} disabled={!selectedUsn}>Assign</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default Admin;
