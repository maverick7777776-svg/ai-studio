#!/usr/bin/env python3
"""PDF／圖片轉文字。PDF 有文字層就直接取（pymupdf），沒有的頁面才用 tesseract 繁中 OCR。輸出 JSON 給 studio kit。"""
import json, subprocess, sys, tempfile
from pathlib import Path

src = Path(sys.argv[1])
pages, ocr_pages = [], 0

def tess(img):
    r = subprocess.run(['tesseract', str(img), '-', '-l', 'chi_tra+eng'], capture_output=True, text=True)
    return r.stdout

if src.suffix.lower() == '.pdf':
    try:
        import pymupdf as fitz
    except ImportError:
        import fitz
    doc = fitz.open(src)
    for i, page in enumerate(doc, 1):
        text = page.get_text().strip()
        if len(text) < 20:  # 掃描頁：沒有文字層
            with tempfile.TemporaryDirectory() as d:
                img = Path(d) / 'p.png'
                page.get_pixmap(dpi=300).save(img)
                text = tess(img).strip()
            ocr_pages += 1
        pages.append(f'## 第 {i} 頁\n\n{text}')
else:
    pages.append(tess(src).strip()); ocr_pages = 1

body = '\n\n'.join(pages)
chars = sum(len(p) for p in pages)
print(json.dumps({'ok': chars > 0, 'summary': f'{len(pages)} 頁、{chars} 字（OCR {ocr_pages} 頁' + ('，掃描辨識要人工核對）' if ocr_pages else '）'), 'body': body}, ensure_ascii=False))
