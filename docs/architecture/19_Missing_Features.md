# AdoreU Technical Architecture: Missing Features

While AdoreU has an incredibly comprehensive feature set for an MVP or v1 product, the following business features appear to be missing or incomplete based on the repository structure:

## 1. Multi-Location / Enterprise Rollups
- The `workspaceId` paradigm isolates data per salon.
- **Missing**: A clear "Enterprise" or "Franchise" dashboard that aggregates data across multiple `workspaceId`s for owners who operate chains.

## 2. Advanced Payroll & Taxes
- The system tracks basic `PayRun`, `CommissionLedger`, and `TipAllocation`.
- **Missing**: Deep integrations with accounting software (Quickbooks, Xero) or payroll systems (Gusto, ADP). Without this, salons must manually export CSVs for their accountants.

## 3. eCommerce & Online Retail
- The `catalog` and `inventory` domains handle in-store POS retail.
- **Missing**: A dedicated storefront for guests to purchase products online and have them shipped. The current guest domain focuses on service booking.

## 4. Hardware Integrations
- **Missing**: Code relating to physical receipt printers, cash drawers, or specific credit card terminals (e.g., Stripe Terminal SDK / BBPOS). The POS seems primarily software-driven at this stage.

## 5. Custom Role Builder
- The schema has `Role` and `Capability`.
- **Missing**: A UI for salon owners to create custom roles (e.g., "Junior Stylist with Inventory Read Access"). It appears roles might be statically defined or limited in customization capabilities on the frontend.
