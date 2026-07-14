import os
import re

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content

    # 1. Borders
    # Replace border-white/*, border-white/\[*\]
    content = re.sub(r'border-white/(?:\[\d+\.\d+\]|\d+)', 'border-adu-border', content)
    # Replace border-[#...]
    content = re.sub(r'border-\[#[0-9a-fA-F]{3,6}\]', 'border-adu-border', content)
    content = re.sub(r'border-slate-\d+', 'border-adu-border', content)
    content = re.sub(r'border-gray-\d+', 'border-adu-border', content)
    content = re.sub(r'border-zinc-\d+', 'border-adu-border', content)
    content = re.sub(r'border-neutral-\d+', 'border-adu-border', content)
    
    # 2. Backgrounds
    # Replace bg-[#030303], bg-[#000000], bg-black with bg-adu-background
    content = re.sub(r'bg-\[#030303\]', 'bg-adu-background', content)
    content = re.sub(r'bg-\[#000000\]', 'bg-adu-background', content)
    content = re.sub(r'bg-black', 'bg-adu-background', content)
    
    # Replace bg-[#111111], bg-[#1A1A1A], bg-[#121212], bg-[#1C1C1E], bg-[#0A0A0A] with bg-adu-surface
    content = re.sub(r'bg-\[#111111\]', 'bg-adu-surface', content)
    content = re.sub(r'bg-\[#1A1A1A\]', 'bg-adu-surface', content)
    content = re.sub(r'bg-\[#121212\]', 'bg-adu-surface', content)
    content = re.sub(r'bg-\[#1C1C1E\]', 'bg-adu-surface', content)
    content = re.sub(r'bg-\[#0A0A0A\]', 'bg-adu-surface', content)

    # Replace bg-white/5, bg-white/[0.02], bg-white/[0.04], bg-white/[0.06] with bg-adu-surface or bg-adu-surface-hover
    # Usually, if it's a hover:bg-white/..., map to hover:bg-adu-surface-hover
    content = re.sub(r'hover:bg-white/(?:\[\d+\.\d+\]|\d+)', 'hover:bg-adu-surface-hover', content)
    content = re.sub(r'focus:bg-white/(?:\[\d+\.\d+\]|\d+)', 'focus:bg-adu-surface-hover', content)
    # If not hover/focus, just map to bg-adu-surface (or keep as is? User said "Table BG or element BG : #1F1F1F")
    content = re.sub(r'(?<!hover:)(?<!focus:)bg-white/(?:\[0\.0[1-4]\]|[1-5])', 'bg-adu-surface', content)
    content = re.sub(r'(?<!hover:)(?<!focus:)bg-white/(?:\[0\.0[5-9]\]|[6-9]|10|15|20)', 'bg-adu-surface-hover', content)

    # 3. Text
    # Map text-white/40, text-white/50 -> text-adu-text-muted
    content = re.sub(r'text-white/(?:40|30|20|50|\[0\.[3-5]\])', 'text-adu-text-muted', content)
    # Map text-white/60, text-white/70 -> text-adu-text-secondary
    content = re.sub(r'text-white/(?:60|70|\[0\.[6-7]\])', 'text-adu-text-secondary', content)
    # Map text-white/80, text-white/90 -> text-adu-text
    content = re.sub(r'text-white/(?:80|90|100|\[0\.[8-9]\])', 'text-adu-text', content)
    # Map text-[#ffffff] -> text-adu-text
    content = re.sub(r'text-\[#[fF]{6}\]', 'text-adu-text', content)
    
    # Text black -> text-adu-text-inverse
    content = re.sub(r'text-black', 'text-adu-text-inverse', content)
    content = re.sub(r'text-\[#000000\]', 'text-adu-text-inverse', content)

    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    return False

changed_files = 0
for root, _, files in os.walk('src'):
    for file in files:
        if file.endswith(('.tsx', '.ts', '.css')):
            if process_file(os.path.join(root, file)):
                changed_files += 1

print(f"Updated {changed_files} files.")
