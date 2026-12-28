"""PDF text extraction."""

from typing import BinaryIO

import pdfplumber


class UnreadablePdfError(Exception):
    """The file is not a PDF that can be opened."""


def extract_text(pdf_file: BinaryIO) -> str:
    try:
        with pdfplumber.open(pdf_file) as pdf:
            pages = [page.extract_text() or "" for page in pdf.pages]
    except Exception as exc:  # pdfminer raises many unrelated types on bad input
        raise UnreadablePdfError(str(exc)) from exc
    return "\n".join(pages).strip()
