
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const Student = require("./Student");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(req.method + " " + req.url);
    next();
});

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Student Management REST API",
        status: "Running"
    });
});

// CREATE - Add a student
app.post("/api/students", async (req, res, next) => {

    try {

        const student = new Student(req.body);

        const savedStudent = await student.save();

        res.status(201).json({
            message: "Student added successfully",
            student: savedStudent
        });

    } catch (error) {
        next(error);
    }
});

// READ - Get all students
app.get("/api/students", async (req, res, next) => {

    try {

        const students = await Student.find();

        res.status(200).json(students);

    } catch (error) {
        next(error);
    }
});

// READ - Get a single student
app.get("/api/students/:id", async (req, res, next) => {

    try {

        const student = await Student.findById(
            req.params.id
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json(student);

    } catch (error) {
        next(error);
    }
});

// UPDATE - Update student
app.put("/api/students/:id", async (req, res, next) => {

    try {

        const student = await Student.findById(
            req.params.id
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const fields = [
            "name", "prn", "branch", "email", "year"
        ];

        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                student[field] = req.body[field];
            }
        });

        const updatedStudent = await student.save();

        res.status(200).json({
            message: "Student updated successfully",
            student: updatedStudent
        });

    } catch (error) {
        next(error);
    }
});

// DELETE - Delete student
app.delete("/api/students/:id", async (req, res, next) => {

    try {

        const student = await Student.findByIdAndDelete(
            req.params.id
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully"
        });

    } catch (error) {
        next(error);
    }
});

// Invalid route handling
app.use((req, res) => {

    res.status(404).json({
        message: "API endpoint not found"
    });

});

// Error handling middleware
app.use((error, req, res, next) => {

    if (error.name === "ValidationError") {

        return res.status(400).json({
            message: "Validation failed",
            error: error.message
        });
    }

    if (error.name === "CastError") {

        return res.status(400).json({
            message: "Invalid student ID"
        });
    }

    if (error.code === 11000) {

        return res.status(409).json({
            message: "PRN already exists"
        });
    }

    if (error.type === "entity.parse.failed") {

        return res.status(400).json({
            message: "Invalid JSON input"
        });
    }

    console.error(error);

    res.status(500).json({
        message: "Internal server error"
    });

});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)

    .then(async () => {

        await Student.init();

        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(
                "Server running on port " + PORT
            );
        });

    })

    .catch(error => {

        console.error(
            "Database connection failed:",
            error.message
        );

        process.exit(1);

    });
