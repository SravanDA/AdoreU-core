const fs = require('fs');
const file = '/Users/srvns/Desktop/AdoreU/src/domains/scheduling/components/book-appointment-sheet.tsx';
const content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');

const startIdx = 315; // 0-indexed for line 316 <SheetContent
const endIdx = 725; // 0-indexed for line 726 </SheetContent>

const newUi = `      <SheetContent
        side="right"
        className="fixed inset-0 w-screen h-screen max-w-none p-0 border-none bg-adu-background flex flex-row shadow-none sm:max-w-none"
      >
        <div className="w-[60%] flex flex-col border-r border-white/[0.04]">
          <BookLeftPanel 
            step={step}
            setStep={setStep}
            customerSearch={customerSearch}
            setCustomerSearch={setCustomerSearch}
            customers={customers}
            selectedCustomerId={selectedCustomerId}
            onSelectCustomer={(id, name) => {
              setSelectedCustomerId(id)
              setSelectedCustomerName(name)
              setStep("services")
            }}
            services={services}
            selectedServices={selectedServices}
            onAddService={handleServiceClick}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            selectedTime={selectedTime}
            setSelectedTime={setSelectedTime}
          />
        </div>
        <div className="w-[40%] flex flex-col bg-[#121212]">
          <BookRightPanel 
            selectedCustomer={selectedCustomerId ? { id: selectedCustomerId, fullName: selectedCustomerName } : null}
            onRemoveCustomer={() => {
              setSelectedCustomerId(null)
              setSelectedCustomerName("")
            }}
            onAddClientClick={() => setShowNewCustomer(true)}
            selectedServices={selectedServices}
            onRemoveService={(id) => {
               setSelectedServices(prev => prev.filter(s => s.serviceId !== id))
            }}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            subtotal={totalPrice}
            onBookAppointment={() => handleBook(false)}
            isSubmitting={submitting}
          />
        </div>
      </SheetContent>`;

lines.splice(startIdx, endIdx - startIdx + 1, newUi);
fs.writeFileSync(file, lines.join('\n'));
