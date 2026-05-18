"use client";

import { useEffect, useState } from "react";

type SavedResume = {
  id: number;
  name: string;
  role: string;
  template: string;
  content: string;
  createdAt: string;
};

const templates = ["Minimal ATS", "Creative", "Dark Mode", "Engineering", "Corporate", "International"];
const plans = ["Free", "Pro AI Credits", "Premium Templates", "Enterprise Recruiter"];

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function SaasWorkspace() {
  const [user, setUser] = useState("Demo User");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("Minimal ATS");
  const [accent, setAccent] = useState("#0b6f68");
  const [font, setFont] = useState("Modern");
  const [resumeContent, setResumeContent] = useState(
    "Professional Summary\nAspiring engineer skilled in PLC, SCADA, MATLAB, and project documentation.\n\nProject\nDesigned a PLC-based industrial automation prototype with improved process efficiency."
  );
  const [saved, setSaved] = useState<SavedResume[]>([]);
  const [parsedFile, setParsedFile] = useState("No file uploaded yet.");
  const [selectedPlan, setSelectedPlan] = useState("Free");
  const [adminMessage, setAdminMessage] = useState("Admin system ready.");
  const [voiceStatus, setVoiceStatus] = useState("Voice builder is ready.");
  const [avatarLine, setAvatarLine] = useState("Hello, I am your AI career coach. Tell me your target role.");
  const [apiResult, setApiResult] = useState("API response will appear here.");

  useEffect(() => {
    const stored = localStorage.getItem("creating-resumes-saved");
    if (stored) {
      setSaved(JSON.parse(stored) as SavedResume[]);
    }
  }, []);

  const saveResume = () => {
    const next = {
      id: Date.now(),
      name: user,
      role: "AI Resume Candidate",
      template: selectedTemplate,
      content: resumeContent,
      createdAt: new Date().toLocaleString()
    };
    const updated = [next, ...saved];
    setSaved(updated);
    localStorage.setItem("creating-resumes-saved", JSON.stringify(updated));
  };

  const startVoiceBuilder = () => {
    type SpeechRecognitionConstructor = new () => {
      lang: string;
      onresult: (event: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => void;
      start: () => void;
    };

    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: SpeechRecognitionConstructor }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionConstructor }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceStatus("Your browser does not support speech recognition. Type details manually instead.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setResumeContent((current) => `${current}\n\nVoice Note\n${text}`);
      setVoiceStatus(`Added voice note: ${text}`);
    };
    recognition.start();
    setVoiceStatus("Listening... speak your resume details now.");
  };

  const parseUpload = async (file: File | undefined) => {
    if (!file) return;

    if (file.type.includes("text") || file.name.endsWith(".txt")) {
      setParsedFile(await file.text());
      return;
    }

    setParsedFile(
      `${file.name} uploaded. Production PDF/DOCX parsing requires a backend parser, but the upload flow is working.`
    );
  };

  const runFakeApi = () => {
    setApiResult(
      JSON.stringify(
        {
          status: "success",
          endpoint: "/api/resumes",
          user,
          savedResumes: saved.length,
          selectedTemplate
        },
        null,
        2
      )
    );
  };

  return (
    <section className="section workspace-section" id="workspace">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Full SaaS demo workspace</p>
            <h2>Every feature has an interactive working demo.</h2>
          </div>
          <p>
            This is the local working version: it saves data in your browser, downloads
            files, changes templates, simulates auth/payments/admin/API, and prepares the
            exact places where real production services connect.
          </p>
        </div>

        <div className="workspace-grid">
          <article className="workspace-card">
            <h3>Authentication</h3>
            <input value={user} onChange={(event) => setUser(event.target.value)} />
            <button type="button" onClick={() => setIsLoggedIn(true)}>Sign up / Login</button>
            <button type="button" onClick={() => setIsLoggedIn(false)}>Logout</button>
            <p>Status: {isLoggedIn ? `Logged in as ${user}` : "Logged out"}</p>
            <p>Demo providers: OTP, Google, GitHub, LinkedIn buttons connect here in production.</p>
          </article>

          <article className="workspace-card">
            <h3>Template editor</h3>
            <select value={selectedTemplate} onChange={(event) => setSelectedTemplate(event.target.value)}>
              {templates.map((template) => (
                <option key={template}>{template}</option>
              ))}
            </select>
            <input value={accent} onChange={(event) => setAccent(event.target.value)} type="color" />
            <select value={font} onChange={(event) => setFont(event.target.value)}>
              <option>Modern</option>
              <option>Classic</option>
              <option>Technical</option>
            </select>
            <div className="mini-resume" style={{ borderColor: accent }}>
              <strong style={{ color: accent }}>{selectedTemplate}</strong>
              <span>{font} layout preview</span>
            </div>
          </article>

          <article className="workspace-card workspace-wide">
            <h3>Resume editor and cloud backup demo</h3>
            <textarea value={resumeContent} onChange={(event) => setResumeContent(event.target.value)} />
            <button type="button" onClick={saveResume}>Save version / cloud backup</button>
            <p>{saved.length} saved resume version(s) in browser storage.</p>
          </article>

          <article className="workspace-card">
            <h3>Export system</h3>
            <button type="button" onClick={() => window.print()}>PDF via print</button>
            <button type="button" onClick={() => downloadFile("resume.txt", resumeContent, "text/plain")}>Download TXT</button>
            <button
              type="button"
              onClick={() => downloadFile("resume.json", JSON.stringify({ user, resumeContent }, null, 2), "application/json")}
            >
              Download JSON
            </button>
            <button
              type="button"
              onClick={() => downloadFile("resume.html", `<pre>${resumeContent}</pre>`, "text/html")}
            >
              Download HTML
            </button>
            <p>DOCX export needs a DOCX library/backend in production.</p>
          </article>

          <article className="workspace-card">
            <h3>Upload parser</h3>
            <input type="file" accept=".txt,.pdf,.doc,.docx" onChange={(event) => parseUpload(event.target.files?.[0])} />
            <pre>{parsedFile}</pre>
          </article>

          <article className="workspace-card">
            <h3>Voice resume builder</h3>
            <button type="button" onClick={startVoiceBuilder}>Start voice input</button>
            <p>{voiceStatus}</p>
          </article>

          <article className="workspace-card">
            <h3>Payments and subscriptions</h3>
            <select value={selectedPlan} onChange={(event) => setSelectedPlan(event.target.value)}>
              {plans.map((plan) => (
                <option key={plan}>{plan}</option>
              ))}
            </select>
            <button type="button" onClick={() => setSelectedPlan("Pro AI Credits")}>Simulate payment success</button>
            <p>Current plan: {selectedPlan}</p>
          </article>

          <article className="workspace-card">
            <h3>Admin panel</h3>
            <button type="button" onClick={() => setAdminMessage("User moderation completed.")}>Moderate user</button>
            <button type="button" onClick={() => setAdminMessage("Template library updated.")}>Update templates</button>
            <button type="button" onClick={() => setAdminMessage("AI usage limit changed.")}>Control AI usage</button>
            <p>{adminMessage}</p>
          </article>

          <article className="workspace-card">
            <h3>AI avatar coach</h3>
            <input value={avatarLine} onChange={(event) => setAvatarLine(event.target.value)} />
            <div className="avatar-bubble">{avatarLine}</div>
          </article>

          <article className="workspace-card">
            <h3>Blockchain verification demo</h3>
            <p>Certificate hash:</p>
            <code>{btoa(resumeContent).slice(0, 32)}...</code>
            <p>Production stores this hash on-chain or in a verification ledger.</p>
          </article>

          <article className="workspace-card">
            <h3>API system preview</h3>
            <button type="button" onClick={runFakeApi}>Run API simulation</button>
            <pre>{apiResult}</pre>
          </article>
        </div>
      </div>
    </section>
  );
}
