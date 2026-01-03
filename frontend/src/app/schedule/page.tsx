'use client';

import { Card, Text, Title3 } from '@fluentui/react-components';

export default function SchedulePage() {
  return (
    <div className="p-8">
      <Title3>Scheduling & Timesheets</Title3>
      <Text>Manage rosters, shifts, and timesheet approvals</Text>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card><div className="p-4"><Text>Roster</Text></div></Card>
        <Card><div className="p-4"><Text>My Timesheets</Text></div></Card>
        <Card><div className="p-4"><Text>Pending Approvals</Text></div></Card>
      </div>
    </div>
  );
}
