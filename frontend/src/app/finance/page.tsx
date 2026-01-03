'use client';

import { Card, Text, Title3 } from '@fluentui/react-components';

export default function FinancePage() {
  return (
    <div className="p-8">
      <Title3>Finance (Pay/Bill & Close)</Title3>
      <Text>Manage pay rates, bill rates, margins, and period close</Text>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card><div className="p-4"><Text>Pay Rates</Text></div></Card>
        <Card><div className="p-4"><Text>Bill Rates</Text></div></Card>
        <Card><div className="p-4"><Text>Margin Analysis</Text></div></Card>
      </div>
    </div>
  );
}
