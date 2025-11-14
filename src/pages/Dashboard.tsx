import { DashboardLayout } from '@/layouts/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/atoms/Badge';
import { BarChart3, Users, ShieldCheck, Activity } from 'lucide-react';

export function DashboardPage() {
  const { user } = useAuth();

  const stats = [
    { label: 'Usuarios Activos', value: '1,234', icon: <Users size={24} />, color: 'primary' },
    { label: 'Sesiones Hoy', value: '456', icon: <Activity size={24} />, color: 'success' },
    { label: 'Rate Limits', value: '12', icon: <ShieldCheck size={24} />, color: 'warning' },
    { label: 'Métricas', value: '89%', icon: <BarChart3 size={24} />, color: 'info' },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-neutral-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral-800 mb-2">
                ¡Bienvenido de vuelta, {user?.full_name || user?.email}!
              </h1>
              <p className="text-neutral-600">
                Aquí está el resumen de tu panel de administración
              </p>
            </div>
            <Badge variant="primary" size="lg">
              {user?.role}
            </Badge>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm p-6 border border-neutral-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                  <span className={`text-${stat.color}-600`}>{stat.icon}</span>
                </div>
                <Badge variant={stat.color as any} size="sm">
                  +12%
                </Badge>
              </div>
              <p className="text-2xl font-bold text-neutral-800 mb-1">{stat.value}</p>
              <p className="text-sm text-neutral-600">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-neutral-200">
            <h2 className="text-xl font-bold text-neutral-800 mb-4">Actividad Reciente</h2>
            <div className="space-y-4">
              {[
                { action: 'Nuevo usuario registrado', time: 'Hace 5 min', type: 'success' },
                { action: 'Rate limit activado', time: 'Hace 15 min', type: 'warning' },
                { action: 'Login exitoso', time: 'Hace 30 min', type: 'info' },
                { action: 'Sesión expirada', time: 'Hace 1 hora', type: 'error' },
              ].map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-50">
                  <div className={`w-2 h-2 rounded-full bg-${activity.type}-500`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-neutral-800">{activity.action}</p>
                    <p className="text-xs text-neutral-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-neutral-200">
            <h2 className="text-xl font-bold text-neutral-800 mb-4">Estado del Sistema</h2>
            <div className="space-y-4">
              {[
                { service: 'Supabase Auth', status: 'online', uptime: '99.9%' },
                { service: 'Redis Cache', status: 'online', uptime: '99.5%' },
                { service: 'Pino Logger', status: 'online', uptime: '100%' },
                { service: 'Rate Limiter', status: 'online', uptime: '98.2%' },
              ].map((service, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-neutral-50">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      service.status === 'online' ? 'bg-success-500' : 'bg-error-500'
                    }`} />
                    <span className="font-medium text-neutral-800">{service.service}</span>
                  </div>
                  <span className="text-sm text-neutral-600">{service.uptime}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-neutral-200">
          <h2 className="text-xl font-bold text-neutral-800 mb-4">Acciones Rápidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="p-4 border-2 border-dashed border-neutral-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all">
              <Users size={24} className="text-neutral-600 mb-2" />
              <p className="font-medium text-neutral-800">Gestionar Usuarios</p>
            </button>
            <button className="p-4 border-2 border-dashed border-neutral-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all">
              <BarChart3 size={24} className="text-neutral-600 mb-2" />
              <p className="font-medium text-neutral-800">Ver Reportes</p>
            </button>
            <button className="p-4 border-2 border-dashed border-neutral-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all">
              <ShieldCheck size={24} className="text-neutral-600 mb-2" />
              <p className="font-medium text-neutral-800">Configurar RBAC</p>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
