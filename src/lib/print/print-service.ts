import { logger } from "@/lib/logger"
import React from 'react';
import { pdf } from '@react-pdf/renderer';
import { A4LuxuryInvoice, InvoiceData } from './pdf-templates';

// ─── PDF RENDERER ───
export class PdfRenderer {
  static async renderA4Luxury(data: InvoiceData): Promise<Blob> {
    // Generate an ID for the worker message
    const id = Math.random().toString(36).substring(7);
    
    return new Promise((resolve, reject) => {
      // Check if we are in the browser
      if (typeof window === 'undefined') {
        return reject(new Error('PDF generation must run in the browser'));
      }

      // Initialize the worker
      const worker = new Worker(new URL('./pdf.worker.ts', import.meta.url));
      
      worker.onmessage = (event) => {
        if (event.data.id === id) {
          if (event.data.status === 'success') {
            resolve(event.data.blob);
          } else {
            reject(new Error(event.data.error || 'Failed to generate PDF'));
          }
          worker.terminate();
        }
      };
      
      worker.onerror = (error) => {
        reject(error);
        worker.terminate();
      };
      
      // Post data to worker
      worker.postMessage({ id, data });
    });
  }

  static async getPdfUrl(data: InvoiceData): Promise<string> {
    const blob = await this.renderA4Luxury(data);
    return URL.createObjectURL(blob);
  }
}

// ─── THERMAL RENDERER ───
// The Thermal Renderer doesn't return a Blob. It's meant to be rendered into the DOM,
// then we trigger window.print()
export class ThermalRenderer {
  static printReceipt() {
    // In a browser environment, we rely on the component being mounted with the .print-only class,
    // then we call window.print().
    if (typeof window !== 'undefined') {
      window.print();
    }
  }
}

// ─── PRINT SERVICE ───
export class PrintService {
  static async downloadPdf(data: InvoiceData, filename: string = 'invoice.pdf') {
    const url = await PdfRenderer.getPdfUrl(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  static async openPdfInNewTab(data: InvoiceData) {
    const url = await PdfRenderer.getPdfUrl(data);
    window.open(url, '_blank');
  }

  static async emailPdf(data: InvoiceData, email: string) {
    // In a real application, this would send the InvoiceData to an API endpoint
    // which generates the PDF server-side and attaches it to an email via SendGrid/AWS SES.
    logger.info(`[Email Service] Sending Invoice ${data.invoiceNumber} to ${email}`);
    // Mock success
    return true;
  }

  static async whatsappPdf(data: InvoiceData, phone: string) {
    // Generate a temporary public link or use WhatsApp Business API to send a document.
    // For now, we will open the wa.me link with a message, but the PDF attachment 
    // requires the actual WhatsApp Business API.
    const message = encodeURIComponent(`Hello ${data.guest.name}, your invoice ${data.invoiceNumber} from ${data.business.brandName} is ready.`);
    const waUrl = `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${message}`;
    window.open(waUrl, '_blank');
  }
}
