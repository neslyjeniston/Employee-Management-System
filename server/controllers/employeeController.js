const User = require("../models/User");

// Get All Employees
exports.getEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: "employee" }).select("-password");

    res.json({
      success: true,
      employees,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Single Employee
exports.getEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id).select("-password");

    if (!employee)
      return res.status(404).json({
        message: "Employee not found",
      });

    res.json({
      success: true,
      employee,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add Employee
exports.createEmployee = async (req, res) => {
  try {
    const bcrypt = require("bcryptjs");

    const {
      name,
      email,
      password,
      department,
      designation,
      salary,
      phone,
      address,
    } = req.body;

    const existing = await User.findOne({ email });

    if (existing)
      return res.status(400).json({
        message: "Employee already exists",
      });

    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "employee",
      department,
      designation,
      salary,
      phone,
      address,
    });

    res.status(201).json({
      success: true,
      employee,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update Employee
exports.updateEmployee = async (req, res) => {
  try {
    const employee = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).select("-password");

    res.json({
      success: true,
      employee,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete Employee
exports.deleteEmployee = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Employee Deleted Successfully",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};