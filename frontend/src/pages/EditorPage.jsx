import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/Header";
import ImageUploader from "../components/ImageUploader";
import ImageEditor from "../components/ImageEditor";
import Toolbar from "../components/Toolbar";
import HistoryList from "../components/HistoryList";
import Loader from "../components/Loader";
import { fetchHistory, uploadImageWithMeta } from "../services/imageService";
import { useAuth } from "../hooks/useAuth";

const defaultTextOptions = {
  fontFamily: "Inter",
  fontSize: 24,
  color: "#FFFFFF",
  bold: false,
  italic: false,
  align: "left",
  background: "rgba(0,0,0,0.35)"
};

const EditorPage = () => {
  const { logout } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [history, setHistory] = useState([]);
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [toolHistory, setToolHistory] = useState([]);
  const [status, setStatus] = useState("Ready");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentTool, setCurrentTool] = useState("pen");
  const [color, setColor] = useState("#FFD166");
  const [brushSize, setBrushSize] = useState(4);
  const [textOptions, setTextOptions] = useState(() => ({ ...defaultTextOptions }));
  const editorRef = useRef(null);

  const historyHighlights = useMemo(() => toolHistory.slice(-2), [toolHistory]);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchHistory();
      const entries = data.histories || [];
      setHistory(entries);
      return entries;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result);
    };
    reader.readAsDataURL(file);
  }, [file]);

  const handleUploadFile = (picked) => {
    setFile(picked);
    setStatus("New capture ready");
    setToolHistory([]);
    setCurrentTool("pen");
    setColor("#FFD166");
    setBrushSize(4);
    setTextOptions({ ...defaultTextOptions });
  };

  const handleToolSelect = (toolId) => {
    setCurrentTool(toolId);
    setToolHistory((prev) => {
      if (prev[prev.length - 1] === toolId) return prev;
      return [...prev, toolId];
    });
    setStatus(`Using ${toolId}`);
  };

  const handleColorChange = (value) => setColor(value);
  const handleBrushSizeChange = (size) => setBrushSize(size);

  const handleTextOptionChange = (field, value) => {
    setTextOptions((prev) => ({ ...prev, [field]: value }));
  };

  const handleToolbarAction = (actionId) => {
    if (!editorRef.current) return;

    switch (actionId) {
      case "undo":
        editorRef.current.undo();
        break;
      case "redo":
        editorRef.current.redo();
        break;
      case "applyCrop":
        editorRef.current.applyCrop();
        break;
      case "rotateLeft":
        editorRef.current.rotateLeft();
        break;
      case "rotateRight":
        editorRef.current.rotateRight();
        break;
      case "flipHorizontal":
        editorRef.current.flipHorizontal();
        break;
      case "flipVertical":
        editorRef.current.flipVertical();
        break;
      case "download":
        editorRef.current.download();
        break;
      default:
        break;
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview("");
    setStatus("Ready");
    setToolHistory([]);
    setCurrentTool("pen");
    setSelectedHistory(null);
    setColor("#FFD166");
    setBrushSize(4);
    setTextOptions({ ...defaultTextOptions });
  };

  // 🔥 FIXED SAVE FUNCTION
  const handleSave = async () => {
    if (!editorRef.current) return;

    setSaving(true);
    try {
      const canvas = document.querySelector("canvas");

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );

      const file = new File([blob], "edited.png", { type: "image/png" });

      const payload = await uploadImageWithMeta(file, {
        actions: toolHistory,
        source: "web-editor"
      });

      setStatus("Saved to cloud ✅");
      setFile(null);

      const entries = await loadHistory();
      const topEntry = entries[0];

      setSelectedHistory(topEntry || null);
      setPreview(topEntry?.image?.secureUrl || payload.secureUrl);

    } catch (error) {
      console.error(error);
      setStatus("Upload failed ❌");
    } finally {
      setSaving(false);
    }
  };

  const selectedEntry = selectedHistory || history[0];
  const selectedImage = selectedEntry?.image || selectedEntry;

  return (
    <div className="page-root">
      <Header onLogout={logout} />
      <main className="page-grid">
        <section className="panel">
          <div className="panel-headline">
            <h2>Editor</h2>
          </div>

          <ImageUploader onFile={handleUploadFile} />

          <ImageEditor
            ref={editorRef}
            imageSrc={preview || selectedImage?.secureUrl}
            tool={currentTool}
            color={color}
            brushSize={brushSize}
            textOptions={textOptions}
            onStatusChange={setStatus}
          />

          <Toolbar
            currentTool={currentTool}
            onSelectTool={handleToolSelect}
            color={color}
            onColorChange={handleColorChange}
            brushSize={brushSize}
            onBrushSizeChange={handleBrushSizeChange}
            textOptions={textOptions}
            onTextOptionChange={handleTextOptionChange}
            onAction={handleToolbarAction}
          />

          <div className="actions-row">
            <button className="primary" onClick={handleSave} disabled={!file || saving}>
              {saving ? "Saving..." : "Save to Cloud"}
            </button>
            <button className="ghost" onClick={handleReset}>
              Reset
            </button>
          </div>

          {saving && <Loader />}
        </section>

        <section className="panel stretch">
          {loading ? <Loader /> : <HistoryList items={history} onSelect={setSelectedHistory} />}
        </section>
      </main>
    </div>
  );
};

export default EditorPage;