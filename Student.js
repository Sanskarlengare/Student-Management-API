
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    prn: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    branch: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    year: {
        type: Number,
        required: true,
        min: 1,
        max: 4,
        validate: Number.isInteger
    }

}, {
    timestamps: true
});

module.exports = mongoose.model(
    "Student", studentSchema
);
