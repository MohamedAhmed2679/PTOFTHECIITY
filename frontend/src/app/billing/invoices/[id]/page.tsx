'use client';

import { useParams } from 'next/navigation';
import { Title3, Text, Button } from '@fluentui/react-components';
import { InvoiceViewer } from '@/components/invoices/InvoiceViewer';
import Link from 'next/link';

export default function InvoiceDetailPage() {
  const params = useParams();
  const invoiceId = params?.id as string;

  return (
    <div className="p-8 h-screen flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <Link href="/billing">
            <Button appearance="subtle">← Back to Invoices</Button>
          </Link>
          <Title3 className="mt-2">Invoice Viewer</Title3>
          <Text>Side-by-side PDF and OCR field validation</Text>
        </div>
        <div className="flex gap-2">
          <Button appearance="secondary">Validate</Button>
          <Button appearance="primary">Transfer to AP</Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <InvoiceViewer invoiceId={invoiceId} />
      </div>
    </div>
  );
}
