import { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Badge } from '@/components/atoms/Badge';
import { Avatar } from '@/components/atoms/Avatar';
import { Spinner } from '@/components/atoms/Spinner';
import { Mail, Search, User } from 'lucide-react';

export function DemoPage() {
  const [loading, setLoading] = useState(false);

  const handleLoadingDemo = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-5xl font-bold text-primary-500 mb-4">
            🎨 Orium Design System
          </h1>
          <p className="text-xl text-neutral-600">
            Componentes atómicos implementados con Tailwind CSS
          </p>
        </div>

        {/* Button Section */}
        <section className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-neutral-800 mb-6">Buttons</h2>
          <div className="space-y-6">
            {/* Variants */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">Variants</h3>
              <div className="flex flex-wrap gap-4">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
              </div>
            </div>

            {/* Sizes */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">Sizes</h3>
              <div className="flex flex-wrap items-center gap-4">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </div>
            </div>

            {/* States */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">States</h3>
              <div className="flex flex-wrap gap-4">
                <Button onClick={handleLoadingDemo} loading={loading}>
                  {loading ? 'Loading...' : 'Click to Load'}
                </Button>
                <Button disabled>Disabled</Button>
                <Button icon={<Mail size={16} />}>With Icon</Button>
                <Button icon={<User size={16} />} iconPosition="right">
                  Icon Right
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Input Section */}
        <section className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-neutral-800 mb-6">Inputs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input label="Email" placeholder="john@example.com" type="email" />
            <Input
              label="Password"
              placeholder="••••••••"
              type="password"
              helperText="Min. 8 characters"
            />
            <Input
              label="Search"
              placeholder="Search..."
              leftIcon={<Search size={18} />}
            />
            <Input
              label="Email with Error"
              placeholder="john@example.com"
              error="Email is required"
            />
            <Input label="Disabled" placeholder="Disabled input" disabled />
            <Input label="With Icons" leftIcon={<Mail size={18} />} rightIcon={<User size={18} />} />
          </div>
        </section>

        {/* Badge Section */}
        <section className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-neutral-800 mb-6">Badges</h2>
          <div className="space-y-6">
            {/* Variants */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">Variants</h3>
              <div className="flex flex-wrap gap-3">
                <Badge variant="primary">Primary</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="info">Info</Badge>
                <Badge variant="neutral">Neutral</Badge>
              </div>
            </div>

            {/* With Dot */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">With Dot Indicator</h3>
              <div className="flex flex-wrap gap-3">
                <Badge variant="success" dot>
                  Active
                </Badge>
                <Badge variant="error" dot>
                  Inactive
                </Badge>
                <Badge variant="warning" dot>
                  Pending
                </Badge>
              </div>
            </div>

            {/* Sizes */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">Sizes</h3>
              <div className="flex flex-wrap items-center gap-3">
                <Badge size="sm">Small</Badge>
                <Badge size="md">Medium</Badge>
                <Badge size="lg">Large</Badge>
              </div>
            </div>
          </div>
        </section>

        {/* Avatar Section */}
        <section className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-neutral-800 mb-6">Avatars</h2>
          <div className="space-y-6">
            {/* Sizes */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">Sizes</h3>
              <div className="flex flex-wrap items-center gap-4">
                <Avatar size="xs" fallback="XS" />
                <Avatar size="sm" fallback="SM" />
                <Avatar size="md" fallback="MD" />
                <Avatar size="lg" fallback="LG" />
                <Avatar size="xl" fallback="XL" />
                <Avatar size="2xl" fallback="2X" />
              </div>
            </div>

            {/* Online Status */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">Online Status</h3>
              <div className="flex flex-wrap items-center gap-4">
                <Avatar fallback="JD" online={true} />
                <Avatar fallback="MS" online={false} />
                <Avatar fallback="AB" size="lg" online={true} />
              </div>
            </div>

            {/* With Names */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">User Cards</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-50">
                  <Avatar fallback="JD" online={true} />
                  <div>
                    <p className="font-semibold text-neutral-800">John Doe</p>
                    <p className="text-sm text-neutral-600">john@example.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-50">
                  <Avatar fallback="MS" online={false} />
                  <div>
                    <p className="font-semibold text-neutral-800">Mary Smith</p>
                    <p className="text-sm text-neutral-600">mary@example.com</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Spinner Section */}
        <section className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-neutral-800 mb-6">Spinners</h2>
          <div className="space-y-6">
            {/* Sizes */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">Sizes</h3>
              <div className="flex flex-wrap items-center gap-6">
                <Spinner size="sm" />
                <Spinner size="md" />
                <Spinner size="lg" />
                <Spinner size="xl" />
              </div>
            </div>

            {/* Colors */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-3">Colors</h3>
              <div className="flex flex-wrap items-center gap-6">
                <Spinner color="primary" />
                <Spinner color="neutral" />
                <div className="bg-neutral-800 p-4 rounded">
                  <Spinner color="white" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center py-8">
          <p className="text-neutral-600">
            ✨ Componentes atómicos listos | Sprint 1 - Día 5-6 completado
          </p>
        </footer>
      </div>
    </div>
  );
}
