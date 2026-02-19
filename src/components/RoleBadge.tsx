import { Badge } from "@/components/ui/badge";
import { Role } from "@/data/mock";
import { Shield, Star, User } from "lucide-react";

const config: Record<Role, { label: string; icon: React.ElementType; className: string }> = {
  admin: { label: "Admin", icon: Shield, className: "bg-destructive text-destructive-foreground" },
  cr: { label: "Class Rep", icon: Star, className: "bg-warning text-warning-foreground" },
  student: { label: "Student", icon: User, className: "bg-secondary text-secondary-foreground" },
};

export const RoleBadge = ({ role }: { role: Role }) => {
  const { label, icon: Icon, className } = config[role];
  return (
    <Badge className={`${className} gap-1 font-medium`}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
};
