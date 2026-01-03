'use client';

import { Card, Text, Title3, Button } from '@fluentui/react-components';

export default function RecruitingPage() {
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title3>Recruiting (ATS-lite)</Title3>
          <Text>Manage job requisitions, candidates, and hiring pipeline</Text>
        </div>
        <div className="flex gap-2">
          <Button appearance="secondary">New Requisition</Button>
          <Button appearance="primary">Add Candidate</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <div className="p-4">
            <Text size={300}>Open Requisitions</Text>
            <div className="text-2xl font-bold mt-1">12</div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Text size={300}>Active Candidates</Text>
            <div className="text-2xl font-bold mt-1">48</div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Text size={300}>Interviews Scheduled</Text>
            <div className="text-2xl font-bold mt-1">8</div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Text size={300}>Pending Offers</Text>
            <div className="text-2xl font-bold mt-1">3</div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-4">
          <Text weight="semibold" size={400}>Candidate Pipeline</Text>
          <div className="mt-4">
            <Text className="text-gray-600">
              Candidate funnel, application tracking, interview scheduling, and offer management will be displayed here.
            </Text>
          </div>
        </div>
      </Card>
    </div>
  );
}
