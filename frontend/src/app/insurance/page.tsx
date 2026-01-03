'use client';

import { Card, Text, Title3 } from '@fluentui/react-components';

export default function InsurancePage() {
  return (
    <div className="p-8">
      <Title3>Insurance & Payer Management</Title3>
      <Text>Manage payers, contracts, claims, and prior authorizations</Text>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
        <Card><div className="p-4"><Text>Payers</Text></div></Card>
        <Card><div className="p-4"><Text>Contracts</Text></div></Card>
        <Card><div className="p-4"><Text>Claims</Text></div></Card>
        <Card><div className="p-4"><Text>Denials</Text></div></Card>
      </div>
    </div>
  );
}
