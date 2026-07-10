const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'src/domains/scheduling/components/appointment-detail-drawer.tsx');
let content = fs.readFileSync(file, 'utf8');

const startTag = '<SheetContent';
const endTag = '</SheetContent>';

const startIndex = content.indexOf(startTag);
const endIndex = content.lastIndexOf(endTag) + endTag.length;

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find SheetContent");
  process.exit(1);
}

const replacement = `      <SheetContent
        side="right"
        showCloseButton={false}
        className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 border-none shadow-2xl justify-end !w-full"
      >
        {acting ? (
          <div className="w-[720px] h-full flex flex-col items-center justify-center bg-black">
            <InlinePreparation label="Updating..." />
          </div>
        ) : (
          <>
            <ClientDetailPanel customer={appointment.customer} />
            <ServiceDetailPanel 
              appointment={appointment}
              onClose={() => onOpenChange(false)}
              onCheckout={() => {
                onOpenChange(false)
                if (onCheckout) onCheckout(appointment)
              }}
              onAction={(action) => {
                if (action === "reschedule") setRescheduleOpen(true)
                if (action === "cancel") setCancelOpen(true)
                if (action === "no-show") setNoShowOpen(true)
                if (action === "checkin") handleAction(() => checkInAppointmentAction(appointment.id))
                if (action === "start") handleAction(() => startServiceAction(appointment.id))
                if (action === "complete") handleAction(() => completeAppointmentAction(appointment.id))
              }}
              onAddService={() => { /* Implement later if needed */ }}
            />
          </>
        )}
      </SheetContent>`;

content = content.substring(0, startIndex) + replacement + content.substring(endIndex);
fs.writeFileSync(file, content);
console.log("Replaced SheetContent successfully");
