import express from "express";
import {
  createTodo,
  updateTodo,
  deleteTodo,
  getTodos
} from "../Controlers/Controller.js";

const router = express.Router();

router.get("/all", getTodos);
router.post("/create", createTodo);
router.put("/update/:id", updateTodo);
router.delete("/delete/:id", deleteTodo);

export default router;
