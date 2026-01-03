'use client';

import { useState, useEffect } from 'react';
import { Card, Text, Title3 } from '@fluentui/react-components';
import axios from 'axios';

export default function AdminPage() {
  const [caStatus, setCaStatus] = useState<any>(null);
  const [dlpStatus, setDlpStatus] = useState<any>(null);
  const [pdplStatus, setPdplStatus] = useState<any>(null);

  useEffect(() => {
    fetchStatuses();
  }, []);

  const fetchStatuses = async () => {
    try {
      const [ca, dlp, pdpl] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/ca-status`),
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/dlp-status`),
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/pdpl-compliance`),
      ]);
      setCaStatus(ca.data);
      setDlpStatus(dlp.data);
      setPdplStatus(pdpl.data);
    } catch (error) {
      console.error('Failed to fetch admin statuses:', error);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <Title3>Admin Console</Title3>
        <Text>Security, compliance, and system configuration</Text>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Conditional Access */}
        <Card>
          <div className="p-4">
            <Text weight="semibold" size={400}>Microsoft Entra ID - Conditional Access</Text>
            <div className="mt-4 space-y-2">
              {caStatus?.policies?.map((policy: any, index: number) => (
                <div key={index} className="flex items-center justify-between py-2 border-b">
                  <Text>{policy.name}</Text>
                  <span className={`px-2 py-1 rounded text-xs ${policy.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {policy.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* DLP Status */}
        <Card>
          <div className="p-4">
            <Text weight="semibold" size={400}>Microsoft Purview DLP</Text>
            <div className="mt-4 space-y-2">
              {dlpStatus?.policies?.map((policy: any, index: number) => (
                <div key={index} className="py-2 border-b">
                  <div className="flex items-center justify-between mb-1">
                    <Text weight="semibold">{policy.name}</Text>
                    <span className={`px-2 py-1 rounded text-xs ${policy.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {policy.enabled ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <Text size={200} className="text-gray-600">
                    {policy.scope.join(', ')}
                  </Text>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* PDPL Compliance */}
      <Card>
        <div className="p-4">
          <Text weight="semibold" size={400}>PDPL Compliance (Egypt Law No. 151/2020)</Text>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="border rounded p-3">
              <Text size={300} className="text-gray-600">License Number</Text>
              <Text weight="semibold" className="mt-1">{pdplStatus?.licenseNumber || 'Not Set'}</Text>
            </div>
            <div className="border rounded p-3">
              <Text size={300} className="text-gray-600">Registration Date</Text>
              <Text weight="semibold" className="mt-1">{pdplStatus?.registrationDate || 'Not Set'}</Text>
            </div>
            <div className="border rounded p-3">
              <Text size={300} className="text-gray-600">Breach Notification SLA</Text>
              <Text weight="semibold" className="mt-1">{pdplStatus?.breachSlaHours || 72} hours</Text>
            </div>
          </div>
          
          {pdplStatus?.dpoRegistries && pdplStatus.dpoRegistries.length > 0 && (
            <div className="mt-4">
              <Text weight="semibold" size={300}>Data Protection Officers</Text>
              <div className="mt-2 space-y-2">
                {pdplStatus.dpoRegistries.map((dpo: any) => (
                  <div key={dpo.id} className="border rounded p-3">
                    <Text weight="semibold">{dpo.name}</Text>
                    <Text size={200} className="text-gray-600">{dpo.email}</Text>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
