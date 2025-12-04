import Todo from "../Models/Schema.js";

// GET all tasks
export const getTodos = async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch todos" });
  }
};

// CREATE task – default status is "todo"
export const createTodo = async (req, res) => {
  try {
    const { title, description, dueDate, priority, status } = req.body;

    const newTodo = new Todo({
      title,
      description,
      dueDate,
      priority,
      status: status || "todo",
    });

    await newTodo.save();
    res.status(201).json(newTodo);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to create todo" });
  }
};


// UPDATE task status
export const updateTodo = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await Todo.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update todo" });
  }
};

// DELETE task
export const deleteTodo = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Todo.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json({ message: "Todo deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete todo" });
  }
};