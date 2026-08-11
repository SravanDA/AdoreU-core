import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Premium Typography setup
Font.register({
  family: 'Inter',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZJhjp-Ek-_EeA.woff' }, // 400
    { src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuGKYAZJhjp-Ek-_EeA.woff', fontWeight: 600 } // 600
  ]
});

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Inter',
    backgroundColor: 'var(--background)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    borderBottomWidth: 1,
    borderBottomColor: 'var(--surface)',
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 600,
    color: 'var(--surface)',
  },
  brandName: {
    fontSize: 16,
    fontWeight: 600,
    color: 'var(--surface)',
  },
  metaText: {
    fontSize: 10,
    color: 'var(--surface)',
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 600,
    color: 'var(--surface)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'var(--surface)',
  },
  rowText: {
    fontSize: 11,
    color: 'var(--surface)',
  },
  rowTextBold: {
    fontSize: 11,
    fontWeight: 600,
    color: 'var(--surface)',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'var(--surface)',
    marginTop: 8,
  },
  totalText: {
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--surface)',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    textAlign: 'center',
    borderTopWidth: 1,
    borderTopColor: 'var(--surface)',
    paddingTop: 20,
  },
  footerText: {
    fontSize: 10,
    color: 'var(--surface)',
  }
});

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  business: {
    brandName: string;
    legalName?: string;
    gstNumber?: string;
    address?: string;
  };
  guest: {
    name: string;
    phone?: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  taxBreakdown?: {
    cgst?: number;
    sgst?: number;
    igst?: number;
    totalTax: number;
  };
  subtotal: number;
  discount: number;
  total: number;
  message?: string;
}

export const A4LuxuryInvoice = ({ data }: { data: InvoiceData }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brandName}>{data.business.brandName}</Text>
          {data.business.legalName && <Text style={styles.metaText}>{data.business.legalName}</Text>}
          {data.business.gstNumber && <Text style={styles.metaText}>GSTIN: {data.business.gstNumber}</Text>}
          {data.business.address && <Text style={styles.metaText}>{data.business.address}</Text>}
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.title}>INVOICE</Text>
          <Text style={styles.metaText}>{data.invoiceNumber}</Text>
          <Text style={styles.metaText}>{data.date}</Text>
        </View>
      </View>

      {/* Guest Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Billed To</Text>
        <Text style={styles.rowTextBold}>{data.guest.name}</Text>
        {data.guest.phone && <Text style={styles.metaText}>{data.guest.phone}</Text>}
      </View>

      {/* Items */}
      <View style={styles.section}>
        <View style={[styles.row, { borderBottomColor: 'var(--surface)', paddingBottom: 12 }]}>
          <Text style={[styles.sectionTitle, { marginBottom: 0, flex: 3 }]}>Description</Text>
          <Text style={[styles.sectionTitle, { marginBottom: 0, flex: 1, textAlign: 'right' }]}>Qty</Text>
          <Text style={[styles.sectionTitle, { marginBottom: 0, flex: 1, textAlign: 'right' }]}>Price</Text>
          <Text style={[styles.sectionTitle, { marginBottom: 0, flex: 1, textAlign: 'right' }]}>Total</Text>
        </View>
        {data.items.map((item, i) => (
          <View style={styles.row} key={i}>
            <Text style={[styles.rowText, { flex: 3 }]}>{item.name}</Text>
            <Text style={[styles.rowText, { flex: 1, textAlign: 'right' }]}>{item.quantity}</Text>
            <Text style={[styles.rowText, { flex: 1, textAlign: 'right' }]}>${item.price.toFixed(2)}</Text>
            <Text style={[styles.rowTextBold, { flex: 1, textAlign: 'right' }]}>${item.total.toFixed(2)}</Text>
          </View>
        ))}
      </View>

      {/* Totals */}
      <View style={{ width: '50%', alignSelf: 'flex-end', marginTop: 20 }}>
        <View style={styles.row}>
          <Text style={styles.rowText}>Subtotal</Text>
          <Text style={styles.rowTextBold}>${data.subtotal.toFixed(2)}</Text>
        </View>
        {data.discount > 0 && (
          <View style={styles.row}>
            <Text style={styles.rowText}>Discount</Text>
            <Text style={styles.rowTextBold}>-${data.discount.toFixed(2)}</Text>
          </View>
        )}
        {data.taxBreakdown && (
          <>
            {data.taxBreakdown.cgst ? (
              <View style={styles.row}>
                <Text style={styles.rowText}>CGST</Text>
                <Text style={styles.rowTextBold}>${data.taxBreakdown.cgst.toFixed(2)}</Text>
              </View>
            ) : null}
            {data.taxBreakdown.sgst ? (
              <View style={styles.row}>
                <Text style={styles.rowText}>SGST</Text>
                <Text style={styles.rowTextBold}>${data.taxBreakdown.sgst.toFixed(2)}</Text>
              </View>
            ) : null}
          </>
        )}
        <View style={styles.totalRow}>
          <Text style={styles.totalText}>Total</Text>
          <Text style={styles.totalText}>${data.total.toFixed(2)}</Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={[styles.brandName, { fontSize: 12, marginBottom: 8 }]}>{data.message || "Thank you for your visit."}</Text>
        <Text style={styles.footerText}>This is a computer generated invoice and does not require a signature.</Text>
      </View>

    </Page>
  </Document>
);
