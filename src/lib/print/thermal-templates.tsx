import React from 'react';
import type { InvoiceData } from './pdf-templates';

// These components are hidden on screen and only visible during printing.
// They use inline styles specifically optimized for thermal receipt printers.

const ThermalBase = ({ data, width }: { data: InvoiceData, width: '58mm' | '80mm' }) => {
  const maxWidth = width === '58mm' ? '200px' : '280px';
  const fontSize = width === '58mm' ? '10px' : '12px';
  const smallSize = width === '58mm' ? '9px' : '10px';

  return (
    <div 
      className="print-only thermal-receipt"
      style={{
        width: maxWidth,
        margin: '0 auto',
        padding: '0',
        fontFamily: 'monospace', // Thermal printers use monospace fonts best
        color: 'var(--surface)',
        lineHeight: 1.4,
        fontSize: fontSize,
        background: 'var(--background)'
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
        <h1 style={{ fontSize: '1.4em', margin: '0 0 4px 0', fontWeight: 'bold' }}>{data.business.brandName}</h1>
        {data.business.legalName && <div style={{ fontSize: smallSize }}>{data.business.legalName}</div>}
        {data.business.gstNumber && <div style={{ fontSize: smallSize }}>GSTIN: {data.business.gstNumber}</div>}
        {data.business.address && <div style={{ fontSize: smallSize }}>{data.business.address}</div>}
      </div>

      {/* Meta */}
      <div style={{ borderBottom: '1px dashed var(--surface)', paddingBottom: '8px', marginBottom: '8px', fontSize: smallSize }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>No:</span>
          <span>{data.invoiceNumber}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Date:</span>
          <span>{data.date}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Guest:</span>
          <span>{data.guest.name}</span>
        </div>
      </div>

      {/* Items */}
      <div style={{ marginBottom: '8px' }}>
        <div style={{ display: 'flex', borderBottom: '1px dashed var(--surface)', paddingBottom: '4px', marginBottom: '4px', fontSize: smallSize }}>
          <span style={{ flex: 3 }}>Item</span>
          <span style={{ flex: 1, textAlign: 'center' }}>Qty</span>
          <span style={{ flex: 1, textAlign: 'right' }}>Amt</span>
        </div>
        {data.items.map((item, i) => (
          <div key={i} style={{ display: 'flex', marginBottom: '4px' }}>
            <span style={{ flex: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
            <span style={{ flex: 1, textAlign: 'center' }}>{item.quantity}</span>
            <span style={{ flex: 1, textAlign: 'right' }}>{item.total.toFixed(2)}</span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div style={{ borderTop: '1px dashed var(--surface)', paddingTop: '8px', marginBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Subtotal</span>
          <span>{data.subtotal.toFixed(2)}</span>
        </div>
        {data.discount > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Discount</span>
            <span>-{data.discount.toFixed(2)}</span>
          </div>
        )}
        {data.taxBreakdown && (
          <>
            {data.taxBreakdown.cgst ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: smallSize }}>
                <span>CGST</span>
                <span>{data.taxBreakdown.cgst.toFixed(2)}</span>
              </div>
            ) : null}
            {data.taxBreakdown.sgst ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: smallSize }}>
                <span>SGST</span>
                <span>{data.taxBreakdown.sgst.toFixed(2)}</span>
              </div>
            ) : null}
          </>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2em', marginTop: '4px', borderTop: '1px solid var(--surface)', paddingTop: '4px' }}>
          <span>TOTAL</span>
          <span>{data.total.toFixed(2)}</span>
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', marginTop: '16px', fontSize: smallSize }}>
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{data.message || "Thank You"}</div>
        <div>Please visit again</div>
      </div>

      {/* Spacer for paper cut */}
      <div style={{ height: '40px' }} />
    </div>
  );
};

export const Thermal58mm = ({ data }: { data: InvoiceData }) => <ThermalBase data={data} width="58mm" />;
export const Thermal80mm = ({ data }: { data: InvoiceData }) => <ThermalBase data={data} width="80mm" />;

export const PrintStyles = () => (
  <style dangerouslySetInnerHTML={{__html: `
    @media print {
      body * {
        visibility: hidden;
      }
      .print-only, .print-only * {
        visibility: visible;
      }
      .print-only {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
      }
    }
    @media screen {
      .print-only {
        display: none;
      }
    }
  `}} />
);
