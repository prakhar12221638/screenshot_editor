import React from "react";
import { ActionIcon, HistoryIcon } from "./IconLibrary";

const formatTag = (tag) =>
  tag
    ?.replace(/([A-Z])/g, " $1")
    .trim()
    .replace(/^./, (char) => char.toUpperCase());

const HistoryList = ({ items, onSelect }) => (
  <div className="history-list">
    <div className="history-header">
      <HistoryIcon className="history-header-icon" size={22} />
      <h3>Cloud History</h3>
    </div>
    <div className="history-items">
      {items.length === 0 && <p>No edits saved yet.</p>}
      {items.map((item) => {
        const imageData = item.image || item;
        const tags = (item.actions && item.actions.length) ? item.actions : imageData.meta?.actions;
        const metaTags = tags && tags.length ? tags : ["Raw"];
        const title = imageData.title || "Untitled capture";
        const timestamp = item.updatedAt || item.createdAt || imageData.updatedAt;
        return (
          <article key={item._id} onClick={() => onSelect?.(item)}>
            <img src={imageData.secureUrl} alt={title} />
            <div>
              <h4>{title}</h4>
              <p>{timestamp ? `Edited ${new Date(timestamp).toLocaleString()}` : "Ready"}</p>
              <div className="history-tags">
                {metaTags.map((tag) => (
                  <span key={`${item._id}-${tag}`} className="history-tag">
                    <ActionIcon name={tag} className="history-tag-icon" size={14} />
                    <span>{formatTag(tag)}</span>
                  </span>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  </div>
);

export default HistoryList;
