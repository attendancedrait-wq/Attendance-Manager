import { useApp } from "@/contexts/AppContext";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { RoleBadge } from "@/components/RoleBadge";
import { GraduationCap, LogOut } from "lucide-react";

export const Navbar = () => {
  const { auth, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <GraduationCap className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">AttendX</span>
        </Link>

        <div className="flex items-center gap-3">
          {auth.isAdmin && (
            <>
              <RoleBadge role="admin" />
              <span className="text-sm font-medium text-muted-foreground">Administrator</span>
            </>
          )}
          {auth.user && (
            <>
              <RoleBadge role={auth.user.role} />
              <span className="hidden text-sm font-medium text-muted-foreground sm:inline">
                {auth.user.name} · {auth.user.branch}-{auth.user.section}
              </span>
            </>
          )}
          {(auth.user || auth.isAdmin) && (
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-muted-foreground">
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
