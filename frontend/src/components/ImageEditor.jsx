import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState
} from "react";
import { ActionIcon } from "./IconLibrary";

const getCanvasContext = (canvas) => canvas?.getContext("2d");

const normalizePointer = (canvas, event) => {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width ? rect.width / canvas.width : 1;
  const scaleY = canvas.height ? rect.height / canvas.height : 1;
  const x = (event.clientX - rect.left) / scaleX;
  const y = (event.clientY - rect.top) / scaleY;
  return { x, y };
};

const drawArrow = (ctx, from, to) => {
  const headLength = 10;
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - headLength * Math.cos(angle - Math.PI / 6), to.y - headLength * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(to.x - headLength * Math.cos(angle + Math.PI / 6), to.y - headLength * Math.sin(angle + Math.PI / 6));
  ctx.lineTo(to.x, to.y);
  ctx.closePath();
  ctx.fill();
};

const buildTextStyle = (options) => {
  const { fontFamily, fontSize, bold, italic } = options;
  const weight = bold ? "bold" : "400";
  const style = italic ? "italic" : "normal";
  return `${style} ${weight} ${fontSize}px ${fontFamily}`;
};

const ImageEditor = forwardRef(
  (
    {
      imageSrc,
      tool = "pen",
      color = "#FFD166",
      brushSize = 4,
      textOptions = {
        fontFamily: "Inter",
        fontSize: 24,
        color: "#FFFFFF",
        bold: false,
        italic: false,
        align: "left",
        background: "rgba(0,0,0,0.25)"
      },
      onStatusChange,
      historyLimit = 20
    },
    ref
  ) => {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const [baseImage, setBaseImage] = useState(null);
    const [canvasSize, setCanvasSize] = useState({ width: 800, height: 450 });
    const [elements, setElements] = useState([]);
    const [currentStroke, setCurrentStroke] = useState(null);
    const [currentShape, setCurrentShape] = useState(null);
    const [selection, setSelection] = useState(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [textDraft, setTextDraft] = useState(null);
    const [historyStack, setHistoryStack] = useState([]);
    const [redoStack, setRedoStack] = useState([]);
    const [cropPreview, setCropPreview] = useState(null);
    const [canvasBounds, setCanvasBounds] = useState(null);
    const [statusMessage, setStatusMessage] = useState("Ready");
    const elementsRef = useRef(elements);

    useEffect(() => {
      elementsRef.current = elements;
    }, [elements]);

    const captureSnapshot = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      return {
        imageSrc: canvas.toDataURL("image/png"),
        elements: elementsRef.current.map((element) => ({ ...element }))
      };
    }, []);

    const pushHistory = useCallback(() => {
      const snapshot = captureSnapshot();
      if (!snapshot) return;
      setHistoryStack((prev) => {
        const next = [...prev, snapshot];
        return next.slice(-historyLimit);
      });
      setRedoStack([]);
    }, [captureSnapshot, historyLimit]);

    const restoreSnapshot = useCallback((snapshot) => {
      if (!snapshot) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        setBaseImage(img);
        setCanvasSize({ width: img.naturalWidth, height: img.naturalHeight });
        setElements(snapshot.elements);
        setCurrentShape(null);
        setCurrentStroke(null);
        setSelection(null);
        setTextDraft(null);
      };
      img.src = snapshot.imageSrc;
    }, []);

    const undo = useCallback(() => {
      if (!historyStack.length) return;
      const snapshot = historyStack[historyStack.length - 1];
      const current = captureSnapshot();
      setHistoryStack((prev) => prev.slice(0, -1));
      if (current) {
        setRedoStack((prev) => [...prev, current].slice(-historyLimit));
      }
      restoreSnapshot(snapshot);
    }, [captureSnapshot, historyLimit, historyStack, restoreSnapshot]);

    const redo = useCallback(() => {
      if (!redoStack.length) return;
      const snapshot = redoStack[redoStack.length - 1];
      const current = captureSnapshot();
      setRedoStack((prev) => prev.slice(0, -1));
      if (current) {
        setHistoryStack((prev) => [...prev, current].slice(-historyLimit));
      }
      restoreSnapshot(snapshot);
    }, [captureSnapshot, historyLimit, redoStack, restoreSnapshot]);

    const updateStatus = useCallback(
      (message) => {
        setStatusMessage(message);
        if (onStatusChange) {
          onStatusChange(message);
        }
      },
      [onStatusChange]
    );

    useEffect(() => {
      updateStatus(statusMessage);
    }, [statusMessage, updateStatus]);

    const drawScene = useCallback(() => {
      const canvas = canvasRef.current;
      const ctx = getCanvasContext(canvas);
      if (!canvas || !ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (baseImage) {
        ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
      }
      elements.forEach((element) => {
        renderElement(ctx, element);
      });
      if (currentStroke) {
        renderElement(ctx, currentStroke, true);
      }
      if (currentShape) {
        renderElement(ctx, currentShape, true);
      }
      if (selection) {
        ctx.save();
        ctx.strokeStyle = "#84ffff";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(selection.x, selection.y, selection.width, selection.height);
        ctx.restore();
      }
      if (cropPreview) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.8)";
        ctx.lineWidth = 1;
        ctx.strokeRect(cropPreview.x, cropPreview.y, cropPreview.width, cropPreview.height);
        ctx.restore();
      }
    }, [baseImage, elements, currentShape, currentStroke, selection, cropPreview, textOptions]);

    useEffect(() => {
      drawScene();
    }, [drawScene]);

    const resizeCanvas = useCallback(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = canvasSize.width;
        canvas.height = canvasSize.height;
        drawScene();
      }
    }, [canvasSize, drawScene]);

    useEffect(() => {
      resizeCanvas();
    }, [resizeCanvas]);

    const setupCanvasBounds = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      setCanvasBounds(rect);
    }, []);

    useEffect(() => {
      setupCanvasBounds();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const observer = new ResizeObserver(setupCanvasBounds);
      observer.observe(canvas);
      return () => observer.disconnect();
    }, [setupCanvasBounds]);

    const renderElement = (ctx, element, preview = false) => {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const lineWidth = element.lineWidth || 2;
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = element.color || color;
      ctx.fillStyle = element.color || color;
      if (element.erase) {
        ctx.globalCompositeOperation = "destination-out";
      } else {
        ctx.globalCompositeOperation = "source-over";
      }
      switch (element.type) {
        case "path": {
          const points = element.points || [];
          if (!points.length) break;
          ctx.beginPath();
          ctx.moveTo(points[0].x, points[0].y);
          points.forEach((point) => {
            ctx.lineTo(point.x, point.y);
          });
          ctx.stroke();
          ctx.closePath();
          break;
        }
        case "rectangle": {
          const x = Math.min(element.start.x, element.end.x);
          const y = Math.min(element.start.y, element.end.y);
          const width = Math.abs(element.end.x - element.start.x);
          const height = Math.abs(element.end.y - element.start.y);
          ctx.strokeRect(x, y, width, height);
          break;
        }
        case "circle": {
          const radius = Math.hypot(element.end.x - element.start.x, element.end.y - element.start.y);
          ctx.beginPath();
          ctx.arc(element.start.x, element.start.y, radius, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case "line": {
          ctx.beginPath();
          ctx.moveTo(element.start.x, element.start.y);
          ctx.lineTo(element.end.x, element.end.y);
          ctx.stroke();
          break;
        }
        case "arrow": {
          drawArrow(ctx, element.start, element.end);
          break;
        }
        case "text": {
          const font = buildTextStyle(element.options || textOptions);
          ctx.font = font;
          ctx.fillStyle = element.options?.color || textOptions.color;
          ctx.textAlign = element.options?.align || "left";
          ctx.textBaseline = "top";
          if (element.options?.background) {
            const metrics = ctx.measureText(element.text);
            const width = metrics.width + 16;
            const height = (element.options?.fontSize || textOptions.fontSize) + 8;
            ctx.fillStyle = element.options.background;
            ctx.fillRect(element.x - 8, element.y - 4, width, height);
            ctx.fillStyle = element.options.color || textOptions.color;
          }
          ctx.fillText(element.text, element.x, element.y);
          break;
        }
        case "cover": {
          ctx.fillStyle = element.color;
          ctx.fillRect(element.x, element.y, element.width, element.height);
          break;
        }
        default:
          break;
      }
      ctx.restore();
    };

    const handleMouseDown = (event) => {
      if (!baseImage) return;
      const pointer = normalizePointer(canvasRef.current, event);
      if (!pointer) return;
      if (["pen", "eraser"].includes(tool)) {
        pushHistory();
        setCurrentStroke({
          id: Date.now(),
          type: "path",
          color: tool === "eraser" ? "#000" : color,
          lineWidth: brushSize,
          erase: tool === "eraser",
          points: [pointer]
        });
        setIsDrawing(true);
        updateStatus(tool === "eraser" ? "Erasing" : "Drawing");
        return;
      }
      if (["rectangle", "circle", "line", "arrow"].includes(tool)) {
        pushHistory();
        setCurrentShape({
          id: Date.now(),
          type: tool,
          start: pointer,
          end: pointer,
          color,
          lineWidth: brushSize
        });
        setIsDrawing(true);
        updateStatus(`${tool.charAt(0).toUpperCase() + tool.slice(1)} ready`);
        return;
      }
      if (tool === "crop" || tool === "textReplace") {
        pushHistory();
        setSelection({ x: pointer.x, y: pointer.y, width: 0, height: 0 });
        setCropPreview(null);
        setIsDrawing(true);
        return;
      }
      if (tool === "text") {
        pushHistory();
        setTextDraft({
          id: Date.now(),
          type: "text",
          text: "",
          x: pointer.x,
          y: pointer.y,
          width: 200,
          height: 60,
          options: textOptions
        });
        updateStatus("Type your caption");
        return;
      }
      if (tool === "textReplace") {
        // Fallback for second click when selection already exists
      }
    };

    const handleMouseMove = (event) => {
      if (!isDrawing) return;
      const pointer = normalizePointer(canvasRef.current, event);
      if (!pointer) return;
      if (currentStroke) {
        setCurrentStroke((prev) => ({ ...prev, points: [...prev.points, pointer] }));
        drawScene();
      }
      if (currentShape) {
        setCurrentShape((prev) => ({ ...prev, end: pointer }));
        drawScene();
      }
      if (selection) {
        setSelection((prev) => {
          const width = pointer.x - prev.x;
          const height = pointer.y - prev.y;
          return { ...prev, width, height };
        });
        return;
      }
    };

    const handleMouseUp = () => {
      if (currentStroke) {
        if (currentStroke.points.length > 1) {
          setElements((prev) => {
            const next = [...prev, currentStroke];
            return next;
          });
        }
        setCurrentStroke(null);
      }
      if (currentShape) {
        setElements((prev) => [...prev, currentShape]);
        setCurrentShape(null);
      }
      if (selection) {
        setCropPreview({
          x: Math.min(selection.x, selection.x + selection.width),
          y: Math.min(selection.y, selection.y + selection.height),
          width: Math.abs(selection.width),
          height: Math.abs(selection.height)
        });
        if (tool === "textReplace") {
          setTextDraft((draft) =>
            draft
              ? {
                  ...draft,
                  x: Math.min(selection.x, selection.x + selection.width),
                  y: Math.min(selection.y, selection.y + selection.height),
                  width: Math.abs(selection.width),
                  height: Math.abs(selection.height)
                }
              : {
                  id: Date.now(),
                  type: "text",
                  text: "",
                  x: Math.min(selection.x, selection.x + selection.width),
                  y: Math.min(selection.y, selection.y + selection.height),
                  width: Math.abs(selection.width),
                  height: Math.abs(selection.height),
                  options: textOptions
                }
          );
        }
        setSelection(null);
      }
      setIsDrawing(false);
      updateStatus("Ready");
    };

    const handleDownload = () => {
      drawScene();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const payload = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = payload;
      link.download = "enhanced-screenshot.png";
      link.click();
    };

    const handleTextCommit = () => {
      if (!textDraft || !textDraft.text.trim()) {
        setTextDraft(null);
        return;
      }
      setElements((prev) => {
        const next = [...prev];
        if (textDraft.options?.background && textDraft.width && textDraft.height) {
          next.push({
            id: `${textDraft.id}-cover`,
            type: "cover",
            x: textDraft.x,
            y: textDraft.y,
            width: textDraft.width,
            height: textDraft.height,
            color: textDraft.options.background
          });
        }
        next.push(textDraft);
        return next;
      });
      setTextDraft(null);
      updateStatus("Text added");
    };

    const handleCropAction = () => {
      if (!cropPreview) return;
      pushHistory();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const offscreen = document.createElement("canvas");
      offscreen.width = cropPreview.width;
      offscreen.height = cropPreview.height;
      const ctx = offscreen.getContext("2d");
      ctx.drawImage(
        canvas,
        cropPreview.x,
        cropPreview.y,
        cropPreview.width,
        cropPreview.height,
        0,
        0,
        cropPreview.width,
        cropPreview.height
      );
      const img = new Image();
      img.onload = () => {
        setBaseImage(img);
        setCanvasSize({ width: cropPreview.width, height: cropPreview.height });
        setElements([]);
        setCropPreview(null);
      };
      img.src = offscreen.toDataURL("image/png");
      updateStatus("Cropped");
    };

    const rotateImage = useCallback(
      (angle) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        pushHistory();
        const offscreen = document.createElement("canvas");
        offscreen.width = canvas.height;
        offscreen.height = canvas.width;
        const ctx = offscreen.getContext("2d");
        ctx.translate(offscreen.width / 2, offscreen.height / 2);
        ctx.rotate((angle * Math.PI) / 180);
        ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
        const img = new Image();
        img.onload = () => {
          setBaseImage(img);
          setCanvasSize({ width: offscreen.width, height: offscreen.height });
          setElements([]);
        };
        img.src = offscreen.toDataURL("image/png");
        updateStatus("Rotated");
      },
      [pushHistory]
    );

    const flipImage = useCallback(
      (direction) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        pushHistory();
        const offscreen = document.createElement("canvas");
        offscreen.width = canvas.width;
        offscreen.height = canvas.height;
        const ctx = offscreen.getContext("2d");
        ctx.translate(
          direction === "horizontal" ? canvas.width : 0,
          direction === "vertical" ? canvas.height : 0
        );
        ctx.scale(direction === "horizontal" ? -1 : 1, direction === "vertical" ? -1 : 1);
        ctx.drawImage(canvas, 0, 0);
        const img = new Image();
        img.onload = () => {
          setBaseImage(img);
          setCanvasSize({ width: offscreen.width, height: offscreen.height });
          setElements([]);
        };
        img.src = offscreen.toDataURL("image/png");
        updateStatus("Flipped");
      },
      [pushHistory]
    );

    const handleKeyDown = useCallback(
      (event) => {
        if ((event.metaKey || event.ctrlKey) && event.key === "z") {
          event.preventDefault();
          undo();
        } else if ((event.metaKey || event.ctrlKey) && event.key === "y") {
          event.preventDefault();
          redo();
        }
      },
      [redo, undo]
    );
    const handleSaveToCloud = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.toBlob(async (blob) => {
        if (!blob) return;

        try {
          const { uploadImageWithMeta } = await import("../services/imageService");

          const result = await uploadImageWithMeta(blob, {
            edited: true,
            timestamp: Date.now()
          });

          console.log(result);
          updateStatus("Uploaded to cloud ✅");
        } catch (error) {
          console.error(error);
          updateStatus("Upload failed ❌");
        }
      }, "image/png");
    };

    useImperativeHandle(
      ref,
      () => ({
        undo,
        redo,
        download: () => handleDownload(),
        applyCrop: () => handleCropAction(),
        rotateLeft: () => rotateImage(-90),
        rotateRight: () => rotateImage(90),
        flipHorizontal: () => flipImage("horizontal"),
        flipVertical: () => flipImage("vertical"),
        saveToCloud: () => handleSaveToCloud()
      }),
      [flipImage, handleCropAction, handleDownload, rotateImage, redo, undo]
    );

    useEffect(() => {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [handleKeyDown]);

    const textOverlayPosition = useMemo(() => {
      if (!textDraft || !canvasBounds || !canvasRef.current) return { left: 0, top: 0, width: 0, height: 0 };
      const scaleX = canvasBounds.width / canvasRef.current.width;
      const scaleY = canvasBounds.height / canvasRef.current.height;
      return {
        left: textDraft.x * scaleX,
        top: textDraft.y * scaleY,
        width: (textDraft.width || 200) * scaleX,
        height: (textDraft.height || 60) * scaleY
      };
    }, [canvasBounds, textDraft]);

    useEffect(() => {
      if (!imageSrc) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        setBaseImage(img);
        setCanvasSize({ width: img.naturalWidth, height: img.naturalHeight });
        setElements([]);
        setHistoryStack([]);
        setRedoStack([]);
        setSelection(null);
        setTextDraft(null);
        setCropPreview(null);
        updateStatus("Image ready");
      };
      img.src = imageSrc;
    }, [imageSrc, updateStatus]);

    return (
      <div className="image-editor" ref={containerRef}>
        {imageSrc ? (
          <div className="canvas-shell" style={{ position: "relative" }}>
            <canvas
              className="editor-canvas"
              ref={canvasRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              role="img"
              aria-label="Screenshot editing canvas"
              style={{ width: "100%", height: "auto", display: "block" }}
            />
            {textDraft && (
              <textarea
                autoFocus
                value={textDraft.text}
                onChange={(event) =>
                  setTextDraft((prev) => ({
                    ...prev,
                    text: event.target.value
                  }))
                }
                onBlur={handleTextCommit}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    handleTextCommit();
                  }
                }}
                placeholder="Type replacement text"
                style={{
                  position: "absolute",
                  left: textOverlayPosition.left,
                  top: textOverlayPosition.top,
                  width: textOverlayPosition.width,
                  height: textOverlayPosition.height,
                  background: "rgba(0,0,0,0.4)",
                  color: textOptions.color,
                  fontSize: textOptions.fontSize,
                  fontFamily: textOptions.fontFamily,
                  border: "1px solid rgba(255,255,255,0.5)",
                  padding: "0.5rem",
                  resize: "none"
                }}
              />
            )}
            <div
              className="status-chip"
              style={{
                marginTop: "0.75rem",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem"
              }}
            >
              <span>{statusMessage}</span>
            </div>
            <div className="action-tags" style={{ marginTop: "0.5rem" }}>
              {cropPreview && (
                <span className="action-tag">
                  <ActionIcon name="crop" size={14} />
                  Crop ready
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <p>Drop a screenshot to begin.</p>
            <small>Capture on-device, share to cloud history, and re-edit anytime.</small>
          </div>
        )}
      </div>
    );
  }
);

export default ImageEditor;