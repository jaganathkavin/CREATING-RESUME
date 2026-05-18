import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function resolvePythonCommand() {
  const home = os.homedir();
  const bundledWin = path.join(home, ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "python", "python.exe");
  const bundledUnix = path.join(home, ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "python", "bin", "python3");
  const candidates = [
    process.env.PYTHON_BIN,
    process.env.CODEX_PYTHON_BIN,
    bundledWin,
    bundledUnix,
    "python3",
    "python"
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    if (!candidate.includes(path.sep) || existsSync(candidate)) {
      return candidate;
    }
  }

  return "python";
}

async function runPythonConverter(payloadPath: string) {
  const python = resolvePythonCommand();
  const scriptPath = path.join(process.cwd(), "scripts", "conversion_tools.py");

  return new Promise<{ stdout: string; stderr: string; code: number | null }>((resolve) => {
    const child = spawn(python, [scriptPath, payloadPath], {
      cwd: process.cwd(),
      stdio: ["ignore", "pipe", "pipe"]
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("close", (code) => {
      resolve({ stdout, stderr, code });
    });
  });
}

export async function POST(request: Request) {
  const tempParent = path.join(process.cwd(), "tmp", "api-convert-");
  await mkdir(path.dirname(tempParent), { recursive: true });
  const tempRoot = await mkdtemp(tempParent);

  try {
    const formData = await request.formData();
    const tool = String(formData.get("tool") || "").trim();

    if (!tool) {
      return NextResponse.json({ ok: false, error: "Tool is required." }, { status: 400 });
    }

    const rawFiles = [...formData.getAll("files"), formData.get("file")].filter(Boolean);
    const inputs: string[] = [];

    for (const entry of rawFiles) {
      if (!(entry instanceof File)) continue;
      const bytes = Buffer.from(await entry.arrayBuffer());
      const safeName = entry.name.replace(/[^\w.-]+/g, "-");
      const destination = path.join(tempRoot, safeName || `upload-${inputs.length + 1}`);
      await writeFile(destination, bytes);
      inputs.push(destination);
    }

    const payload = {
      tool,
      text: String(formData.get("text") || ""),
      width: Number(formData.get("width") || 0),
      height: Number(formData.get("height") || 0),
      quality: Number(formData.get("quality") || 88),
      threshold: Number(formData.get("threshold") || 42),
      size: Number(formData.get("size") || 256),
      inputs,
      output_dir: tempRoot
    };

    const payloadPath = path.join(tempRoot, "payload.json");
    await writeFile(payloadPath, JSON.stringify(payload), "utf-8");

    const { stdout, stderr, code } = await runPythonConverter(payloadPath);

    if (code !== 0) {
      let message = stderr.trim() || "Conversion failed.";
      try {
        const parsed = JSON.parse(stdout.trim());
        message = parsed.error || message;
      } catch {
        // Keep stderr message.
      }
      return NextResponse.json({ ok: false, error: message }, { status: 500 });
    }

    const parsed = JSON.parse(stdout.trim()) as {
      ok: boolean;
      output_path: string;
      output_name: string;
      content_type: string;
      message: string;
    };

    const fileBuffer = await readFile(parsed.output_path);
    return new Response(fileBuffer, {
      headers: {
        "Content-Type": parsed.content_type,
        "Content-Disposition": `attachment; filename="${parsed.output_name}"`,
        "X-Conversion-Message": parsed.message
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Conversion failed."
      },
      { status: 500 }
    );
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
}
