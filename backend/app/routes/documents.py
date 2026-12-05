from io import BytesIO

from fastapi import APIRouter, File, HTTPException, UploadFile
from pypdf import PdfReader

router = APIRouter(prefix="/api/documents", tags=["Documents"])
MAX_FILE_SIZE = 8 * 1024 * 1024


@router.post("/extract")
async def extract_document(file: UploadFile = File(...)):
    filename = (file.filename or "").lower()
    if not (filename.endswith(".txt") or filename.endswith(".pdf")):
        raise HTTPException(status_code=415, detail="Upload a PDF or TXT file.")
    content = await file.read(MAX_FILE_SIZE + 1)
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File is larger than the 8 MB limit.")
    if filename.endswith(".txt"):
        try:
            text = content.decode("utf-8-sig")
        except UnicodeDecodeError as exc:
            raise HTTPException(status_code=400, detail="Text files must use UTF-8 encoding.") from exc
    else:
        try:
            reader = PdfReader(BytesIO(content))
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        except Exception as exc:
            raise HTTPException(status_code=400, detail="Could not read this PDF. Check that it is a valid, text-based PDF.") from exc
    if not text.strip():
        raise HTTPException(status_code=400, detail="No readable text was found in the document.")
    return {"filename": file.filename, "text": text[:12000]}
