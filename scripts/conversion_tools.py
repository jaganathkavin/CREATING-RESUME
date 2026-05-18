import io
import json
import sys
import textwrap
import zipfile
from pathlib import Path
from typing import Iterable
from xml.etree import ElementTree as ET

from PIL import Image, ImageDraw
from docx import Document
from openpyxl import load_workbook
from pypdf import PdfReader, PdfWriter
from reportlab.graphics import renderPM
from reportlab.graphics import renderSVG
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def load_payload() -> dict:
    payload_path = Path(sys.argv[1])
    return json.loads(payload_path.read_text(encoding="utf-8"))


def ensure_inputs(payload: dict, minimum: int = 1) -> list[Path]:
    paths = [Path(item) for item in payload.get("inputs", []) if item]
    if len(paths) < minimum:
      raise ValueError("Required input files are missing.")
    return paths


def output_path(payload: dict, filename: str) -> Path:
    out_dir = Path(payload["output_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    return out_dir / filename


def save_result(path: Path, content_type: str, message: str) -> None:
    print(
        json.dumps(
            {
                "ok": True,
                "output_path": str(path),
                "output_name": path.name,
                "content_type": content_type,
                "message": message,
            }
        )
    )


def normalize_image(image: Image.Image) -> Image.Image:
    if image.mode in ("RGBA", "LA"):
        background = Image.new("RGB", image.size, (255, 255, 255))
        background.paste(image, mask=image.getchannel("A"))
        return background
    if image.mode == "P":
        return image.convert("RGB")
    if image.mode == "CMYK":
        return image.convert("RGB")
    return image


def render_text_page(text: str, destination: Path) -> None:
    width, height = 1600, 2200
    image = Image.new("RGB", (width, height), "white")
    draw = ImageDraw.Draw(image)
    wrapped = textwrap.wrap(text or "No page text could be extracted.", width=70)
    y = 80
    for line in wrapped[:90]:
        draw.text((80, y), line, fill="black")
        y += 22
    image.save(destination, "JPEG", quality=92)


def write_pdf_from_lines(lines: Iterable[str], destination: Path, title: str) -> None:
    styles = getSampleStyleSheet()
    document = SimpleDocTemplate(str(destination), pagesize=A4, title=title)
    story = []
    for line in lines:
        if not line:
            story.append(Spacer(1, 0.16 * inch))
            continue
        style = styles["Heading3"] if line.isupper() or line == title else styles["BodyText"]
        story.append(Paragraph(line.replace("&", "&amp;"), style))
        story.append(Spacer(1, 0.1 * inch))
    document.build(story)


def image_convert(payload: dict, output_format: str, filename: str) -> None:
    source = ensure_inputs(payload)[0]
    image = normalize_image(Image.open(source))
    destination = output_path(payload, filename)
    if output_format == "PNG":
        image.save(destination, "PNG", optimize=True)
        save_result(destination, "image/png", "Image converted successfully.")
    else:
        quality = int(payload.get("quality", 88))
        image.save(destination, "JPEG", quality=quality, optimize=True)
        save_result(destination, "image/jpeg", "Image converted successfully.")


def compress_image(payload: dict) -> None:
    source = ensure_inputs(payload)[0]
    image = Image.open(source)
    destination = output_path(payload, "compressed-image.jpg")
    normalize_image(image).save(destination, "JPEG", quality=int(payload.get("quality", 72)), optimize=True)
    save_result(destination, "image/jpeg", "Image compressed and saved as JPEG.")


def resize_image(payload: dict) -> None:
    source = ensure_inputs(payload)[0]
    image = Image.open(source)
    width = int(payload.get("width", 0))
    height = int(payload.get("height", 0))
    if width <= 0 and height <= 0:
        raise ValueError("Width or height is required for resize.")

    original_width, original_height = image.size
    if width <= 0:
        width = max(1, int(original_width * (height / original_height)))
    if height <= 0:
        height = max(1, int(original_height * (width / original_width)))

    resized = image.resize((width, height))
    destination = output_path(payload, "resized-image.png")
    if resized.mode in ("RGBA", "LA", "P"):
        resized.save(destination, "PNG", optimize=True)
        save_result(destination, "image/png", f"Image resized to {width} x {height}.")
    else:
        jpeg_path = output_path(payload, "resized-image.jpg")
        normalize_image(resized).save(jpeg_path, "JPEG", quality=90, optimize=True)
        save_result(jpeg_path, "image/jpeg", f"Image resized to {width} x {height}.")


def remove_background(payload: dict) -> None:
    source = ensure_inputs(payload)[0]
    image = Image.open(source).convert("RGBA")
    width, height = image.size
    samples = [
        image.getpixel((0, 0)),
        image.getpixel((width - 1, 0)),
        image.getpixel((0, height - 1)),
        image.getpixel((width - 1, height - 1)),
    ]
    base = tuple(sum(sample[index] for sample in samples) // len(samples) for index in range(3))
    threshold = int(payload.get("threshold", 42))
    pixels = image.load()
    for y in range(height):
        for x in range(width):
            red, green, blue, alpha = pixels[x, y]
            distance = abs(red - base[0]) + abs(green - base[1]) + abs(blue - base[2])
            if distance <= threshold * 3:
                pixels[x, y] = (red, green, blue, 0)
            else:
                pixels[x, y] = (red, green, blue, alpha)
    destination = output_path(payload, "background-removed.png")
    image.save(destination, "PNG", optimize=True)
    save_result(destination, "image/png", "Background removal finished. Solid backgrounds work best.")


def qr_code(payload: dict) -> None:
    text = payload.get("text", "").strip()
    if not text:
        raise ValueError("QR code text is required.")
    widget = QrCodeWidget(text)
    bounds = widget.getBounds()
    size = int(payload.get("size", 256))
    drawing = Drawing(size, size, transform=[size / (bounds[2] - bounds[0]), 0, 0, size / (bounds[3] - bounds[1]), 0, 0])
    drawing.add(widget)
    destination = output_path(payload, "qr-code.svg")
    destination.write_text(renderSVG.drawToString(drawing), encoding="utf-8")
    save_result(destination, "image/svg+xml", "QR code generated successfully.")


def images_to_pdf(payload: dict) -> None:
    sources = ensure_inputs(payload)
    destination = output_path(payload, "images-to-pdf.pdf")
    pdf = canvas.Canvas(str(destination), pagesize=A4)
    page_width, page_height = A4
    for source in sources:
        image = normalize_image(Image.open(source))
        width, height = image.size
        scale = min((page_width - 72) / width, (page_height - 72) / height)
        draw_width = width * scale
        draw_height = height * scale
        x = (page_width - draw_width) / 2
        y = (page_height - draw_height) / 2
        pdf.drawImage(ImageReader(image), x, y, width=draw_width, height=draw_height)
        pdf.showPage()
    pdf.save()
    save_result(destination, "application/pdf", "Images combined into a PDF.")


def text_to_pdf(payload: dict) -> None:
    inputs = [Path(item) for item in payload.get("inputs", []) if item]
    text = payload.get("text", "")
    if inputs:
        text = Path(inputs[0]).read_text(encoding="utf-8", errors="ignore")
    if not text.strip():
        raise ValueError("TXT to PDF needs a text file or typed text.")
    destination = output_path(payload, "text-to-pdf.pdf")
    write_pdf_from_lines(text.splitlines(), destination, "Text Document")
    save_result(destination, "application/pdf", "Text converted to PDF.")


def merge_pdf(payload: dict) -> None:
    sources = ensure_inputs(payload, minimum=2)
    writer = PdfWriter()
    for source in sources:
        writer.append(str(source))
    destination = output_path(payload, "merged.pdf")
    with destination.open("wb") as handle:
        writer.write(handle)
    save_result(destination, "application/pdf", "PDF files merged successfully.")


def pdf_to_word(payload: dict) -> None:
    source = ensure_inputs(payload)[0]
    reader = PdfReader(str(source))
    document = Document()
    document.add_heading(source.stem, level=0)
    for index, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or "No extractable text found on this page."
        document.add_heading(f"Page {index}", level=1)
        for block in [line.strip() for line in text.splitlines() if line.strip()]:
            document.add_paragraph(block)
    destination = output_path(payload, "pdf-to-word.docx")
    document.save(str(destination))
    save_result(destination, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "PDF text extracted into a Word document.")


def pdf_to_jpg(payload: dict) -> None:
    source = ensure_inputs(payload)[0]
    reader = PdfReader(str(source))
    page_outputs: list[Path] = []
    for index, page in enumerate(reader.pages, start=1):
        destination = output_path(payload, f"page-{index}.jpg")
        extracted = False
        images = getattr(page, "images", [])
        if images:
            try:
                embedded = Image.open(io.BytesIO(images[0].data))
                normalize_image(embedded).save(destination, "JPEG", quality=92)
                extracted = True
            except Exception:
                extracted = False
        if not extracted:
            render_text_page(page.extract_text() or "", destination)
        page_outputs.append(destination)

    if len(page_outputs) == 1:
        save_result(page_outputs[0], "image/jpeg", "Generated a JPG preview from the PDF.")
        return

    destination = output_path(payload, "pdf-pages.zip")
    with zipfile.ZipFile(destination, "w", zipfile.ZIP_DEFLATED) as archive:
        for item in page_outputs:
            archive.write(item, arcname=item.name)
    save_result(destination, "application/zip", "Generated JPG previews for each PDF page.")


def word_to_pdf(payload: dict) -> None:
    source = ensure_inputs(payload)[0]
    document = Document(str(source))
    lines = [paragraph.text.strip() for paragraph in document.paragraphs if paragraph.text.strip()]
    destination = output_path(payload, "word-to-pdf.pdf")
    write_pdf_from_lines(lines or ["No readable paragraph content found."], destination, source.stem)
    save_result(destination, "application/pdf", "Word document converted to a clean PDF.")


def excel_to_pdf(payload: dict) -> None:
    source = ensure_inputs(payload)[0]
    workbook = load_workbook(str(source), data_only=True)
    sheet = workbook.active
    rows = []
    for row in sheet.iter_rows(values_only=True):
        values = ["" if value is None else str(value) for value in row]
        if any(value.strip() for value in values):
            rows.append(values)
    if not rows:
        rows = [["No cell content found."]]
    destination = output_path(payload, "excel-to-pdf.pdf")
    document = SimpleDocTemplate(str(destination), pagesize=landscape(A4), title=source.stem)
    styles = getSampleStyleSheet()
    table = Table(rows, repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0b6f68")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#d5d5d5")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ]
        )
    )
    story = [Paragraph(source.stem, styles["Heading2"]), Spacer(1, 0.2 * inch), table]
    document.build(story)
    save_result(destination, "application/pdf", "Excel sheet converted to PDF.")


