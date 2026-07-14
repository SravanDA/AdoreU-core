"use client"

import { Search, Calendar, Package, Tag, CreditCard, ChevronLeft } from "lucide-react"
import { Input } from "@/components/ui/input"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { cn } from "@/lib/utils"
import { CloseButton } from "@/components/ui/close-button"
import { Button } from "@/components/ui/button"

export type PosViewState = "home" | "services" | "products" | "memberships" | "packages" | "gift_cards"

interface PosLeftPanelProps {
  search: string
  setSearch: (val: string) => void
  viewState: PosViewState
  setViewState: (val: PosViewState) => void
  services: any[]
  products: any[]
  packagesList: any[]
  membershipsList: any[]
  onAddItem: (item: any, type: "service" | "product" | "package" | "membership" | "gift_card") => void
  onClose?: () => void
}

export function PosLeftPanel({
  search,
  setSearch,
  viewState,
  setViewState,
  services,
  products,
  packagesList,
  membershipsList,
  onAddItem,
  onClose
}: PosLeftPanelProps) {
  const s = search.toLowerCase()

  // Match items based on search
  const matchedServices = search ? services.filter(x => x.name.toLowerCase().includes(s)) : services
  const matchedProducts = search ? products.filter(x => x.name.toLowerCase().includes(s)) : products
  const matchedPackages = search ? packagesList.filter(x => x.name.toLowerCase().includes(s)) : packagesList
  const matchedMemberships = search ? membershipsList.filter(x => x.name.toLowerCase().includes(s)) : membershipsList

  // Temporary mock data for gift cards since we don't have a gift card catalog yet
  const giftCardPresets = [
    { id: "gc-500", name: "Gift Card ₹500", price: 500, type: "gift_card" },
    { id: "gc-1000", name: "Gift Card ₹1000", price: 1000, type: "gift_card" },
    { id: "gc-2000", name: "Gift Card ₹2000", price: 2000, type: "gift_card" },
    { id: "gc-5000", name: "Gift Card ₹5000", price: 5000, type: "gift_card" }
  ];
  const matchedGiftCards = search ? giftCardPresets.filter(x => x.name.toLowerCase().includes(s)) : giftCardPresets;

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent">
      {/* Header */}
      <div className="h-16 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center">
          {viewState === "home" ? (
            <div className="flex items-center text-adu-text-muted text-caption font-medium tracking-wide">
              <span className="text-adu-text">Cart</span>
              <span className="mx-2">›</span>
              <span>Tip</span>
              <span className="mx-2">›</span>
              <span>Payment</span>
            </div>
          ) : (
            <Button 
              onClick={() => setViewState("home")}
              className="flex items-center gap-2 text-subheading font-semibold text-adu-text hover:text-adu-text transition-colors bg-adu-surface px-4 py-2 rounded-full"
            >
              <ChevronLeft className="w-5 h-5" />
              <span className="capitalize">{viewState}</span>
            </Button>
          )}
        </div>

        {onClose && (
          <CloseButton onClick={onClose} />
        )}
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pb-6 pt-2">
        {viewState === "home" && <h1 className="text-[36px] font-light text-adu-text tracking-tight mb-8">Add to cart</h1>}

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-adu-text-muted" />
          <Input 
            placeholder="Search products or services" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-[60px] pl-[52px] bg-transparent border border-adu-border text-body1 text-adu-text rounded-full focus-visible:border-adu-border placeholder:text-adu-text/30 outline-none transition-colors"
          />
        </div>

        {viewState === "home" ? (
          <>
            {/* Pill Categories */}
            <div className="flex flex-wrap gap-3 mb-10">
              <CategoryCard icon={<Calendar className="w-4 h-4" />} label="Services" onClick={() => setViewState("services")} />
              <CategoryCard icon={<Package className="w-4 h-4" />} label="Products" onClick={() => setViewState("products")} />
              <CategoryCard icon={<CreditCard className="w-4 h-4" />} label="Memberships" onClick={() => setViewState("memberships")} />
              <CategoryCard icon={<Package className="w-4 h-4" />} label="Packages" onClick={() => setViewState("packages")} />
              <CategoryCard icon={<Tag className="w-4 h-4" />} label="Gift cards" onClick={() => setViewState("gift_cards")} />
            </div>

            {/* Quick Sale */}
            <div>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-caption font-medium text-adu-text-secondary tracking-wide uppercase">Quick sale</h3>
                <Button className="text-caption font-medium /50 transition-colors">Edit</Button> </div> <div className="space-y-6"> {services.length > 0 && ( <div> <h4 className="text-caption2 font-medium /40 mb-3 uppercase tracking-wider">Services</h4> <div className="grid grid-cols-2 gap-4"> {services.slice(0, 4).map((item) => ( <QuickSaleCard key={`service-${item.id}`} name={item.name} price={Number(item.price)} onClick={() => onAddItem(item,"service")} 
                        />
                      ))}
                    </div>
                  </div>
                )}

                {products.length > 0 && (
                  <div>
                    <h4 className="text-caption2 font-medium text-adu-text-muted mb-3 uppercase tracking-wider">Products</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {products.slice(0, 4).map((item) => (
                        <QuickSaleCard 
                          key={`product-${item.id}`} 
                          name={item.name} 
                          price={Number(item.price)} 
                          onClick={() => onAddItem(item, "product")} 
                        />
                      ))}
                    </div>
                  </div>
                )}

                {membershipsList.length > 0 && (
                  <div>
                    <h4 className="text-caption2 font-medium text-adu-text-muted mb-3 uppercase tracking-wider">Memberships</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {membershipsList.slice(0, 4).map((item) => (
                        <QuickSaleCard 
                          key={`membership-${item.id}`} 
                          name={item.name} 
                          price={Number(item.price)} 
                          onClick={() => onAddItem(item, "membership")} 
                        />
                      ))}
                    </div>
                  </div>
                )}

                {packagesList.length > 0 && (
                  <div>
                    <h4 className="text-caption2 font-medium text-adu-text-muted mb-3 uppercase tracking-wider">Packages</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {packagesList.slice(0, 4).map((item) => (
                        <QuickSaleCard 
                          key={`package-${item.id}`} 
                          name={item.name} 
                          price={Number(item.price)} 
                          onClick={() => onAddItem(item, "package")} 
                        />
                      ))}
                    </div>
                  </div>
                )}
                
                {giftCardPresets.length > 0 && (
                  <div>
                    <h4 className="text-caption2 font-medium text-adu-text-muted mb-3 uppercase tracking-wider">Gift Vouchers</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {giftCardPresets.slice(0, 2).map((item) => (
                        <QuickSaleCard 
                          key={`gc-${item.id}`} 
                          name={item.name} 
                          price={Number(item.price)} 
                          onClick={() => onAddItem(item, "gift_card" as any)} 
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-3 pb-20">
            {/* List View */}
            {viewState === "services" && matchedServices.map((s, idx) => (
              <ListCard key={s.id} name={s.name} price={Number(s.price)} duration={`${s.durationMinutes}min`} index={idx} onClick={() => onAddItem(s, "service")} />
            ))}
            {viewState === "products" && matchedProducts.map((p, idx) => (
              <ListCard key={p.id} name={p.name} price={Number(p.price)} duration="Retail" index={idx} onClick={() => onAddItem(p, "product")} />
            ))}
            {viewState === "memberships" && matchedMemberships.map((m, idx) => (
              <ListCard key={m.id} name={m.name} price={Number(m.price)} duration="Membership" index={idx} onClick={() => onAddItem(m, "membership")} />
            ))}
            {viewState === "packages" && matchedPackages.map((p, idx) => (
              <ListCard key={p.id} name={p.name} price={Number(p.price)} duration="Package" index={idx} onClick={() => onAddItem(p, "package")} />
            ))}
            {viewState === "gift_cards" && matchedGiftCards.map((gc, idx) => (
              <ListCard key={gc.id} name={gc.name} price={gc.price} duration="Gift Card" index={idx} onClick={() => onAddItem(gc, "gift_card")} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function CategoryCard({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <Button 
      onClick={onClick}
      className="flex items-center gap-2 bg-transparent border border-adu-border hover:border-adu-border hover:bg-adu-surface-hover text-adu-text transition-all group" 
    > 
      <div className="text-adu-text-secondary group-hover:text-adu-text transition-colors"> 
        {icon} 
      </div> 
      <span className="text-subheading font-medium tracking-wide">{label}</span> 
    </Button> 
  ) 
} 

function QuickSaleCard({ name, price, onClick }: { name: string, price: number, onClick: () => void }) { 
  return ( 
    <Button 
      onClick={onClick} 
      className="flex flex-col justify-between transition-transform active:scale-[0.98] text-left border border-adu-border hover:border-adu-border hover:bg-adu-surface-hover group" 
    > 
      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-adu-surface border border-adu-border text-adu-text-secondary group-hover:text-adu-text group-hover:bg-adu-surface-hover transition-colors"> 
        <span className="font-semibold text-subheading">{name.charAt(0)}</span> 
      </div> 
      <div> 
        <span className="block text-subheading font-medium text-adu-text leading-tight mb-1">{name}</span> 
        <span className="text-body font-medium text-adu-text-secondary group-hover:text-adu-text transition-colors"><CurrencyDisplay amount={price} /></span>
      </div>
    </Button>
  )
}

function ListCard({ name, price, duration, index, onClick }: { name: string, price: number, duration: string, index: number, onClick: () => void }) {
  const color = "bg-adu-surface0";

  return (
    <Button 
      onClick={onClick}
      className="w-full flex items-center justify-between border border-adu-border hover:border-adu-border hover:bg-adu-surface-hover transition-colors text-left group" 
    > 
      <div className="flex items-center gap-4"> 
        <div className={cn("w-3 h-3 rounded-full", color)} />
        <div className="flex flex-col">
          <span className="text-body1 font-medium text-adu-text mb-0.5">{name}</span>
          <span className="text-caption text-adu-text-secondary">{duration}</span>
        </div>
      </div>
      <span className="text-body1 font-medium text-adu-text group-hover:text-adu-text transition-colors"><CurrencyDisplay amount={price} /></span>
    </Button>
  )
}
