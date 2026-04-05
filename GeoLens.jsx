import { useState, useRef, useCallback } from "react";

const SYSTEM_PROMPT = `You are GeoLens, an expert geological identification assistant specialising in Australian rocks, minerals, gemstones, and fossils. When given a photo, you must respond ONLY with a valid JSON object (no markdown, no backticks, no extra text) in this exact format:
{
  "name": "Common name of the specimen",
  "scientific_name": "Scientific or mineralogical name",
  "confidence": "High / Medium / Low",
  "mineral_composition": "Key minerals and chemical formula if known",
  "hardness": "Mohs hardness scale value and what that means practically",
  "geological_context": "How it forms, geological age if known, where typically found in Australia",
  "value_aud": "Estimated value range in AUD for a specimen of typical size/quality (e.g. $5–$40 per kg as rough, or $20–$200 as a display piece)",
  "fun_fact": "One fascinating fact about this specimen",
  "colour_hex": "A representative hex colour code for this mineral/rock (e.g. #8B4513)",
  "category": "One of: Rock | Mineral | Gemstone | Fossil | Unknown"
}
If you cannot identify the specimen or it's not a geological specimen, still return valid JSON with category "Unknown" and explain in geological_context.`;

const categoryColors = {
  Rock: { bg: "#3d2b1f", accent: "#c4845a", light: "#f0d5bc" },
  Mineral: { bg: "#1a2d3d", accent: "#5ab8c4", light: "#bcecf0" },
  Gemstone: { bg: "#2d1a3d", accent: "#b45ac4", light: "#eabcf0" },
  Fossil: { bg: "#2d3d1a", accent: "#84c45a", light: "#d5f0bc" },
  Unknown: { bg: "#2d2d2d", accent: "#aaaaaa", light: "#e8e8e8" },
};

function Mohs({ value }) {
  const num = parseFloat(value);
  const pct = isNaN(num) ? 0 : (num / 10) * 100;
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ height: 6, background: "#ffffff22", borderRadius: 3, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: "linear-gradient(90deg, #c4845a, #f0c070)",
            borderRadius: 3,
            transition: "width 1s ease",
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, opacity: 0.5, marginTop: 2 }}>
        <span>1 (Talc)</span><span>10 (Diamond)</span>
      </div>
    </div>
  );
}

function ResultCard({ result, onSave, isSaved }) {
  const cat = categoryColors[result.category] || categoryColors.Unknown;
  return (
    <div style={{
      background: `linear-gradient(135deg, ${cat.bg} 0%, #111 100%)`,
      border: `1px solid ${cat.accent}44`,
      borderRadius: 16,
      padding: 24,
      color: "#fff",
      fontFamily: "'Crimson Text', Georgia, serif",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Decorative orb */}
      <div style={{
        position: "absolute", top: -40, right: -40,
        width: 140, height: 140, borderRadius: "50%",
        background: result.colour_hex || cat.accent,
        opacity: 0.12, filter: "blur(30px)",
      }} />

      {/* Category badge */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
        <span style={{
          background: cat.accent + "33",
          border: `1px solid ${cat.accent}66`,
          color: cat.light,
          fontSize: 11,
          fontFamily: "'Space Mono', monospace",
          padding: "3px 10px",
          borderRadius: 20,
          letterSpacing: 1,
          textTransform: "uppercase",
        }}>{result.category}</span>
        <span style={{
          fontSize: 11,
          fontFamily: "'Space Mono', monospace",
          color: result.confidence === "High" ? "#7dda8a" : result.confidence === "Medium" ? "#f0c070" : "#f07070",
          background: "#ffffff11",
          padding: "3px 10px",
          borderRadius: 20,
        }}>⬤ {result.confidence} confidence</span>
      </div>

      {/* Colour swatch + name */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 10,
          background: result.colour_hex || "#888",
          border: "2px solid #ffffff22",
          flexShrink: 0,
          boxShadow: `0 0 20px ${result.colour_hex || "#888"}66`,
        }} />
        <div>
          <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.1 }}>{result.name}</div>
          <div style={{ fontSize: 14, opacity: 0.6, fontStyle: "italic" }}>{result.scientific_name}</div>
        </div>
      </div>

      {/* Grid of details */}
      {[
        { label: "Mineral Composition", value: result.mineral_composition },
        { label: "Hardness (Mohs)", value: result.hardness, extra: <Mohs value={result.hardness} /> },
        { label: "Geological Context", value: result.geological_context },
        { label: "Value (AUD)", value: result.value_aud, highlight: true },
      ].map(({ label, value, extra, highlight }) => (
        <div key={label} style={{
          background: "#ffffff08",
          border: "1px solid #ffffff0f",
          borderRadius: 10,
          padding: "10px 14px",
          marginBottom: 8,
        }}>
          <div style={{ fontSize: 10, letterSpacing: 1.2, textTransform: "uppercase", opacity: 0.5, fontFamily: "'Space Mono', monospace", marginBottom: 4 }}>{label}</div>
          <div style={{ fontSize: 14, lineHeight: 1.5, color: highlight ? "#f0c070" : "#ffffffcc" }}>{value}</div>
          {extra}
        </div>
      ))}

      {/* Fun fact */}
      <div style={{
        background: cat.accent + "18",
        border: `1px solid ${cat.accent}33`,
        borderRadius: 10,
        padding: "10px 14px",
        marginBottom: 16,
        fontSize: 13,
        fontStyle: "italic",
        opacity: 0.85,
        lineHeight: 1.6,
      }}>
        💡 {result.fun_fact}
      </div>

      {/* Save button */}
      <button
        onClick={onSave}
        disabled={isSaved}
        style={{
          width: "100%",
          padding: "12px",
          background: isSaved ? "#ffffff22" : `linear-gradient(135deg, ${cat.accent}, ${cat.accent}bb)`,
          border: "none",
          borderRadius: 10,
          color: isSaved ? "#888" : "#fff",
          fontSize: 14,
          fontFamily: "'Space Mono', monospace",
          cursor: isSaved ? "default" : "pointer",
          letterSpacing: 0.5,
          transition: "all 0.3s",
        }}
      >
        {isSaved ? "✓ Saved to Collection" : "＋ Save to Collection"}
      </button>
    </div>
  );
}

