import os
import re

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content

    # Find all <SheetContent ...> tags (potentially multi-line)
    pattern = re.compile(r'(<SheetContent\b[^>]*>)', re.DOTALL)
    
    def replacer(match):
        tag = match.group(1)
        
        # Extract className value
        class_match = re.search(r'className="([^"]*)"', tag)
        if not class_match:
            return tag
            
        classes = class_match.group(1)
        original_classes = classes
        
        # Remove border-l, border-r, border-t, border-b (standalone border side classes)
        classes = re.sub(r'\bborder-l\b', '', classes)
        classes = re.sub(r'\bborder-r\b', '', classes)
        classes = re.sub(r'\bborder-t\b', '', classes)
        classes = re.sub(r'\bborder-b\b', '', classes)
        # Remove border-adu-border (now meaningless without a border side)
        classes = re.sub(r'\bborder-adu-border\b', '', classes)
        # Remove shadow-2xl
        classes = re.sub(r'\bshadow-2xl\b', '', classes)
        # Remove border-none (now default, redundant)
        classes = re.sub(r'\bborder-none\b', '', classes)
        # Remove shadow-none (now default, redundant)
        classes = re.sub(r'\bshadow-none\b', '', classes)
        
        # Clean up double spaces
        classes = re.sub(r'\s+', ' ', classes).strip()
        
        if classes != original_classes:
            tag = tag[:class_match.start(1)] + classes + tag[class_match.end(1):]
        
        return tag

    content = pattern.sub(replacer, content)

    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")

# Process all .tsx files in src/
for root, _, files in os.walk("src"):
    for file in files:
        if file.endswith(".tsx") and file != "sheet.tsx":
            process_file(os.path.join(root, file))
