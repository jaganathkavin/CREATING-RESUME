"use client";

import { useEffect, useMemo, useState } from "react";

type CategoryId = "PDF" | "Image" | "Document";

type ToolDefinition = {
  id: string;
  label: string;
  category: CategoryId;
  description: string;
  accept?: string;
  multiple?: boolean;
  status: "Live" | "Beta";
  needsText?: boolean;
  needsWidth?: boolean;
  needsHeight?: boolean;
  needsQuality?: boolean;
  needsThreshold?: boolean;
  needsSize?: boolean;
};

type ConversionResult = {
  filename: string;
  mimeType: string;
  message: string;
  url: string;
};

const toolDefinitions: ToolDefinition[] = [
  {
    id: "jpg-to-pdf",
    label: "JPG to PDF",
    category: "PDF",
    description: "Turn one or more images into a clean PDF export.",
    accept: ".jpg,.jpeg,.png,.webp",
    multiple: true,
    status: "Live"
  },
  {
    id: "pdf-to-jpg",
    label: "PDF to JPG",
    category: "PDF",
    description: "Create JPG page previews from a PDF. Multi-page results download as ZIP.",
    accept: ".pdf",
    status: "Beta"
  },
  {
    id: "merge-pdf",
    label: "Merge PDF",
    category: "PDF",
    description: "Combine multiple PDFs into one file in the uploaded order.",
    accept: ".pdf",
    multiple: true,
    status: "Live"
  },
  {
    id: "pdf-to-word",
    label: "PDF to Word",
    category: "PDF",
    description: "Extract readable PDF text into a DOCX document.",
    accept: ".pdf",
    status: "Beta"
  },
  {
    id: "png-to-jpg",
    label: "PNG to JPG",
    category: "Image",
    description: "Convert transparent or flat PNGs into JPG.",
    accept: ".png",
    status: "Live",
    needsQuality: true
  },
  {
    id: "jpg-to-png",
    label: "JPG to PNG",
    category: "Image",
    description: "Convert JPG images into PNG format.",
    accept: ".jpg,.jpeg",
    status: "Live"
  },
  {
    id: "webp-to-jpg",
    label: "WEBP to JPG",
    category: "Image",
    description: "Convert WEBP assets to JPG for wider compatibility.",
    accept: ".webp",
    status: "Live",
    needsQuality: true
  },
  {
    id: "heic-to-jpg",
    label: "HEIC to JPG",
    category: "Image",
    description: "Best-effort HEIC conversion when the local decoder is available.",
    accept: ".heic,.heif",
    status: "Beta",
    needsQuality: true
  },
  {
    id: "compress-image",
    label: "Compress Image",
    category: "Image",
    description: "Reduce image file size with adjustable JPG quality.",
    accept: ".jpg,.jpeg,.png,.webp",
    status: "Live",
    needsQuality: true
  },
  {
    id: "resize-image",
    label: "Resize Image",
    category: "Image",
    description: "Resize an image to exact width and height values.",
    accept: ".jpg,.jpeg,.png,.webp",
    status: "Live",
    needsWidth: true,
    needsHeight: true
  },
  {
    id: "remove-background",
    label: "Remove Background",
    category: "Image",
    description: "Remove solid backgrounds from product-style images.",
    accept: ".jpg,.jpeg,.png,.webp",
    status: "Beta",
    needsThreshold: true
  },
  {
    id: "qr-code-generator",
    label: "QR Code Generator",
    category: "Image",
    description: "Generate a scalable QR code for a link, note, or resume URL.",
    status: "Live",
    needsText: true,
    needsSize: true
  },
  {
    id: "word-to-pdf",
    label: "Word to PDF",
    category: "Document",
    description: "Convert DOCX text into a clean PDF layout.",
    accept: ".docx",
    status: "Live"
  },
  {
    id: "excel-to-pdf",
    label: "Excel to PDF",
    category: "Document",
    description: "Render the first Excel sheet into a readable PDF table.",
    accept: ".xlsx,.xlsm",
    status: "Live"
  },
  {
    id: "powerpoint-to-pdf",
    label: "PowerPoint to PDF",
    category: "Document",
    description: "Convert slide text into PDF pages.",
    accept: ".pptx",
    status: "Beta"
  },
  {
    id: "txt-to-pdf",
    label: "TXT to PDF",
    category: "Document",
    description: "Convert a TXT file or typed plain text into PDF.",
    accept: ".txt",
    status: "Live",
    needsText: true
  }
];