def powerpoint_to_pdf(payload: dict) -> None:
    source = ensure_inputs(payload)[0]
    destination = output_path(payload, "powerpoint-to-pdf.pdf")
    pdf = canvas.Canvas(str(destination), pagesize=landscape(A4))
    with zipfile.ZipFile(source, "r") as archive:
        slides = sorted(
            name
            for name in archive.namelist()
            if name.startswith("ppt/slides/slide") and name.endswith(".xml")
        )
        if not slides:
            raise ValueError("No slides were found in this PowerPoint file.")
        for index, slide_name in enumerate(slides, start=1):
            xml = ET.fromstring(archive.read(slide_name))
            texts = [node.text.strip() for node in xml.iter() if node.tag.endswith("}t") and node.text and node.text.strip()]
            pdf.setFont("Helvetica-Bold", 24)
            pdf.drawString(48, 540, f"Slide {index}")
            pdf.setFont("Helvetica", 13)
            y = 500
            for line in texts[:18]:
                for wrapped in textwrap.wrap(line, width=76):
                    pdf.drawString(56, y, wrapped)
                    y -= 20
                    if y < 72:
                        break
                if y < 72:
                    break
            pdf.showPage()
    pdf.save()
    save_result(destination, "application/pdf", "PowerPoint text content converted to PDF pages.")


