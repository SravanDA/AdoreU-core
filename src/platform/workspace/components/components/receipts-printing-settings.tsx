"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

export function ReceiptsPrintingSettings() {
  return (
    <div className="flex flex-col gap-12 pb-24 max-w-3xl">
      <div className="flex flex-col gap-2 border-b border-white/15 pb-6">
        <h2 className="text-3xl font-light tracking-tight text-white">Receipts & Printing</h2>
        <p className="text-[13px] text-adu-text-secondary leading-relaxed">
          Configure how invoices and thermal receipts are generated, branded, and printed across your locations.
        </p>
      </div>

      {/* Brand Logo & Formatting */}
      <section className="flex flex-col gap-6">
        <h3 className="text-[11px] uppercase tracking-widest font-bold text-white/60">Brand Formatting</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <Label className="text-[11px] uppercase tracking-widest text-white/60">Invoice Template</Label>
            <Select defaultValue="minimal">
              <SelectTrigger className="bg-transparent border-white/[0.15] rounded-[20px] h-12">
                <SelectValue placeholder="Select template" />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-white/15 rounded-[20px]">
                <SelectItem value="minimal">Minimal Luxury</SelectItem>
                <SelectItem value="standard">Standard Detailed</SelectItem>
                <SelectItem value="compact">Compact</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-3">
            <Label className="text-[11px] uppercase tracking-widest text-white/60">Thermal Receipt Template</Label>
            <Select defaultValue="standard-80mm">
              <SelectTrigger className="bg-transparent border-white/[0.15] rounded-[20px] h-12">
                <SelectValue placeholder="Select template" />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-white/15 rounded-[20px]">
                <SelectItem value="standard-80mm">Standard 80mm</SelectItem>
                <SelectItem value="compact-58mm">Compact 58mm</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-[11px] uppercase tracking-widest text-white/60">Receipt Brand Logo URL</Label>
          <Input 
            className="bg-transparent border-white/[0.15] rounded-[20px] h-12 text-white placeholder:text-white/20" 
            placeholder="https://example.com/logo-bw.png"
          />
          <p className="text-[11px] text-adu-text-muted">For thermal printing, use a high-contrast black and white logo.</p>
        </div>
      </section>

      {/* Legal & Compliance */}
      <section className="flex flex-col gap-6 pt-6 border-t border-white/15">
        <h3 className="text-[11px] uppercase tracking-widest font-bold text-white/60">Legal & Compliance</h3>
        
        <div className="space-y-3">
          <Label className="text-[11px] uppercase tracking-widest text-white/60">GST / Tax Configuration ID</Label>
          <Input 
            className="bg-transparent border-white/[0.15] rounded-[20px] h-12 text-white placeholder:text-white/20" 
            placeholder="e.g. GSTIN 22AAAAA0000A1Z5"
          />
        </div>

        <div className="space-y-3">
          <Label className="text-[11px] uppercase tracking-widest text-white/60">Terms & Conditions</Label>
          <Textarea 
            className="bg-transparent border-white/[0.15] rounded-[20px] min-h-[100px] text-white placeholder:text-white/20 resize-y" 
            placeholder="Enter standard terms and conditions to append to full invoices..."
          />
        </div>

        <div className="space-y-3">
          <Label className="text-[11px] uppercase tracking-widest text-white/60">Footer Notes (Thermal)</Label>
          <Input 
            className="bg-transparent border-white/[0.15] rounded-[20px] h-12 text-white placeholder:text-white/20" 
            placeholder="e.g. Thank you for your visit"
          />
        </div>
      </section>

      {/* Hardware Configuration */}
      <section className="flex flex-col gap-6 pt-6 border-t border-white/15">
        <h3 className="text-[11px] uppercase tracking-widest font-bold text-white/60">Hardware & Automation</h3>
        
        <div className="flex items-center justify-between p-4 border border-white/15 bg-white/[0.01]">
          <div className="flex flex-col gap-1">
            <span className="text-[13px] font-medium text-white">Auto-Print Receipts</span>
            <span className="text-[11px] text-adu-text-secondary">Automatically send receipt to default printer upon checkout completion.</span>
          </div>
          <Switch />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <Label className="text-[11px] uppercase tracking-widest text-white/60">Default Printer Assignment</Label>
            <Select defaultValue="front-desk-1">
              <SelectTrigger className="bg-transparent border-white/[0.15] rounded-[20px] h-12">
                <SelectValue placeholder="Select printer" />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-white/15 rounded-[20px]">
                <SelectItem value="front-desk-1">Front Desk Thermal (Epson TM-m30II)</SelectItem>
                <SelectItem value="office-laser">Back Office Laser</SelectItem>
                <SelectItem value="none">None (Digital Only)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-3">
            <Label className="text-[11px] uppercase tracking-widest text-white/60">Copies Per Print</Label>
            <Select defaultValue="1">
              <SelectTrigger className="bg-transparent border-white/[0.15] rounded-[20px] h-12">
                <SelectValue placeholder="Select copies" />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-white/15 rounded-[20px]">
                <SelectItem value="1">1 Copy</SelectItem>
                <SelectItem value="2">2 Copies (Merchant & Guest)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 pt-8 border-t border-white/15">
        <Button variant="ghost" className="rounded-[20px] h-12 px-8 text-[11px] uppercase tracking-widest font-bold hover:bg-white/[0.04] !">
          Discard Changes
        </Button>
        <Button className="bg-white hover:bg-gray-200 rounded-[20px] h-12 px-8 text-[11px] uppercase tracking-widest font-bold !">
          Save Configuration
        </Button>
      </div>
    </div>
  )
}
