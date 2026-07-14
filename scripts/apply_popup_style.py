import os
import re

files_to_update = [
    "src/domains/scheduling/components/rebooking-sheet.tsx",
    "src/domains/guest/components/customer-quick-peek-sheet.tsx",
    "src/domains/revenue/components/invoice-detail-drawer.tsx",
    "src/domains/guest/components/consultation-sheet.tsx",
    "src/domains/guest/components/formula-sheet.tsx",
    "src/domains/guest/components/create-customer-sheet.tsx",
    "src/domains/team/components/staff-commission-sheet.tsx",
    "src/domains/team/components/edit-staff-profile-sheet.tsx"
]

def process_file(filepath):
    if not os.path.exists(filepath):
        print(f"File not found: {filepath}")
        return

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find the <SheetContent ...> block (handling newlines in the tag)
    sheet_content_pattern = re.compile(r'<SheetContent([^>]+)>', re.MULTILINE)
    match = sheet_content_pattern.search(content)
    if not match:
        print(f"Could not find SheetContent in {filepath}")
        return

    attrs = match.group(1)
    
    # Extract className 
    class_match = re.search(r'className="([^"]+)"', attrs)
    
    if class_match:
        original_classes = class_match.group(1)
    else:
        original_classes = ""

    # Keep structural classes for the inner div
    inner_classes = []
    for cls in original_classes.split():
        if cls not in ['border-l', 'border-adu-border', 'p-0', 'flex', 'flex-col', 'bg-adu-background']:
            inner_classes.append(cls)
            
    inner_classes.extend(['h-full', 'flex', 'flex-col', 'p-0', 'bg-adu-background', 'shadow-2xl', 'relative'])
    inner_class_str = " ".join(inner_classes)

    new_wrapper = f'<SheetContent side="right" showCloseButton={{false}} className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 border-none shadow-2xl justify-end !w-full">\n        <div className="{inner_class_str}">'

    new_content = content[:match.start()] + new_wrapper + content[match.end():]

    # Find the closing </SheetContent> and prepend </div>
    close_pattern = r'</SheetContent>'
    new_content = re.sub(close_pattern, r'  </div>\n      </SheetContent>', new_content)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print(f"Updated {filepath}")

for fp in files_to_update:
    process_file(fp)
