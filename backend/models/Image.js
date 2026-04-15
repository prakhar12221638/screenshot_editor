const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    title: String,
    secureUrl: {
        type: String,
        required: true
    },
    publicId: {
        type: String,
        required: true
    },
    meta: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    cloudinary: {
        bytes: Number,
        width: Number,
        height: Number
    }
}, { timestamps: true });

module.exports = mongoose.model("Image", imageSchema);