import {
  LayoutDashboard,
  ClipboardCheck,
  Calendar,
  FileText,
  BookOpen,
  FolderOpen,
  Users,
  UserCog,
  BookMarked,
  Building2,
  Megaphone,
  Settings,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";

const getUserRole = () => {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return 'faculty';
    const user = JSON.parse(raw);
    return user?.role || 'faculty';
  } catch {
    return 'faculty';
  }
};

// Check if user can add courses (admin and student only)
const canAddCourses = () => {
  const role = getUserRole();
  return role === 'admin' || role === 'student';
};

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: ClipboardCheck, label: "Attendance", path: "/attendance" },
  { icon: Calendar, label: "Timetable", path: "/timetable" },
  { icon: FileText, label: "Exams & Marks", path: "/exams" },
  { icon: BookOpen, label: "Assignments", path: "/assignments" },
  { icon: FolderOpen, label: "Courses", path: "/materials" },
  { icon: Users, label: "Students", path: "/students" },
  { icon: UserCog, label: "Faculty", path: "/faculty" },
  { icon: BookMarked, label: "Library", path: "/library" },
  { icon: Building2, label: "Hostel", path: "/hostel" },
  { icon: Megaphone, label: "Announcements", path: "/announcements" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

// Filter menu items based on role
const getFilteredMenuItems = () => {
  const role = getUserRole();
  if (role === 'faculty') {
    // Faculty can see all items except fees
    return menuItems.filter(item => item.path !== '/fees');
  } else {
    // Students and admins can see all items
    return menuItems;
  }
};

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside 
      className={cn(
        "bg-card border-r transition-all duration-300 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Collapse Toggle */}
      <div className="p-2 flex justify-end border-b">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="h-8 w-8"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Menu Items */}
      <nav className="p-2 space-y-1">
        {getFilteredMenuItems().map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-muted/50 transition-colors"
            activeClassName="bg-primary/10 text-primary font-medium"
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span className="text-sm">{item.label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