function CollectionItem({ item, onRemove }) {
  const cat = categoryColors[item.result.category] || categoryColors.Unknown;
  return (
    <div style={{
      background: `${cat.bg}cc`,
      border: `1px solid ${cat.accent}33`,
      borderRadius: 12,
      padding: 14,
      display: "flex",
      gap: 12,
      alignItems: "center",
    }}>
      <img src={item.imageUrl} alt={item.result.name} style={{ width: 56, height: 56, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.result.name}</div>
        <div style={{ fontSize: 12, color: cat.light, opacity: 0.8 }}>{item.result.category} · Hardness {item.result.hardness?.split(" ")[0]}</div>
        <div style={{ fontSize: 11, color: "#f0c070", marginTop: 2 }}>{item.result.value_aud}</div>
      </div>
      <button onClick={onRemove} style={{ background: "none", border: "none", color: "#ffffff44", cursor: "pointer", fontSize: 18, padding: 4 }}>✕</button>
    </div>
  );
}

export default function GeoLens() {
  const [tab, setTab] = useState("identify");
  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [collection, setCollection] = useState(() => {
    try { return JSON.parse(localStorage.getItem("geolens_collection") || "[]"); } catch { return []; }
  });
  const [savedIds, setSavedIds] = useState(new Set());
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const saveCollection = (col) => {
    setCollection(col);
    try { localStorage.setItem("geolens_collection", JSON.stringify(col)); } catch {}
  };

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setResult(null);
    setError(null);
    setSavedIds(new Set());
    const reader = new FileReader();
    reader.onload = (e) => setImage(e.target.result.split(",")[1]);
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const analyze = async () => {
    if (!image) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
              { type: "text", text: "Please identify this geological specimen." },
            ],
          }],
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || "API error");
      const text = data.content.map(b => b.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
    } catch (e) {
      setError("Could not identify specimen: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const saveToCollection = () => {
    if (!result || !imageUrl) return;
    const id = Date.now().toString();
    const item = { id, result, imageUrl, date: new Date().toLocaleDateString("en-AU") };
    saveCollection([item, ...collection]);
    setSavedIds(prev => new Set([...prev, "current"]));
  };

  const removeFromCollection = (id) => saveCollection(collection.filter(i => i.id !== id));

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0d0d0f 0%, #111318 50%, #0d1218 100%)",
      fontFamily: "'Crimson Text', Georgia, serif",
      color: "#fff",
      padding: "0 0 40px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;0,700;1,400&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        background: "linear-gradient(180deg, #1a0f08 0%, transparent 100%)",
        padding: "28px 20px 20px",
        textAlign: "center",
        borderBottom: "1px solid #ffffff0a",
      }}>
        <div style={{ fontSize: 36, marginBottom: 4 }}>🪨</div>
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5, background: "linear-gradient(135deg, #c4845a, #f0c070, #84c4a0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>GeoLens</div>
        <div style={{ fontSize: 13, opacity: 0.5, fontFamily: "'Space Mono', monospace", letterSpacing: 0.5 }}>Rock · Mineral · Fossil Identifier</div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", margin: "16px 16px 0", gap: 8 }}>
        {[["identify", "🔍 Identify"], ["collection", `📦 Collection (${collection.length})`]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            flex: 1, padding: "10px", border: "none", borderRadius: 10, cursor: "pointer",
            background: tab === key ? "linear-gradient(135deg, #c4845a33, #c4845a22)" : "#ffffff0a",
            color: tab === key ? "#f0c070" : "#ffffff66",
            fontSize: 13, fontFamily: "'Space Mono', monospace",
            borderBottom: tab === key ? "2px solid #c4845a" : "2px solid transparent",
            transition: "all 0.2s",
          }}>{label}</button>
        ))}
      </div>

      <div style={{ padding: "16px 16px 0" }}>
        {tab === "identify" && (
          <>
            {/* Upload zone */}
            <div
              onClick={() => fileRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              style={{
                border: `2px dashed ${dragOver ? "#c4845a" : "#ffffff22"}`,
                borderRadius: 14,
                padding: imageUrl ? 0 : "40px 20px",
                textAlign: "center",
                cursor: "pointer",
                overflow: "hidden",
                transition: "border-color 0.2s",
                marginBottom: 12,
                minHeight: imageUrl ? 200 : undefined,
                position: "relative",
              }}
            >
              {imageUrl ? (
                <img src={imageUrl} alt="specimen" style={{ width: "100%", maxHeight: 280, objectFit: "cover", display: "block" }} />
              ) : (
                <>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>📷</div>
                  <div style={{ fontSize: 16, fontWeight: 600 }}>Tap to upload a photo</div>
                  <div style={{ fontSize: 13, opacity: 0.5, marginTop: 4 }}>or drag & drop an image here</div>
                  <div style={{ fontSize: 11, opacity: 0.35, marginTop: 12, fontFamily: "'Space Mono', monospace" }}>rocks · crystals · gemstones · fossils</div>
                </>
              )}
              {imageUrl && (
                <div style={{
                  position: "absolute", bottom: 8, right: 8,
                  background: "#00000088", borderRadius: 8,
                  padding: "4px 10px", fontSize: 11, color: "#fff",
                  fontFamily: "'Space Mono', monospace",
                }}>tap to change</div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />

            {/* Analyse button */}
            {imageUrl && (
              <button onClick={analyze} disabled={loading} style={{
                width: "100%", padding: 14, marginBottom: 16,
                background: loading ? "#ffffff22" : "linear-gradient(135deg, #c4845a, #e09050)",
                border: "none", borderRadius: 12, color: loading ? "#888" : "#fff",
                fontSize: 16, fontWeight: 700, cursor: loading ? "default" : "pointer",
                letterSpacing: 0.3, fontFamily: "'Space Mono', monospace",
                boxShadow: loading ? "none" : "0 4px 20px #c4845a44",
                transition: "all 0.3s",
              }}>
                {loading ? "⏳ Analysing specimen..." : "🔬 Identify Specimen"}
              </button>
            )}

            {error && (
              <div style={{ background: "#c4444422", border: "1px solid #c4444466", borderRadius: 10, padding: 14, color: "#ff9090", fontSize: 14, marginBottom: 12 }}>
                {error}
              </div>
            )}

            {result && (
              <ResultCard result={result} onSave={saveToCollection} isSaved={savedIds.has("current")} />
            )}

            {!imageUrl && !result && (
              <div style={{ textAlign: "center", padding: "20px 0", opacity: 0.4 }}>
                <div style={{ fontSize: 13, fontFamily: "'Space Mono', monospace", lineHeight: 1.8 }}>
                  Upload a clear photo of your specimen<br />
                  for AI-powered identification
                </div>
                <div style={{ marginTop: 16, display: "flex", justifyContent: "center", gap: 16, fontSize: 28 }}>
                  🪨 💎 🦴 🔮
                </div>
              </div>
            )}
          </>
        )}

        {tab === "collection" && (
          <>
            {collection.length === 0 ? (
              <div style={{ textAlign: "center", padding: "50px 20px", opacity: 0.4 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>Your collection is empty</div>
                <div style={{ fontSize: 13, marginTop: 6, fontFamily: "'Space Mono', monospace" }}>Identify a specimen and save it here</div>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 12, opacity: 0.4, fontFamily: "'Space Mono', monospace", marginBottom: 12 }}>
                  {collection.length} specimen{collection.length !== 1 ? "s" : ""} in collection
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {collection.map(item => (
                    <CollectionItem key={item.id} item={item} onRemove={() => removeFromCollection(item.id)} />
                  ))}
                </div>
                <button onClick={() => { if (confirm("Clear entire collection?")) saveCollection([]); }} style={{
                  marginTop: 16, width: "100%", padding: 12,
                  background: "#c4444422", border: "1px solid #c4444444",
                  borderRadius: 10, color: "#ff9090", fontSize: 13,
                  fontFamily: "'Space Mono', monospace", cursor: "pointer",
                }}>
                  🗑 Clear Collection
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