def main() -> None:
    payload = load_payload()
    tool = payload["tool"]

    if tool == "png-to-jpg":
        image_convert(payload, "JPEG", "converted.jpg")
    elif tool == "jpg-to-png":
        image_convert(payload, "PNG", "converted.png")
    elif tool == "webp-to-jpg":
        image_convert(payload, "JPEG", "converted.jpg")
    elif tool == "heic-to-jpg":
        image_convert(payload, "JPEG", "converted.jpg")
    elif tool == "compress-image":
        compress_image(payload)
    elif tool == "resize-image":
        resize_image(payload)
    elif tool == "remove-background":
        remove_background(payload)
    elif tool == "qr-code-generator":
        qr_code(payload)
    elif tool == "jpg-to-pdf":
        images_to_pdf(payload)
    elif tool == "txt-to-pdf":
        text_to_pdf(payload)
    elif tool == "merge-pdf":
        merge_pdf(payload)
    elif tool == "pdf-to-word":
        pdf_to_word(payload)
    elif tool == "pdf-to-jpg":
        pdf_to_jpg(payload)
    elif tool == "word-to-pdf":
        word_to_pdf(payload)
    elif tool == "excel-to-pdf":
        excel_to_pdf(payload)
    elif tool == "powerpoint-to-pdf":
        powerpoint_to_pdf(payload)
    else:
        raise ValueError(f"Unsupported tool: {tool}")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(json.dumps({"ok": False, "error": str(error)}))
        sys.exit(1)
