import { Bell, Search, Menu } from 'lucide-react';
import { Badge } from '@/components/atoms/Badge';
import { Avatar } from '@/components/atoms/Avatar';
import { Input } from '@/components/atoms/Input';
import { useAuth } from '@/hooks/useAuth';

interface HeaderProps {
  onMenuClick?: () => void;
  showMenuButton?: boolean;
}

export function Header({ onMenuClick, showMenuButton = false }: HeaderProps) {
  const { user } = useAuth();

  return (
    <header className="bg-white border-b border-neutral-200 sticky top-0 z-40">
      <div className="px-6 py-4 flex items-center justify-between gap-4">
        {/* Left Section */}
        <div className="flex items-center gap-4 flex-1">
          {showMenuButton && (
            <button
              onClick={onMenuClick}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors lg:hidden"
            >
              <Menu size={20} />
            </button>
          )}
          
          <div className="hidden md:block max-w-md w-full">
            <Input
              placeholder="Buscar..."
              leftIcon={<Search size={18} />}
              className="bg-neutral-50 border-neutral-200"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Search Icon for Mobile */}
          <button className="md:hidden p-2 hover:bg-neutral-100 rounded-lg transition-colors">
            <Search size={20} className="text-neutral-600" />
          </button>

          {/* Notifications */}
          <button className="relative p-2 hover:bg-neutral-100 rounded-lg transition-colors">
            <Bell size={20} className="text-neutral-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-error-500 rounded-full" />
          </button>

          {/* User Menu */}
          <div className="flex items-center gap-3 pl-4 border-l border-neutral-200">
            <div className="hidden md:block text-right">
              <p className="text-sm font-semibold text-neutral-800">
                {user?.full_name || 'Usuario'}
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="primary" size="sm">
                  {user?.role}
                </Badge>
              </div>
            </div>
            <Avatar 
              fallback={user?.full_name || user?.email || 'U'}
              size="sm"
              online={true}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
