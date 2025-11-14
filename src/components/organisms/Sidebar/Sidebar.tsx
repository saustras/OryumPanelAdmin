import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  LogOut, 
  ChevronLeft,
  ChevronRight,
  Shield,
  BarChart3,
  FileText
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Avatar } from '@/components/atoms/Avatar';
import { Badge } from '@/components/atoms/Badge';
import { clsx } from 'clsx';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  badge?: string;
  requiredRole?: string;
}

const menuItems: MenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} />, href: '/dashboard' },
  { id: 'users', label: 'Usuarios', icon: <Users size={20} />, href: '/users', requiredRole: 'manager' },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={20} />, href: '/analytics' },
  { id: 'reports', label: 'Reportes', icon: <FileText size={20} />, href: '/reports' },
  { id: 'rbac', label: 'RBAC', icon: <Shield size={20} />, href: '/rbac', requiredRole: 'admin', badge: 'Admin' },
  { id: 'settings', label: 'Configuración', icon: <Settings size={20} />, href: '/settings' },
];

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
}

export function Sidebar({ isCollapsed: controlledCollapsed, onToggle }: SidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const { user, logout, checkPermission } = useAuth();
  const [activeItem, setActiveItem] = useState('dashboard');

  const isCollapsed = controlledCollapsed ?? internalCollapsed;
  
  const handleToggle = () => {
    const newState = !isCollapsed;
    if (onToggle) {
      onToggle(newState);
    } else {
      setInternalCollapsed(newState);
    }
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  // Filter menu items based on permissions
  const visibleMenuItems = menuItems.filter(item => {
    if (!item.requiredRole) return true;
    return checkPermission(item.requiredRole);
  });

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="relative h-screen bg-neutral-900 text-white flex flex-col border-r border-neutral-800"
    >
      {/* Header */}
      <div className="p-4 border-b border-neutral-800">
        <div className="flex items-center justify-between">
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2"
              >
                <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">O</span>
                </div>
                <span className="font-bold text-lg">Orium</span>
              </motion.div>
            )}
          </AnimatePresence>
          
          {isCollapsed && (
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center mx-auto">
              <span className="text-white font-bold text-lg">O</span>
            </div>
          )}
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-b border-neutral-800">
        <div className={clsx('flex items-center gap-3', isCollapsed && 'justify-center')}>
          <Avatar 
            fallback={user?.full_name || user?.email || 'U'} 
            size="md"
            online={true}
          />
          
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex-1 min-w-0"
              >
                <p className="font-semibold text-sm truncate">
                  {user?.full_name || 'Usuario'}
                </p>
                <p className="text-xs text-neutral-400 truncate">
                  {user?.email}
                </p>
                <Badge variant="primary" size="sm" className="mt-1">
                  {user?.role}
                </Badge>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {visibleMenuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setActiveItem(item.id)}
                className={clsx(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                  'hover:bg-neutral-800',
                  activeItem === item.id && 'bg-primary-500/10 text-primary-500',
                  isCollapsed && 'justify-center'
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <span className={clsx(
                  'flex-shrink-0',
                  activeItem === item.id && 'text-primary-500'
                )}>
                  {item.icon}
                </span>
                
                <AnimatePresence mode="wait">
                  {!isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="flex-1 flex items-center justify-between"
                    >
                      <span className="font-medium text-sm">{item.label}</span>
                      {item.badge && (
                        <Badge variant="warning" size="sm">
                          {item.badge}
                        </Badge>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer Actions */}
      <div className="p-4 border-t border-neutral-800 space-y-2">
        <button
          onClick={handleLogout}
          className={clsx(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
            'hover:bg-error-500/10 hover:text-error-500',
            isCollapsed && 'justify-center'
          )}
          title={isCollapsed ? 'Cerrar Sesión' : undefined}
        >
          <LogOut size={20} />
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="font-medium text-sm"
              >
                Cerrar Sesión
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Toggle Button */}
        <button
          onClick={handleToggle}
          className={clsx(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
            'hover:bg-neutral-800',
            isCollapsed && 'justify-center'
          )}
          title={isCollapsed ? 'Expandir' : 'Colapsar'}
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="font-medium text-sm"
              >
                Colapsar
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
