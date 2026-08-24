const Task = require("../models/Task");
const User = require("../models/User");

exports.getTasks = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { assignedTo: req.user.id };

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email role department designation")
      .populate("assignedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      tasks,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "name email role department designation")
      .populate("assignedBy", "name email role");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (req.user.role !== "admin" && String(task.assignedTo?._id) !== String(req.user.id)) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, taskDate, assignedTo } = req.body;

    const employee = await User.findOne({ _id: assignedTo, role: "employee" });

    if (!employee) {
      return res.status(400).json({ message: "Assigned employee not found" });
    }

    if (!taskDate) {
      return res.status(400).json({ message: "Task date is required" });
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
      taskDate,
      assignedTo,
      assignedBy: req.user.id,
    });

    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email role department designation")
      .populate("assignedBy", "name email role");

    res.status(201).json({ success: true, task: populatedTask });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (req.user.role !== "admin" && String(task.assignedTo) !== String(req.user.id)) {
      return res.status(403).json({ message: "Access denied" });
    }

    let nextData = {};

    if (req.user.role === "admin") {
      nextData = {
        title: req.body.title ?? task.title,
        description: req.body.description ?? task.description,
        status: req.body.status ?? task.status,
        priority: req.body.priority ?? task.priority,
        dueDate: req.body.dueDate ?? task.dueDate,
        taskDate: req.body.taskDate ?? task.taskDate,
      };

      if (req.body.assignedTo) {
        const employee = await User.findOne({ _id: req.body.assignedTo, role: "employee" });
        if (!employee) {
          return res.status(400).json({ message: "Assigned employee not found" });
        }
        nextData.assignedTo = req.body.assignedTo;
      }
    } else {
      const allowedStatuses = ["pending", "in-progress"];

      if (!req.body.status || !allowedStatuses.includes(req.body.status)) {
        return res.status(400).json({
          message: "Employees can only update status to pending or in-progress",
        });
      }

      nextData = {
        status: req.body.status,
      };
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, nextData, { new: true })
      .populate("assignedTo", "name email role department designation")
      .populate("assignedBy", "name email role");

    res.json({ success: true, task: updatedTask });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (req.user.role !== "admin" && String(task.assignedTo) !== String(req.user.id)) {
      return res.status(403).json({ message: "Access denied" });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
