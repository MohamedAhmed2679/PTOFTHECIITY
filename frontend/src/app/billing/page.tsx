'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, Text, Title3, Button, Table, TableHeader, TableRow, TableHeaderCell, TableBody, TableCell } from '@fluentui/react-components';
import axios from 'axios';

interface Invoice {
  id: string;
  invoiceNumber?: string;
  vendorOrPayerRef?: string;
  amount?: number;
  currency: string;
  status: string;
  createdAt: string;
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/invoices`);
      setInvoices(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'text-gray-600',
      OCR_PROCESSING: 'text-blue-600',
      OCR_COMPLETE: 'text-green-600',
      VALIDATION_FAILED: 'text-red-600',
      VALIDATED: 'text-green-700',
      TRANSFERRED: 'text-purple-600',
      ERROR: 'text-red-700',
    };
    return colors[status] || 'text-gray-600';
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title3>Billing & AP Invoices</Title3>
          <Text>Manage invoice OCR, validation, and AP transfer</Text>
        </div>
        <Button appearance="primary">Upload Invoice</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <div className="p-4">
            <Text size={300}>Pending</Text>
            <div className="text-2xl font-bold mt-1">
              {invoices.filter(i => i.status === 'PENDING').length}
            </div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Text size={300}>Processing</Text>
            <div className="text-2xl font-bold mt-1">
              {invoices.filter(i => i.status === 'OCR_PROCESSING').length}
            </div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Text size={300}>Exceptions</Text>
            <div className="text-2xl font-bold mt-1 text-red-600">
              {invoices.filter(i => i.status === 'VALIDATION_FAILED').length}
            </div>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <Text size={300}>Transferred</Text>
            <div className="text-2xl font-bold mt-1 text-green-600">
              {invoices.filter(i => i.status === 'TRANSFERRED').length}
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Invoice #</TableHeaderCell>
              <TableHeaderCell>Vendor</TableHeaderCell>
              <TableHeaderCell>Amount</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Created</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>{invoice.invoiceNumber || 'N/A'}</TableCell>
                <TableCell>{invoice.vendorOrPayerRef || 'N/A'}</TableCell>
                <TableCell>
                  {invoice.amount
                    ? `${invoice.currency} ${invoice.amount.toFixed(2)}`
                    : 'N/A'}
                </TableCell>
                <TableCell>
                  <span className={getStatusColor(invoice.status)}>
                    {invoice.status.replace(/_/g, ' ')}
                  </span>
                </TableCell>
                <TableCell>
                  {new Date(invoice.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Link href={`/billing/invoices/${invoice.id}`}>
                    <Button size="small">View</Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {invoices.length === 0 && !loading && (
          <div className="text-center py-8">
            <Text className="text-gray-500">No invoices found</Text>
          </div>
        )}
      </Card>
    </div>
  );
}