const categoryDescriptions: Record<CategoryId, string> = {
  PDF: "JPG to PDF, PDF to JPG, Merge PDF, PDF to Word",
  Image:
    "PNG to JPG, JPG to PNG, WEBP to JPG, HEIC to JPG, Compress Image, Resize Image, Remove Background, QR Code Generator",
  Document: "Word to PDF, Excel to PDF, PowerPoint to PDF, TXT to PDF"
};

function parseFilename(headerValue: string | null, fallback: string) {
  if (!headerValue) return fallback;
  const match = headerValue.match(/filename="?([^"]+)"?/i);
  return match?.[1] ?? fallback;
}

export function ConversionSuite() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("PDF");
  const [selectedToolId, setSelectedToolId] = useState("jpg-to-pdf");
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("https://resumeai-pro.example/my-resume");
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(1200);
  const [quality, setQuality] = useState(82);
  const [threshold, setThreshold] = useState(42);
  const [size, setSize] = useState(256);
  const [isConverting, setIsConverting] = useState(false);
  const [status, setStatus] = useState("Live conversion lab ready.");
  const [result, setResult] = useState<ConversionResult | null>(null);

  const selectedTool = useMemo(
    () => toolDefinitions.find((tool) => tool.id === selectedToolId) ?? toolDefinitions[0],
    [selectedToolId]
  );

  const categoryTools = useMemo(
    () => toolDefinitions.filter((tool) => tool.category === selectedCategory),
    [selectedCategory]
  );

  useEffect(() => {
    if (!categoryTools.some((tool) => tool.id === selectedToolId)) {
      setSelectedToolId(categoryTools[0]?.id ?? "jpg-to-pdf");
    }
  }, [categoryTools, selectedToolId]);

  useEffect(() => {
    return () => {
      if (result?.url) {
        URL.revokeObjectURL(result.url);
      }
    };
  }, [result]);

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(Array.from(event.target.files ?? []));
  };

  const handleConvert = async () => {
    setIsConverting(true);
    setStatus(`Running ${selectedTool.label}...`);

    try {
      const payload = new FormData();
      payload.append("tool", selectedTool.id);
      payload.append("text", text);
      payload.append("width", String(width));
      payload.append("height", String(height));
      payload.append("quality", String(quality));
      payload.append("threshold", String(threshold));
      payload.append("size", String(size));
      for (const file of files) {
        payload.append("files", file);
      }

      const response = await fetch("/api/convert", {
        method: "POST",
        body: payload
      });

      if (!response.ok) {
        const failure = (await response.json()) as { error?: string };
        throw new Error(failure.error || "Conversion failed.");
      }

      const blob = await response.blob();
      const nextUrl = URL.createObjectURL(blob);
      const filename = parseFilename(response.headers.get("Content-Disposition"), "converted-file");

      if (result?.url) {
        URL.revokeObjectURL(result.url);
      }

      setResult({
        filename,
        mimeType: response.headers.get("Content-Type") || blob.type,
        message: response.headers.get("X-Conversion-Message") || "Conversion completed.",
        url: nextUrl
      });
      setStatus(response.headers.get("X-Conversion-Message") || "Conversion completed.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Conversion failed.");
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <section className="section conversion-section" id="conversions">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Core conversion tools (35+ ready architecture)</p>
            <h2>PDF, image, and document conversions in one browser-first workspace.</h2>
          </div>
          <p>
            This suite adds the conversion stack you listed: PDF utilities, image format
            tools, background removal, QR generation, and document-to-PDF workflows. The
            current implementation ships 16 core tools and the backend shape is ready to
            scale further.
          </p>
        </div>

        <div className="conversion-category-grid">
          {(Object.keys(categoryDescriptions) as CategoryId[]).map((category) => (
            <article key={category} className="conversion-category-card">
              <span>{category}</span>
              <p>{categoryDescriptions[category]}</p>
              <button type="button" onClick={() => setSelectedCategory(category)}>
                Open {category} tools
              </button>
            </article>
          ))}
        </div>

        <div className="conversion-workspace">
          <aside className="conversion-sidebar">
            <strong>{selectedCategory} tools</strong>
            <div className="conversion-tool-list">
              {categoryTools.map((tool) => (
                <button
                  type="button"
                  key={tool.id}
                  className={selectedToolId === tool.id ? "active" : ""}
                  onClick={() => setSelectedToolId(tool.id)}
                >
                  <span>{tool.label}</span>
                  <small>{tool.status}</small>
                </button>
              ))}
            </div>
          </aside>

          <div className="conversion-panel">
            <div className="conversion-panel-head">
              <div>
                <p className="eyebrow">Live tool</p>
                <h3>{selectedTool.label}</h3>
              </div>
              <span className={selectedTool.status === "Live" ? "tool-badge tool-live" : "tool-badge tool-beta"}>
                {selectedTool.status}
              </span>
            </div>

            <p className="conversion-description">{selectedTool.description}</p>

            {selectedTool.accept ? (
              <label className="conversion-uploader">
                <span>{selectedTool.multiple ? "Upload files" : "Upload file"}</span>
                <input
                  type="file"
                  accept={selectedTool.accept}
                  multiple={selectedTool.multiple}
                  onChange={handleFiles}
                />
                <small>
                  {files.length
                    ? `${files.length} file(s): ${files.map((file) => file.name).join(", ")}`
                    : `Accepted: ${selectedTool.accept}`}
                </small>
              </label>
            ) : null}

            {selectedTool.needsText ? (
              <label className="conversion-textarea">
                <span>{selectedTool.id === "qr-code-generator" ? "QR content" : "Typed text"}</span>
                <textarea
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder={
                    selectedTool.id === "qr-code-generator"
                      ? "https://example.com/profile"
                      : "Type the text content you want to convert..."
                  }
                />
              </label>
            ) : null}

            {(selectedTool.needsWidth || selectedTool.needsHeight || selectedTool.needsQuality || selectedTool.needsThreshold || selectedTool.needsSize) ? (
              <div className="conversion-control-grid">
                {selectedTool.needsWidth ? (
                  <label>
                    Width
                    <input type="number" value={width} onChange={(event) => setWidth(Number(event.target.value) || 0)} />
                  </label>
                ) : null}
                {selectedTool.needsHeight ? (
                  <label>
                    Height
                    <input type="number" value={height} onChange={(event) => setHeight(Number(event.target.value) || 0)} />
                  </label>
                ) : null}
                {selectedTool.needsQuality ? (
                  <label>
                    Quality
                    <input type="range" min="30" max="95" value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
                    <small>{quality}%</small>
                  </label>
                ) : null}
                {selectedTool.needsThreshold ? (
                  <label>
                    Background tolerance
                    <input type="range" min="10" max="90" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
                    <small>{threshold}</small>
                  </label>
                ) : null}
                {selectedTool.needsSize ? (
                  <label>
                    QR size
                    <input type="number" value={size} onChange={(event) => setSize(Number(event.target.value) || 256)} />
                  </label>
                ) : null}
              </div>
            ) : null}

            <div className="conversion-actions">
              <button type="button" className="button button-primary" onClick={handleConvert} disabled={isConverting}>
                {isConverting ? "Converting..." : `Run ${selectedTool.label}`}
              </button>
              <p>{status}</p>
            </div>

            {result ? (
              <div className="conversion-result">
                <div>
                  <strong>{result.filename}</strong>
                  <p>{result.message}</p>
                </div>
                <a className="button button-soft" href={result.url} download={result.filename}>
                  Download result
                </a>
              </div>
            ) : null}

            {result?.mimeType.startsWith("image/") ? (
              <div className="conversion-preview">
                <img src={result.url} alt={result.filename} />
              </div>
            ) : null}

            {result?.mimeType === "application/pdf" ? (
              <div className="conversion-preview conversion-preview-pdf">
                <iframe src={result.url} title={result.filename} />
              </div>
            ) : null}

            <div className="conversion-notes">
              <strong>Notes</strong>
              <ul className="compact-list">
                <li>`PDF to JPG`, `PDF to Word`, and `PowerPoint to PDF` focus on readable content first, not pixel-perfect layout recreation.</li>
                <li>`HEIC to JPG` depends on whether the local Python imaging stack can decode the uploaded file.</li>
                <li>`Remove Background` works best for products, headshots, or objects on solid backgrounds.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
