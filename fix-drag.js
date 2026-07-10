const fs = require('fs');
const path = './src/domains/scheduling/components/calendar-view.tsx';
let content = fs.readFileSync(path, 'utf8');

// 1. Imports
content = content.replace(
  /import \{ DndContext.*?\nimport \{ restrictToWindowEdges.*?\nimport \{ CSS.*?\n/s,
  'import { PanInfo } from "framer-motion"\n'
);

// 2. DraggableWrapper
const oldDraggableWrapper = /function DraggableWrapper.*?return \(\n.*?<div ref=\{setNodeRef\}.*?<\/div>\n  \)\n\}/s;
const newDraggableWrapper = `function DraggableWrapper({ id, appointment, onDragStart, onDragEnd, children }: { id: string, appointment: AppointmentDetail, onDragStart: () => void, onDragEnd: (e: any, info: PanInfo) => void, children: React.ReactNode }) {
  return (
    <motion.div
      drag
      dragMomentum={false}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      whileDrag={{ scale: 1.02, zIndex: 100, opacity: 0.9, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)" }}
      className="w-full h-full relative outline-none touch-none"
    >
      {children}
    </motion.div>
  )
}`;
content = content.replace(oldDraggableWrapper, newDraggableWrapper);

// 3. Remove sensors
content = content.replace(
  /  const sensors = useSensors\(\n    useSensor\(PointerSensor, \{\n      activationConstraint: \{\n        distance: 5,\n      \},\n    \}\)\n  \)/s,
  ''
);

// 4. Update handlers
content = content.replace(
  /function handleDragStart\(event: DragStartEvent\) \{\n    const appt = event\.active\.data\.current\?\.appointment as AppointmentDetail\n    if \(appt\) \{\n      setActiveDragAppointment\(appt\)\n      \/\/ Close popups if open\n      setCreatePopup\(null\)\n    \}\n  \}/s,
  `function handleDragStart(appt: AppointmentDetail) {
    setActiveDragAppointment(appt)
    setCreatePopup(null)
  }`
);

content = content.replace(
  /async function handleDragEnd\(event: DragEndEvent\) \{\n    setActiveDragAppointment\(null\)\n    const \{ active, delta \} = event\n    if \(\!delta\.x && \!delta\.y\) return\n\n    const appt = active\.data\.current\?\.appointment as AppointmentDetail\n    if \(\!appt\) return/s,
  `async function handleDragEnd(info: PanInfo, appt: AppointmentDetail) {
    setActiveDragAppointment(null)
    const delta = info.offset
    if (!delta.x && !delta.y) return`
);

// 5. Update wrapper props
content = content.replace(
  /<DraggableWrapper id=\{appt\.id\} appointment=\{appt\}>/g,
  '<DraggableWrapper id={appt.id} appointment={appt} onDragStart={() => handleDragStart(appt)} onDragEnd={(e, info) => handleDragEnd(info, appt)}>'
);

// 6. Update mapping to include key to force remount on time change (so drag transform resets)
content = content.replace(
  /key=\{appt\.id\}\n(.*?className="absolute z-\[20\] px-0\.5) animate-in fade-in duration-300 zoom-in-95"/g,
  'key={`${appt.id}-${appt.startsAt}`}\n$1"'
);

content = content.replace(
  /key=\{appt\.id\}\n(.*?className="absolute z-\[15\] px-0\.5 opacity-60 grayscale) animate-in fade-in duration-300"/g,
  'key={`${appt.id}-${appt.startsAt}`}\n$1"'
);

// 7. Remove DndContext wrapper
content = content.replace(
  /      <DndContext \n        id="schedule-dnd"\n        sensors=\{sensors\}\n        modifiers=\{\[restrictToWindowEdges\]\}\n        onDragStart=\{handleDragStart\}\n        onDragEnd=\{handleDragEnd\} \n        onDragCancel=\{\(\) => \{ setActiveDragAppointment\(null\); \}\}\n      >\n(.*?)\n      <\/DndContext>/s,
  '$1'
);

fs.writeFileSync(path, content);
console.log("Done replacing drag implementations.");
