'use client';

import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Card, Text, Button, Spinner } from '@fluentui/react-components';
import axios from 'axios';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

interface OcrField {
  id: string;
  fieldName: string;
  fieldValue: string;
  confidence: number;
  bboxJson?: {
    pageNumber: number;
    polygon: number[][];
  };
}

interface InvoiceViewerProps {
  invoiceId: string;
}

export function InvoiceViewer({ invoiceId }: InvoiceViewerProps) {
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [ocrFields, setOcrFields] = useState<OcrField[]>([]);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoiceData();
  }, [invoiceId]);

  const fetchInvoiceData = async () => {
    try {
      const [pdfResponse, fieldsResponse] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/invoices/${invoiceId}/pdf`, {
          responseType: 'blob',
        }),
        axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/invoices/${invoiceId}/ocr-fields`),
      ]);

      const pdfBlob = new Blob([pdfResponse.data], { type: 'application/pdf' });
      const pdfObjectUrl = URL.createObjectURL(pdfBlob);
      setPdfUrl(pdfObjectUrl);
      setOcrFields(fieldsResponse.data);
    } catch (error) {
      console.error('Failed to fetch invoice data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  const handleFieldClick = (field: OcrField) => {
    setSelectedField(field.id);
    if (field.bboxJson) {
      setPageNumber(field.bboxJson.pageNumber);
    }
  };

  const getFieldLabel = (fieldName: string): string => {
    const labels: Record<string, string> = {
      VendorName: 'Vendor Name',
      InvoiceId: 'Invoice Number',
      InvoiceDate: 'Invoice Date',
      DueDate: 'Due Date',
      InvoiceTotal: 'Total Amount',
      CurrencyCode: 'Currency',
    };
    return labels[fieldName] || fieldName;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner label="Loading invoice..." />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 h-full">
      {/* PDF Viewer - Left Side */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b">
          <Text weight="semibold">Invoice PDF</Text>
          <div className="flex items-center gap-2 mt-2">
            <Button
              size="small"
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber(pageNumber - 1)}
            >
              Previous
            </Button>
            <Text size={200}>
              Page {pageNumber} of {numPages}
            </Text>
            <Button
              size="small"
              disabled={pageNumber >= numPages}
              onClick={() => setPageNumber(pageNumber + 1)}
            >
              Next
            </Button>
          </div>
        </div>
        <div className="overflow-auto p-4">
          <Document
            file={pdfUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={<Spinner />}
          >
            <Page pageNumber={pageNumber} width={600} />
          </Document>
        </div>
      </Card>

      {/* OCR Fields - Right Side */}
      <Card>
        <div className="p-4 border-b">
          <Text weight="semibold">Extracted Fields</Text>
        </div>
        <div className="p-4 space-y-3 overflow-auto">
          {ocrFields.map((field) => (
            <div
              key={field.id}
              className={`p-3 border rounded cursor-pointer transition-colors ${
                selectedField === field.id
                  ? 'border-primary bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handleFieldClick(field)}
            >
              <div className="flex justify-between items-start mb-1">
                <Text weight="semibold" size={300}>
                  {getFieldLabel(field.fieldName)}
                </Text>
                {field.confidence && (
                  <Text
                    size={200}
                    className={`${
                      field.confidence >= 0.9
                        ? 'text-green-600'
                        : field.confidence >= 0.7
                        ? 'text-yellow-600'
                        : 'text-red-600'
                    }`}
                  >
                    {Math.round(field.confidence * 100)}%
                  </Text>
                )}
              </div>
              <Text className="block mt-1">{field.fieldValue || 'N/A'}</Text>
              {field.bboxJson && (
                <Text size={200} className="text-gray-500 mt-1">
                  Page {field.bboxJson.pageNumber}
                </Text>
              )}
            </div>
          ))}

          {ocrFields.length === 0 && (
            <div className="text-center py-8">
              <Text className="text-gray-500">No OCR fields available</Text>
            </div>
          )}
        </div>

        <div className="p-4 border-t">
          <Text size={200} className="text-gray-600">
            Click on a field to highlight its location in the PDF
          </Text>
        </div>
      </Card>
    </div>
  );
}
