import { useState } from 'react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { useUsers, useCreateUser, useDeleteUser } from '@/hooks/useUsers';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Badge } from '@/components/atoms/Badge';
import { Avatar } from '@/components/atoms/Avatar';
import { Spinner } from '@/components/atoms/Spinner';
import { Search, Plus, Trash2, RefreshCw } from 'lucide-react';

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string | undefined>();

  // React Query hooks con caché automático
  const { data: users, isLoading, error, refetch, isFetching } = useUsers({ 
    search, 
    role: roleFilter 
  });
  
  const createUser = useCreateUser();
  const deleteUser = useDeleteUser();

  const handleCreateDemoUser = () => {
    createUser.mutate({
      email: `demo${Date.now()}@example.com`,
      full_name: 'Demo User',
      role: 'operator',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      deleteUser.mutate(id);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-800">Usuarios</h1>
            <p className="text-neutral-600 mt-1">
              Gestiona los usuarios del sistema con caché automático
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
              icon={<RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />}
            >
              {isFetching ? 'Actualizando...' : 'Refrescar'}
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateDemoUser}
              loading={createUser.isPending}
              icon={<Plus size={16} />}
            >
              Crear Usuario Demo
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-neutral-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="Buscar por nombre o email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search size={18} />}
            />
            <div className="flex gap-2">
              <Button
                variant={!roleFilter ? 'primary' : 'outline'}
                onClick={() => setRoleFilter(undefined)}
                size="sm"
              >
                Todos
              </Button>
              <Button
                variant={roleFilter === 'admin' ? 'primary' : 'outline'}
                onClick={() => setRoleFilter('admin')}
                size="sm"
              >
                Admin
              </Button>
              <Button
                variant={roleFilter === 'manager' ? 'primary' : 'outline'}
                onClick={() => setRoleFilter('manager')}
                size="sm"
              >
                Manager
              </Button>
              <Button
                variant={roleFilter === 'operator' ? 'primary' : 'outline'}
                onClick={() => setRoleFilter('operator')}
                size="sm"
              >
                Operator
              </Button>
            </div>
          </div>
        </div>

        {/* Cache Info */}
        <div className="bg-info-50 border border-info-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-info-600 mt-0.5">ℹ️</div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-info-800">
                Caché Activo con React Query
              </p>
              <p className="text-sm text-info-700 mt-1">
                Los datos se cachean por 5 minutos. Los cambios en Supabase se sincronizan automáticamente 
                vía Realtime. {isFetching && '🔄 Actualizando en background...'}
              </p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Spinner size="xl" />
              <p className="mt-4 text-neutral-600">Cargando usuarios...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-error-50 border border-error-200 rounded-lg p-6 text-center">
            <p className="text-error-800 font-semibold">Error al cargar usuarios</p>
            <p className="text-error-600 text-sm mt-2">{error.message}</p>
            <p className="text-error-600 text-sm mt-2">
              Nota: Necesitas crear la tabla 'profiles' en Supabase primero
            </p>
            <Button variant="outline" onClick={() => refetch()} className="mt-4">
              Reintentar
            </Button>
          </div>
        )}

        {/* Users List */}
        {users && users.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 border border-neutral-200 text-center">
            <p className="text-neutral-600 text-lg">No hay usuarios</p>
            <p className="text-neutral-500 text-sm mt-2">
              Crea un usuario demo para comenzar
            </p>
          </div>
        )}

        {users && users.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase">
                      Usuario
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase">
                      Rol
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase">
                      Creado
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-neutral-600 uppercase">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar 
                            fallback={user.full_name || user.email}
                            size="sm"
                          />
                          <span className="font-medium text-neutral-800">
                            {user.full_name || 'Sin nombre'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-neutral-600">
                        {user.email}
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          variant={
                            user.role === 'admin' ? 'error' : 
                            user.role === 'manager' ? 'warning' : 
                            'primary'
                          }
                        >
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-neutral-600 text-sm">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(user.id)}
                          disabled={deleteUser.isPending}
                          icon={<Trash2 size={16} />}
                        >
                          Eliminar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Stats Footer */}
        {users && (
          <div className="bg-white rounded-xl shadow-sm p-4 border border-neutral-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600">
                Total: <strong>{users.length}</strong> usuarios
              </span>
              <span className="text-neutral-500">
                {isFetching ? '🔄 Sincronizando...' : '✅ Datos actualizados'}
              </span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
