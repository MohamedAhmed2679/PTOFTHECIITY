'use client';

import { Card, Text, Title3 } from '@fluentui/react-components';

export default function HRPage() {
  return (
    <div className="p-8">
      <Title3>HR / ESS (Employee Self-Service)</Title3>
      <Text>Manage employee profiles, PTO requests, benefits, and training</Text>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card><div className="p-4"><Text>My Profile</Text></div></Card>
        <Card><div className="p-4"><Text>PTO Requests</Text></div></Card>
        <Card><div className="p-4"><Text>Training & Certifications</Text></div></Card>
      </div>
    </div>
  );
}
