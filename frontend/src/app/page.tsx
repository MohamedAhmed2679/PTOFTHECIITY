'use client';

import { Card, Text, Title3, Body1 } from '@fluentui/react-components';
import { PowerBIEmbed } from '@/components/analytics/PowerBIEmbed';
import { useAuth } from '@/hooks/useAuth';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="p-8">
      <div className="mb-8">
        <Title3>Welcome, {user?.displayName || 'User'}!</Title3>
        <Body1>Executive Overview & Analytics Dashboard</Body1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <div className="p-4">
            <Text weight="semibold" size={500}>Time to Fill</Text>
            <div className="text-3xl font-bold mt-2">18 days</div>
            <Text size={200} className="text-green-600">↓ 12% vs last month</Text>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <Text weight="semibold" size={500}>Utilization</Text>
            <div className="text-3xl font-bold mt-2">87%</div>
            <Text size={200} className="text-green-600">↑ 3% vs last month</Text>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <Text weight="semibold" size={500}>Touchless AP</Text>
            <div className="text-3xl font-bold mt-2">72%</div>
            <Text size={200} className="text-yellow-600">Target: 70%</Text>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <Text weight="semibold" size={500}>DSO</Text>
            <div className="text-3xl font-bold mt-2">32 days</div>
            <Text size={200} className="text-red-600">↑ 2 days vs target</Text>
          </div>
        </Card>
      </div>

      <div className="mb-8">
        <Title3 className="mb-4">Power BI Analytics</Title3>
        <Card>
          <PowerBIEmbed />
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <div className="p-4">
            <Text weight="semibold" size={500}>Recent Activity</Text>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between py-2 border-b">
                <Text>5 new candidates applied</Text>
                <Text size={200} className="text-gray-500">2h ago</Text>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <Text>12 invoices pending validation</Text>
                <Text size={200} className="text-gray-500">3h ago</Text>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <Text>8 timesheets awaiting approval</Text>
                <Text size={200} className="text-gray-500">5h ago</Text>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <Text weight="semibold" size={500}>Compliance Alerts</Text>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between py-2 border-b">
                <Text>3 licenses expiring in 30 days</Text>
                <Text size={200} className="text-yellow-600">Warning</Text>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <Text>1 credential expired</Text>
                <Text size={200} className="text-red-600">Critical</Text>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <Text>All staff training up to date</Text>
                <Text size={200} className="text-green-600">OK</Text>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
