'use client';

import { Card, Text, Title3 } from '@fluentui/react-components';

export default function InventoryPage() {
  return (
    <div className="p-8">
      <Title3>Inventory & Demand Planning</Title3>
      <Text>Track stock levels, reservations, and demand forecasts</Text>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card><div className="p-4"><Text>Stock Levels</Text></div></Card>
        <Card><div className="p-4"><Text>Reservations</Text></div></Card>
        <Card><div className="p-4"><Text>Demand Forecasts</Text></div></Card>
      </div>
    </div>
  );
}
