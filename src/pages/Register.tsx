import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { branches, sections } from "@/data/mock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const Register = () => {
  const { register } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ usn: "", name: "", branch: "", section: "", phone: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.usn) e.usn = "Required";
    if (!form.name) e.name = "Required";
    if (!form.branch) e.branch = "Required";
    if (!form.section) e.section = "Required";
    if (!form.phone) e.phone = "Required";
    else if (!/^\d{10}$/.test(form.phone)) e.phone = "Must be 10 digits";
    if (!form.password) e.password = "Required";
    else if (form.password.length < 6) e.password = "Min 6 characters";
    if (form.password !== form.confirm) e.confirm = "Passwords don't match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    const ok = register({ usn: form.usn, name: form.name, branch: form.branch, section: form.section, phone: form.phone, password: form.password });
    if (ok) { toast.success("Registration successful!"); navigate("/login"); }
    else toast.error("USN already exists");
  };

  const set = (key: string, val: string) => setForm(p => ({ ...p, [key]: val }));

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <GraduationCap className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Create Account</h1>
          <p className="text-sm text-muted-foreground">Join AttendX to track your attendance</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-card p-6 shadow-card">
          <div>
            <Label>USN</Label>
            <Input placeholder="1RV21CS001" value={form.usn} onChange={e => set("usn", e.target.value)} />
            {errors.usn && <p className="mt-1 text-xs text-destructive">{errors.usn}</p>}
          </div>
          <div>
            <Label>Full Name</Label>
            <Input placeholder="John Doe" value={form.name} onChange={e => set("name", e.target.value)} />
            {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Branch</Label>
              <Select value={form.branch} onValueChange={v => set("branch", v)}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{branches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
              </Select>
              {errors.branch && <p className="mt-1 text-xs text-destructive">{errors.branch}</p>}
            </div>
            <div>
              <Label>Section</Label>
              <Select value={form.section} onValueChange={v => set("section", v)}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{sections.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
              {errors.section && <p className="mt-1 text-xs text-destructive">{errors.section}</p>}
            </div>
          </div>
          <div>
            <Label>Phone Number</Label>
            <Input placeholder="9876543210" value={form.phone} onChange={e => set("phone", e.target.value)} />
            {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone}</p>}
          </div>
          <div>
            <Label>Password</Label>
            <div className="relative">
              <Input type={showPw ? "text" : "password"} value={form.password} onChange={e => set("password", e.target.value)} />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPw(!showPw)}>
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password}</p>}
          </div>
          <div>
            <Label>Confirm Password</Label>
            <Input type={showPw ? "text" : "password"} value={form.confirm} onChange={e => set("confirm", e.target.value)} />
            {errors.confirm && <p className="mt-1 text-xs text-destructive">{errors.confirm}</p>}
          </div>

          <Button type="submit" className="w-full">Register</Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="font-medium text-primary hover:underline">Login</Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
};

export default Register;
