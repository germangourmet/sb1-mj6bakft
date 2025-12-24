import { X, Download, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface QRCodeModalProps {
  queueName: string;
  publicUrl: string;
  onClose: () => void;
}

export default function QRCodeModal({ queueName, publicUrl, onClose }: QRCodeModalProps) {
  const fullUrl = `${window.location.origin}/queue/${publicUrl}`;

  const downloadQR = () => {
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    canvas.width = 512;
    canvas.height = 512;

    img.onload = () => {
      ctx?.drawImage(img, 0, 0, 512, 512);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${queueName}-qr-code.png`;
        link.click();
        URL.revokeObjectURL(url);
      });
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const printQR = () => {
    const printWindow = window.open('', '', 'width=600,height=600');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Code - ${queueName}</title>
          <style>
            body {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              padding: 20px;
              font-family: system-ui, -apple-system, sans-serif;
            }
            h1 {
              text-align: center;
              margin-bottom: 20px;
              font-size: 32px;
              font-weight: 600;
            }
            p {
              text-align: center;
              font-size: 18px;
              margin: 10px 0;
              color: #64748b;
            }
            .qr-container {
              margin: 30px 0;
            }
            @media print {
              body {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <h1>${queueName}</h1>
          <div class="qr-container">
            ${document.getElementById('qr-code-container')?.innerHTML || ''}
          </div>
          <p>Scan to join the queue</p>
          <p style="font-size: 14px;">${fullUrl}</p>
        </body>
      </html>
    `);

    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="card max-w-md w-full slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">QR Code</h2>
          <button onClick={onClose} className="btn-ghost p-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 text-center">
          <div className="bg-white p-6 rounded-xl inline-block mb-6" id="qr-code-container">
            <QRCodeSVG
              id="qr-code-svg"
              value={fullUrl}
              size={200}
              level="H"
              includeMargin={false}
            />
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">{queueName}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Scan to join the queue</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 break-all">{fullUrl}</p>
          </div>

          <div className="flex gap-3">
            <button onClick={downloadQR} className="btn-primary flex-1">
              <Download className="w-4 h-4" />
              Download
            </button>
            <button onClick={printQR} className="btn-secondary flex-1">
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-6">
            Print and display at your location for customers to scan.
          </p>
        </div>
      </div>
    </div>
  );
}
