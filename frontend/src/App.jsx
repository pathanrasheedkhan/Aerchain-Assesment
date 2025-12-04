import React, { useEffect, useState } from "react";
import axios from "axios";
import VoiceButton from "./Components/VoiceButton.jsx";

const API = "http://localhost:5000/todo";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [pendingTask, setPendingTask] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [errorMessage, setErrorMessage] = useState(null);

  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchTodos = async () => {
    try {
      const res = await axios.get(`${API}/all`);
      setTodos(res.data);
    } catch (err) {
      console.error("Failed to fetch todos:", err);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API}/update/${id}`, { status });
      fetchTodos();
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API}/delete/${id}`);
      fetchTodos();
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  };

  const todo = todos.filter((t) => t.status === "todo");
  const inProgress = todos.filter((t) => t.status === "in-progress");
  const done = todos.filter((t) => t.status === "done");

  const filterByPriority = (list) => {
    if (priorityFilter === "all") return list;
    return list.filter((item) => item.priority === priorityFilter);
  };

  const filteredTodo = filterByPriority(todo);
  const filteredInProgress = filterByPriority(inProgress);
  const filteredDone = filterByPriority(done);

  const priorityColor = {
    low: "bg-green-200 text-green-700",
    medium: "bg-yellow-200 text-yellow-700",
    high: "bg-red-200 text-red-700",
    critical: "bg-red-600 text-white",
  };

  const Column = ({ title, items, actions }) => (
    <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200 flex flex-col h-[500px] lg:h-[600px]">
      <div className="flex-shrink-0">
        <h2 className="text-xl md:text-2xl font-bold mb-6 text-center text-gray-800">{title}</h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <p className="text-center text-gray-400 mt-8">No tasks</p>
        ) : (
          items.map((item) => (
            <div
              key={item._id}
              className="bg-white p-4 rounded-xl shadow-md mb-4 border border-gray-100 hover:shadow-lg transition-shadow"
            >
              <h3 className="font-bold text-lg text-gray-800">{item.title}</h3>
              <p className="text-sm text-gray-600 mt-2">{item.description}</p>

              <div className="flex flex-wrap justify-between items-center gap-2 mt-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    priorityColor[item.priority] || "bg-gray-200 text-gray-700"
                  }`}
                >
                  {item.priority?.toUpperCase() || "LOW"}
                </span>

                <span className="text-xs text-gray-500">
                  {item.dueDate ? new Date(item.dueDate).toLocaleDateString() : "No due date"}
                </span>
              </div>

              <div className="flex gap-2 mt-4 flex-wrap">{actions(item)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const handleParsedTask = async (speechText) => {
    try {
      const response = await axios.post('http://localhost:5000/api/ai/parse-task', {
        transcript: speechText
      });

      if (!response.data.success) {
        throw new Error(response.data.error || 'AI parsing failed');
      }

      const parsed = response.data.data;

      const safeTask = {
        title: parsed.title,
        description: speechText,
        priority: parsed.priority?.toLowerCase() || 'low',
        dueDate: parsed.dueDate ? new Date(parsed.dueDate).toISOString() : null,
        status: 'todo'
      };

      setPendingTask(safeTask);
      setShowModal(true);
      setErrorMessage(null);

    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Failed to parse task with AI';
      setErrorMessage(message);

      setTimeout(() => setErrorMessage(null), 5000);
    }
  };

  const savePendingTask = async () => {
    try {
      const normalized = {
        ...pendingTask,
        dueDate: pendingTask.dueDate ? new Date(pendingTask.dueDate).toISOString() : null,
      };

      await axios.post(`${API}/create`, normalized);

      setShowModal(false);
      setPendingTask(null);
      fetchTodos();
    } catch (err) {
      console.error("Failed to add task:", err);
    }
  };

  const ErrorModal = () => {
    if (!errorMessage) return null;

    return (
      <div className="fixed top-4 right-4 z-50 animate-fade-in">
        <div className="bg-red-500 text-white px-6 py-4 rounded-xl shadow-2xl max-w-md">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <h3 className="font-bold text-lg mb-1">AI Parsing Failed</h3>
              <p className="text-sm">{errorMessage}</p>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="ml-auto text-white hover:text-gray-200 font-bold text-xl"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    );
  };

  const Modal = () => {
    if (!showModal || !pendingTask) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white p-8 rounded-2xl w-full max-w-md shadow-2xl">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Confirm Task</h2>

          <div className="space-y-3 mb-6">
            <p><b>Title:</b> {pendingTask.title}</p>
            <p><b>Description:</b> {pendingTask.description}</p>
            <p>
              <b>Priority:</b>{" "}
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  priorityColor[pendingTask.priority] || "bg-gray-200 text-gray-700"
                }`}
              >
                {pendingTask.priority?.toUpperCase()}
              </span>
            </p>
            <p>
              <b>Due Date:</b> {pendingTask.dueDate ? new Date(pendingTask.dueDate).toLocaleDateString() : "No due date"}
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowModal(false)}
              className="px-5 py-2 bg-gray-300 hover:bg-gray-400 rounded-lg"
            >
              Cancel
            </button>

            <button
              onClick={savePendingTask}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              Save Task
            </button>
          </div>
        </div>
      </div>
    );
  };

  const DeleteConfirmationModal = () => {
    if (!confirmDelete) return null;

    const taskToDelete = todos.find(t => t._id === confirmDelete);

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white p-8 rounded-2xl w-full max-w-md shadow-2xl">
          <h2 className="text-2xl font-bold mb-6">Confirm Delete</h2>

          <p className="mb-6">
            Are you sure you want to delete <b>"{taskToDelete?.title}"</b>?  
            <br /><span className="text-sm text-gray-500">This action cannot be undone.</span>
          </p>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => setConfirmDelete(null)}
              className="px-5 py-2 bg-gray-300 hover:bg-gray-400 rounded-lg"
            >
              Cancel
            </button>

            <button
              onClick={() => {
                deleteTask(confirmDelete);
                setConfirmDelete(null);
              }}
              className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
            >
              Delete Task
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <Modal />
      <ErrorModal />
      <DeleteConfirmationModal />

      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-bold text-center mb-8">📋 Kanban Todo Board</h1>

        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
          <VoiceButton onVoice={handleParsedTask} />

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="border-2 border-gray-300 px-4 py-2 rounded-lg cursor-pointer bg-white hover:border-blue-400 transition-colors w-full sm:w-auto"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div className="space-y-6 lg:space-y-0">

          {/* MOBILE */}
          <div className="lg:hidden space-y-6">
            <Column
              title="📝 Todo"
              items={filteredTodo}
              actions={(item) => (
                <>
                  <button
                    onClick={() => updateStatus(item._id, "in-progress")}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    → In Progress
                  </button>
                </>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <Column
                title="⚙️ In Progress"
                items={filteredInProgress}
                actions={(item) => (
                  <>
                    <button
                      onClick={() => updateStatus(item._id, "done")}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm"
                    >
                      ✓ Done
                    </button>

                    <button
                      onClick={() => setConfirmDelete(item._id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-sm"
                    >
                      🗑️
                    </button>
                  </>
                )}
              />

              <Column
                title="✅ Done"
                items={filteredDone}
                actions={(item) => (
                  <>
                    <button
                      onClick={() => updateStatus(item._id, "todo")}
                      className="bg-gray-700 hover:bg-gray-800 text-white px-3 py-2 rounded-lg text-sm"
                    >
                      ↺ Reset
                    </button>
                  </>
                )}
              />
            </div>
          </div>

          {/* DESKTOP */}
          <div className="hidden lg:grid lg:grid-cols-3 lg:gap-6">
            <Column
              title="📝 Todo"
              items={filteredTodo}
              actions={(item) => (
                <>
                  <button
                    onClick={() => updateStatus(item._id, "in-progress")}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    → In Progress
                  </button>
                </>
              )}
            />

            <Column
              title="⚙️ In Progress"
              items={filteredInProgress}
              actions={(item) => (
                <>
                  <button
                    onClick={() => updateStatus(item._id, "done")}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    ✓ Mark Done
                  </button>

                  {/* FIXED DELETE BUTTON HERE */}
                  <button
                    onClick={() => setConfirmDelete(item._id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    🗑️ Delete
                  </button>
                </>
              )}
            />

            <Column
              title="✅ Done"
              items={filteredDone}
              actions={(item) => (
                <>
                  <button
                    onClick={() => updateStatus(item._id, "todo")}
                    className="bg-gray-700 hover:bg-gray-800 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    ↺ Reset to Todo
                  </button>
                </>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
