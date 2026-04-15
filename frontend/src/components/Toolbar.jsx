import React from "react";
import clsx from "clsx";
import { ActionIcon } from "./IconLibrary";

const drawTools = [
  { id: "pen", label: "Pen", icon: "pen" },
  { id: "eraser", label: "Eraser", icon: "eraser" },
  { id: "rectangle", label: "Rectangle", icon: "rectangle" },
  { id: "circle", label: "Circle", icon: "circle" },
  { id: "line", label: "Line", icon: "line" },
  { id: "arrow", label: "Arrow", icon: "arrow" },
  { id: "text", label: "Text", icon: "text" },
  { id: "textReplace", label: "Replace", icon: "text" },
  { id: "crop", label: "Crop", icon: "crop" }
];

const actionButtons = [
  { id: "undo", label: "Undo", icon: "undo" },
  { id: "redo", label: "Redo", icon: "redo" },
  { id: "applyCrop", label: "Apply crop", icon: "crop" },
  { id: "rotateLeft", label: "Rotate L", icon: "rotate-left" },
  { id: "rotateRight", label: "Rotate R", icon: "rotate-right" },
  { id: "flipHorizontal", label: "Flip H", icon: "flip-horizontal" },
  { id: "flipVertical", label: "Flip V", icon: "flip-vertical" },
  { id: "download", label: "Download", icon: "download" },
  { id: "saveToCloud", label: "Save to Cloud", icon: "upload" }
];

const fontChoices = ["Inter", "Roboto", "Arial", "Georgia", "Verdana"];

const Toolbar = ({
  currentTool = "pen",
  onSelectTool,
  color = "#FFD166",
  onColorChange,
  brushSize = 4,
  onBrushSizeChange,
  textOptions = {},
  onTextOptionChange,
  onAction
}) => (
  <div className="toolbar toolbar-advanced">
    <div className="toolbar-row">
      {drawTools.map((tool) => {
        const isActive = currentTool === tool.id;
        return (
          <button
            key={tool.id}
            type="button"
            onClick={() => onSelectTool(tool.id)}
            className={clsx("toolbar-button", { active: isActive })}
            aria-pressed={isActive}
          >
            <ActionIcon name={tool.icon} className="toolbar-button-icon" size={18} />
            <span>{tool.label}</span>
          </button>
        );
      })}
    </div>
    <div className="toolbar-settings">
      <label>
        Color
        <input type="color" value={color} onChange={(event) => onColorChange(event.target.value)} />
      </label>
      <label>
        Stroke
        <input
          type="range"
          min={1}
          max={40}
          value={brushSize}
          onChange={(event) => onBrushSizeChange(Number(event.target.value))}
        />
        <span>{brushSize}px</span>
      </label>
    </div>
    <div className="toolbar-text-controls">
      <label>
        Font
        <select
          value={textOptions.fontFamily}
          onChange={(event) => onTextOptionChange("fontFamily", event.target.value)}
        >
          {fontChoices.map((family) => (
            <option key={family} value={family}>
              {family}
            </option>
          ))}
        </select>
      </label>
      <label>
        Size
        <input
          type="number"
          min={12}
          max={64}
          value={textOptions.fontSize}
          onChange={(event) => onTextOptionChange("fontSize", Number(event.target.value))}
        />
      </label>
      <span className="toolbar-toggle-group">
        <button
          type="button"
          className={clsx("toolbar-mini", { active: textOptions.bold })}
          onClick={() => onTextOptionChange("bold", !textOptions.bold)}
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className={clsx("toolbar-mini", { active: textOptions.italic })}
          onClick={() => onTextOptionChange("italic", !textOptions.italic)}
        >
          <em>I</em>
        </button>
      </span>
      <div className="toolbar-toggle-group">
        {[
          { id: "left", label: "L" },
          { id: "center", label: "C" },
          { id: "right", label: "R" }
        ].map((align) => (
          <button
            key={align.id}
            type="button"
            className={clsx("toolbar-mini", { active: textOptions.align === align.id })}
            onClick={() => onTextOptionChange("align", align.id)}
          >
            {align.label}
          </button>
        ))}
      </div>
    </div>
    <div className="toolbar-actions">
      {actionButtons.map((action) => (
        <button
          key={action.id}
          type="button"
          onClick={() => onAction(action.id)}
          className="toolbar-button"
        >
          <ActionIcon name={action.icon} className="toolbar-button-icon" size={18} />
          <span>{action.label}</span>
        </button>
      ))}
    </div>
  </div>
);

export default Toolbar;