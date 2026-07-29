import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useSocketStore } from '../store/socketStore';
import { Button } from '../components/ui/button';
import { LogOut, BookOpen, Users, Settings, Activity } from 'lucide-react';
import { useEffect } from 'react';

export default function DashboardLayout({ allowedRoles }: { allowedRoles: string[] }) {
  const { user, token, logout } = useAuthStore();
  const { connect, disconnect } = useSocketStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      connect(token);
    }
    return () => {
      disconnect();
    };
  }, [token, connect, disconnect]);

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={`/${allowedRoles.includes('FACULTY') ? 'faculty' : 'student'}/login`} replace />;
  }

  const handleLogout = () => {
    logout();
    navigate(`/${user.role.toLowerCase()}/login`);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border/50 bg-card sticky top-0 z-10 backdrop-blur-md glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground">Quiz Platform</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline-block">
              Welcome, <span className="font-medium text-foreground">{user.name}</span>
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline-block">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
        {user.role === 'FACULTY' && (
          <aside className="w-64 hidden lg:block shrink-0">
            <nav className="space-y-2">
              <Button variant="secondary" className="w-full justify-start gap-3">
                <BookOpen className="h-4 w-4" />
                Quizzes
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3">
                <Users className="h-4 w-4" />
                Students
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3">
                <Activity className="h-4 w-4" />
                Live Monitoring
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3">
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </nav>
          </aside>
        )}

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
