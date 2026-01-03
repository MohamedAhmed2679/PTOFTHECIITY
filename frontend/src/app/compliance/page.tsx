'use client';

import { useState, useEffect } from 'react';
import { Card, Text, Title3 } from '@fluentui/react-components';
import axios from 'axios';

export default function CompliancePage() {
  const [expiringLicenses, setExpiringLicenses] = useState<any[]>([]);

  useEffect(() => {
    fetchExpiringLicenses();
  }, []);

  const fetchExpiringLicenses = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/compliance/licenses/expiring?days=90`);
      setExpiringLicenses(response.data);
    } catch (error) {
      console.error('Failed to fetch expiring licenses:', error);
    }
  };

  return (
    <div className="p-8">
      <Title3>Compliance & Credentialing</Title3>
      <Text>Monitor licenses, certifications, training, and audit logs</Text>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 mb-6">
        <Card>
          <div className="p-4">
            <Text size={300}>Expiring in 30 Days</Text>
            <div className="text-2xl font-bold mt-1 text-yellow-600">
              {expiringLicenses.filter(l => {
                const days = Math.floor((new Date(l.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                return days <= 30;
              }).length}
            </div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Text size={300}>Expiring in 60 Days</Text>
            <div className="text-2xl font-bold mt-1 text-yellow-500">
              {expiringLicenses.filter(l => {
                const days = Math.floor((new Date(l.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                return days > 30 && days <= 60;
              }).length}
            </div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Text size={300}>Expiring in 90 Days</Text>
            <div className="text-2xl font-bold mt-1 text-gray-600">
              {expiringLicenses.filter(l => {
                const days = Math.floor((new Date(l.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                return days > 60 && days <= 90;
              }).length}
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-4">
          <Text weight="semibold" size={400}>Upcoming License Expirations</Text>
          <div className="mt-4 space-y-2">
            {expiringLicenses.slice(0, 10).map((license) => (
              <div key={license.id} className="flex items-center justify-between py-2 border-b">
                <div>
                  <Text weight="semibold">{license.worker.user.displayName}</Text>
                  <Text size={200} className="text-gray-600"> - {license.type}</Text>
                </div>
                <Text size={200} className="text-gray-600">
                  Expires: {new Date(license.expiryDate).toLocaleDateString()}
                </Text>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
