import React, { useState } from "react";
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";
const TEMPLATES = [
  { name: "Minimal Logo", text: "A minimal vector logo of {topic}, flat design, 2-color palette, negative space, high contrast." },
  { name: "Technical Diagram", text: "A clean technical diagram of {topic}, with labeled components, thin lines, simple shapes, no 3D, consistent icon set." },
  { name: "Infographic", text: "An infographic about {topic}, concise labels, 3-5 sections, modern sans-serif typography, soft pastel palette." },
  { name: "Isometric Illustration", text: "An isometric illustration of {topic}, simplified geometry, subtle gradients, soft shadows." },
  { name: "Concept Art", text: "Concept art of {topic}, cinematic composition, atmospheric lighting, dramatic depth." }
];
export default function App() {
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("photorealistic");
  const [quality, setQuality] = useState("high");
  const [aspect, setAspect] = useState("1:1");
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState("");
  const [finalPrompt, setFinalPrompt] = useState("");
  const [error, setError] = useState("");
  function applyTemplate(template) {
    setTopic(template.text.replace("{topic}", topic || "a sample topic"));
  }
  async function handleGenerate() {
    setLoading(true); setError(""); setImage(""); setFinalPrompt("");
    try {
      if (!topic.trim()) throw new Error("Please enter a description or select a template.");
      const resp = await fetch(`${BACKEND_URL}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userPrompt: topic, style, quality, aspect_ratio: aspect })
      });
      if (!resp.ok) throw new Error("Backend error");
      const data = await resp.json();
      if (data.error) throw new Error(data.error);
      setFinalPrompt(data.finalPrompt);
      setImage(`data:${data.mime};base64,${data.imageBase64}`);
    } catch (e) {
      setError(e.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  }
  function downloadPNG() {
    if (!image) return;
    const a = document.createElement("a");
    a.href = image; a.download = "ai-generated.png";
    document.body.appendChild(a); a.click(); a.remove();
  }
  return (<div className="container">
    <h1>Dual‑Model AI Image Generator</h1>
    <div className="templates">
      {TEMPLATES.map(t => <button key={t.name} className="template-btn" onClick={() => applyTemplate(t)}>{t.name}</button>)}
    </div>
    <div className="controls">
      <input className="input" placeholder="Describe your image or click a template…" value={topic} onChange={e=>setTopic(e.target.value)} />
      <select value={style} onChange={e=>setStyle(e.target.value)}>
        <option value="photorealistic">Photorealistic</option>
        <option value="vector-minimal">Vector Minimal</option>
        <option value="flat-illustration">Flat Illustration</option>
        <option value="painterly">Painterly</option>
        <option value="cyberpunk">Cyberpunk</option>
      </select>
      <select value={quality} onChange={e=>setQuality(e.target.value)}>
        <option value="high">High</option>
        <option value="standard">Standard</option>
        <option value="draft">Draft</option>
      </select>
      <select value={aspect} onChange={e=>setAspect(e.target.value)}>
        <option value="1:1">1:1</option>
        <option value="16:9">16:9</option>
        <option value="4:3">4:3</option>
        <option value="9:16">9:16</option>
      </select>
    </div>
    <div style={{ marginTop: 12 }}>
      <button onClick={handleGenerate} disabled={loading}>{loading ? "Generating…" : "Generate"}</button>{" "}
      <button onClick={downloadPNG} disabled={!image}>Download PNG</button>{" "}
      {finalPrompt && <span className="badge">Prompt refined</span>}
    </div>
    {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
    <div className="preview">
      {finalPrompt && <div><strong>Final Prompt:</strong><div style={{ whiteSpace: "pre-wrap" }}>{finalPrompt}</div></div>}
      {image && <img src={image} alt="AI result" />}
    </div>
    <div className="footer">Uses GPT‑3.5 + DeepSeek for prompt refinement, Stability AI for image generation.</div>
  </div>);
}