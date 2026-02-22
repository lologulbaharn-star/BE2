const express = require("express");
const router = express.Router();
const pool = require("../db");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    const tasks = await pool.query(
      "SELECT * FROM tasks WHERE user_id=$1",
      [req.user.id]
    );
    res.json(tasks.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) return res.status(400).json({ error: "Title is required" });

    const newTask = await pool.query(
      "INSERT INTO tasks (title, description, user_id) VALUES ($1, $2, $3) RETURNING *",
      [title, description || "", req.user.id]
    );

    res.status(201).json({
      message: "Task created successfully",
      task: newTask.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


router.put("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    const task = await pool.query(
      "SELECT * FROM tasks WHERE id=$1 AND user_id=$2",
      [id, req.user.id]
    );

    if (task.rows.length === 0)
      return res.status(404).json({ error: "Task not found" });

    const updatedTask = await pool.query(
      "UPDATE tasks SET title=$1, description=$2, status=$3 WHERE id=$4 RETURNING *",
      [
        title || task.rows[0].title,
        description || task.rows[0].description,
        status ?? task.rows[0].status,
        id,
      ]
    );

    res.json({
      message: "Task updated successfully",
      task: updatedTask.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


router.delete("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;

    const task = await pool.query(
      "SELECT * FROM tasks WHERE id=$1 AND user_id=$2",
      [id, req.user.id]
    );

    if (task.rows.length === 0)
      return res.status(404).json({ error: "Task not found" });

    await pool.query("DELETE FROM tasks WHERE id=$1", [id]);

    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;