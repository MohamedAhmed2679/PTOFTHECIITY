'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home24Regular,
  PeopleTeam24Regular,
  Calendar24Regular,
  Receipt24Regular,
  Money24Regular,
  Shield24Regular,
  Settings24Regular,
  Document24Regular,
  Box24Regular,
} from '@fluentui/react-icons';
import { Button } from '@fluentui/react-components';
import { useAuth } from '@/hooks/useAuth';

const navigation = [
  { name: 'Home', href: '/', icon: Home24Regular },
  { name: 'Recruiting', href: '/recruiting', icon: PeopleTeam24Regular },
  { name: 'HR/ESS', href: '/hr', icon: PeopleTeam24Regular },
  { name: 'Scheduling', href: '/schedule', icon: Calendar24Regular },
  { name: 'Billing', href: '/billing', icon: Receipt24Regular },
  { name: 'Insurance', href: '/insurance', icon: Document24Regular },
  { name: 'Inventory', href: '/inventory', icon: Box24Regular },
  { name: 'Finance', href: '/finance', icon: Money24Regular },
  { name: 'Compliance', href: '/compliance', icon: Shield24Regular },
  { name: 'Admin', href: '/admin', icon: Settings24Regular },
];

export function Navigation() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <nav className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-primary">PT of the City</h1>
        {user && (
          <p className="text-sm text-gray-600 mt-2">{user.displayName}</p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="p-4 border-t border-gray-200">
        <Button appearance="secondary" onClick={logout} className="w-full">
          Sign Out
        </Button>
      </div>
    </nav>
  );
}
