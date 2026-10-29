from __future__ import annotations

import io
import logging

log = logging.getLogger(__name__)


def extract_text_from_pdf(data: bytes) -> tuple[str, str]:
    """
    Returns (text, method) where method is pymupdf | pdfplumber | tesseract | empty.
    """
    text = _pymupdf(data)
    if _enough(text):
        tables = _pdfplumber_tables(data)
        if tables:
            text = text + "\n\n--- tables ---\n" + tables
        return text.strip(), "pymupdf"

    text2 = _pdfplumber(data)
    if _enough(text2):
        return text2.strip(), "pdfplumber"

    ocr = _tesseract(data)
    if _enough(ocr):
        return ocr.strip(), "tesseract"

    return (text or text2 or ocr or "").strip(), "empty"


def _enough(text: str) -> bool:
    return len((text or "").strip()) >= 80


def _pymupdf(data: bytes) -> str:
    try:
        import pymupdf

        doc = pymupdf.open(stream=data, filetype="pdf")
        parts = []
        for page in doc:
            parts.append(page.get_text("text"))
        doc.close()
        return "\n".join(parts)
    except Exception as e:
        log.warning("PyMuPDF failed: %s", e)
        return ""


def _pdfplumber(data: bytes) -> str:
    try:
        import pdfplumber

        parts = []
        with pdfplumber.open(io.BytesIO(data)) as pdf:
            for page in pdf.pages:
                parts.append(page.extract_text() or "")
        return "\n".join(parts)
    except Exception as e:
        log.warning("pdfplumber failed: %s", e)
        return ""


def _pdfplumber_tables(data: bytes) -> str:
    try:
        import pdfplumber

        rows_out = []
        with pdfplumber.open(io.BytesIO(data)) as pdf:
            for i, page in enumerate(pdf.pages, 1):
                tables = page.extract_tables() or []
                for t in tables:
                    rows_out.append(f"[page {i}]")
                    for row in t:
                        rows_out.append(" | ".join((c or "").strip() for c in row))
        return "\n".join(rows_out)
    except Exception:
        return ""


def _tesseract(data: bytes) -> str:
    try:
        import pymupdf
        import pytesseract
        from PIL import Image

        doc = pymupdf.open(stream=data, filetype="pdf")
        parts = []
        # Limit OCR pages for cost/time
        for page in list(doc)[:5]:
            pix = page.get_pixmap(dpi=200)
            img = Image.open(io.BytesIO(pix.tobytes("png")))
            try:
                parts.append(pytesseract.image_to_string(img, lang="eng+hin"))
            except Exception:
                parts.append(pytesseract.image_to_string(img, lang="eng"))
        doc.close()
        return "\n".join(parts)
    except Exception as e:
        log.warning("Tesseract OCR failed (is tesseract installed?): %s", e)
        return ""
