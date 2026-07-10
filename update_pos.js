const fs = require('fs');
const file = '/Users/srvns/Desktop/AdoreU/src/domains/revenue/components/transaction-workspace-sheet.tsx';
const content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');

const startIdx = 397; // 0-indexed for line 398
const endIdx = 1068; // 0-indexed for line 1069

const newUi = `          <div className="flex h-full w-full overflow-hidden">
            {/* LEFT PANEL */}
            <PosLeftPanel 
              search={search}
              setSearch={setSearch}
              viewState={viewState}
              setViewState={setViewState}
              services={services}
              products={products}
              packagesList={packagesList}
              membershipsList={membershipsList}
              onAddItem={addItem}
            />

            {/* RIGHT PANEL */}
            <div className="w-[45%] lg:w-[40%] xl:w-[35%] shrink-0 border-l border-white/[0.04]">
              <PosRightPanel 
                cart={cart}
                onRemoveItem={removeItem}
                selectedCustomer={selectedCustomer}
                onRemoveCustomer={() => setSelectedCustomer(null)}
                onAddClientClick={() => setIsCreatingNewCustomer(true)}
                subtotal={subtotal}
                taxAmount={taxAmount}
                discountAmount={discountAmount}
                grandTotal={grandTotal}
                onOpenDiscountModal={() => setDiscountModalOpen(true)}
                onApplyDiscount={(t, v, a) => {
                  setDiscountType(t)
                  setDiscountValue(v)
                }}
                onContinueToPayment={() => setSettlementView(true)}
                onQuickAction={(action) => {
                  if (action === "cancel") {
                    setCart([])
                    setSelectedCustomer(null)
                    setDiscountValue(0)
                    setDiscountType("none")
                  }
                }}
              />
            </div>
          </div>`;

lines.splice(startIdx, endIdx - startIdx, newUi);
fs.writeFileSync(file, lines.join('\n'));
