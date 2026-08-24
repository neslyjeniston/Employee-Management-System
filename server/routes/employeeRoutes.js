const express = require("express");

const router = express.Router();

const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} = require("../controllers/employeeController");

// Everyone logged in
router.get("/", auth, getEmployees);
router.get("/:id", auth, getEmployee);

// Admin Only
router.post("/", auth, admin, createEmployee);
router.put("/:id", auth, admin, updateEmployee);
router.delete("/:id", auth, admin, deleteEmployee);

module.exports = router;