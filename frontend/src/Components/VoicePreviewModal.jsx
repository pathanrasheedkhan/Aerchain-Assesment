/* eslint-disable react-hooks/immutability */
import React from "react";

export default function VoicePreviewModal({ open, data, onClose, onSave }) {
  if (!open) return null;

  const handleChange = (e) => {
    data[e.target.name] = e.target.value;
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Review Voice Task</h2>

        <label>Title</label>
        <input name="title" defaultValue={data.title} onChange={handleChange} />

        <label>Description</label>
        <textarea
          name="description"
          defaultValue={data.description}
          onChange={handleChange}
        />

        <label>Priority</label>
        <select
          name="priority"
          defaultValue={data.priority}
          onChange={handleChange}
        >
          <option>high</option>
          <option>medium</option>
          <option>low</option>
        </select>

        <label>Status</label>
        <select
          name="status"
          defaultValue={data.status}
          onChange={handleChange}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <label>Due Date</label>
        <input
          type="date"
          name="dueDate"
          defaultValue={
            data.dueDate ? new Date(data.dueDate).toISOString().split("T")[0] : ""
          }
          onChange={handleChange}
        />

        <button onClick={() => onSave(data)}>Save</button>
        <button onClick={onClose}>Cancel</button>

        <p><b>Raw Transcript:</b> {data.description}</p>
      </div>
    </div>
  );
}
