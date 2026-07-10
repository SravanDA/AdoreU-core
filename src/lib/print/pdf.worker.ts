import React from 'react';
import { pdf } from '@react-pdf/renderer';
import { A4LuxuryInvoice } from './pdf-templates';
import type { InvoiceData } from './pdf-templates';

// Ensure the worker knows it's a worker environment
// Next.js automatically handles Web Worker compilation when we use `new Worker(new URL(..., import.meta.url))`

self.addEventListener('message', async (event: MessageEvent<{ id: string; data: InvoiceData }>) => {
  const { id, data } = event.data;
  
  if (!data) return;

  try {
    const doc = React.createElement(A4LuxuryInvoice, { data });
    const asPdf = pdf(doc as any);
    const blob = await asPdf.toBlob();
    
    // Create an object URL directly in the worker and pass it back
    // Or we can just pass the Blob. Passing the Blob is standard.
    self.postMessage({ id, status: 'success', blob });
  } catch (error: any) {
    self.postMessage({ id, status: 'error', error: error?.message || String(error) });
  }
});
