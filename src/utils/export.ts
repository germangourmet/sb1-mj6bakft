import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ExportData {
  headers: string[];
  rows: string[][];
  title?: string;
}

export const exportToCSV = (data: ExportData, filename: string) => {
  const csv = Papa.unparse({
    fields: data.headers,
    data: data.rows,
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPDF = (data: ExportData, filename: string) => {
  const doc = new jsPDF();

  if (data.title) {
    doc.setFontSize(18);
    doc.text(data.title, 14, 20);
  }

  autoTable(doc, {
    head: [data.headers],
    body: data.rows,
    startY: data.title ? 30 : 20,
    styles: { fontSize: 10 },
    headStyles: { fillColor: [59, 130, 246] },
  });

  doc.save(`${filename}.pdf`);
};

export const exportAnalyticsToPDF = (
  analytics: {
    date: string;
    totalCustomers: number;
    avgWaitTime: number;
    avgServiceTime: number;
    satisfaction: number;
  }[],
  queueName: string
) => {
  const data: ExportData = {
    title: `Analytics Report - ${queueName}`,
    headers: ['Date', 'Total Customers', 'Avg Wait Time (min)', 'Avg Service Time (min)', 'Satisfaction'],
    rows: analytics.map(a => [
      a.date,
      a.totalCustomers.toString(),
      a.avgWaitTime.toString(),
      a.avgServiceTime.toString(),
      a.satisfaction.toFixed(2),
    ]),
  };

  exportToPDF(data, `analytics-${queueName}-${new Date().toISOString().split('T')[0]}`);
};

export const exportCustomersToPDF = (
  customers: {
    name: string;
    phone: string | null;
    email: string | null;
    status: string;
    position: number;
    joinedAt: string;
  }[],
  queueName: string
) => {
  const data: ExportData = {
    title: `Customer List - ${queueName}`,
    headers: ['Position', 'Name', 'Phone', 'Email', 'Status', 'Joined At'],
    rows: customers.map(c => [
      c.position.toString(),
      c.name,
      c.phone || 'N/A',
      c.email || 'N/A',
      c.status,
      new Date(c.joinedAt).toLocaleString(),
    ]),
  };

  exportToPDF(data, `customers-${queueName}-${new Date().toISOString().split('T')[0]}`);
};

export const exportCustomersToCSV = (
  customers: {
    name: string;
    phone: string | null;
    email: string | null;
    status: string;
    position: number;
    joinedAt: string;
  }[],
  queueName: string
) => {
  const data: ExportData = {
    headers: ['Position', 'Name', 'Phone', 'Email', 'Status', 'Joined At'],
    rows: customers.map(c => [
      c.position.toString(),
      c.name,
      c.phone || 'N/A',
      c.email || 'N/A',
      c.status,
      new Date(c.joinedAt).toLocaleString(),
    ]),
  };

  exportToCSV(data, `customers-${queueName}-${new Date().toISOString().split('T')[0]}`);
};
