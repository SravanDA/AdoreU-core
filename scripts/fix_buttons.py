import os
import re

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    button_pattern = re.compile(r'<(Button|ActionButton)\b([^>]*?)>', re.DOTALL)
    
    def replacer(match):
        tag_name = match.group(1)
        attrs = match.group(2)
        
        class_match = re.search(r'className=(["\'])(.*?)\1', attrs, re.DOTALL)
        if not class_match:
            return match.group(0)
            
        quote = class_match.group(1)
        original_classes_str = class_match.group(2)
        
        classes = original_classes_str.split()
        new_classes = []
        
        for cls in classes:
            # Strip out manual height, padding, rounding, and hardcoded text sizes
            if re.match(r'^(px|py|p|pt|pb|pl|pr|h|rounded)-', cls) or \
               re.match(r'^text-(\[.*?\]|xs|sm|base|lg|xl|2xl|3xl|4xl)$', cls) or \
               cls in ['bg-white', 'bg-adu-surface', 'bg-adu-background']:
                continue
            new_classes.append(cls)
            
        new_classes_str = " ".join(new_classes)
        
        # Replace the original className string with the new one
        new_attrs = attrs[:class_match.start(2)] + new_classes_str + attrs[class_match.end(2):]
        return f'<{tag_name}{new_attrs}>'

    new_content = button_pattern.sub(replacer, content)

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated {filepath}")

# Process all .tsx files in src/
for root, _, files in os.walk("src"):
    for file in files:
        if file.endswith(".tsx") and not "button.tsx" in file and not "action-button.tsx" in file:
            process_file(os.path.join(root, file))
