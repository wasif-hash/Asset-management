import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';
import { useLogout } from '@/features/auth/hooks/useAuth';

export function Topbar() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    navigate('/login');
  };

  return (
    <header className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
      <span className="font-semibold">Asset Management System</span>
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/profile')}
          className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          {user?.name} ({user?.role})
        </button>
        <Button size="sm" variant="outline" onClick={handleLogout}>
          Logout
        </Button>
      </div>
    </header>
  );
}
