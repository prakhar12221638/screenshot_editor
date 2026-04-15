const asyncHandler = require("express-async-handler");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");
const Image = require("../models/Image");
const EditHistory = require("../models/EditHistory");

const parseMetaPayload = (payload) => {
    if (!payload) return {};
    try {
        return JSON.parse(payload);
    } catch (error) {
        return {};
    }
};

exports.uploadImage = asyncHandler(async(req, res) => {
    if (!req.file) {
        res.status(400);
        throw new Error("Image file is required");
    }
    const meta = parseMetaPayload(req.body.meta);

    const streamUpload = () => {
        return new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream({
                    folder: "cloud-screenshot-editor",
                    resource_type: "image"
                },
                (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }
            );
            streamifier.createReadStream(req.file.buffer).pipe(stream);
        });
    };

    const result = await streamUpload();
    const image = await Image.create({
        owner: req.user._id,
        title: meta.title || `Screenshot_${Date.now()}`,
        secureUrl: result.secure_url,
        publicId: result.public_id,
        meta,
        cloudinary: {
            bytes: result.bytes,
            width: result.width,
            height: result.height
        }
    });

    await EditHistory.create({
        image: image._id,
        owner: req.user._id,
        actions: meta.actions || [],
        meta
    });

    res.status(201).json({
        secureUrl: image.secureUrl,
        image
    });
});

exports.fetchHistory = asyncHandler(async(req, res) => {
    const histories = await EditHistory.find({ owner: req.user._id })
        .sort({ createdAt: -1 })
        .populate({
            path: "image",
            select: "secureUrl title updatedAt meta cloudinary"
        })
        .lean();
    res.json({ histories });
});

exports.getSingle = asyncHandler(async(req, res) => {
    const image = await Image.findOne({ _id: req.params.id, owner: req.user._id });
    if (!image) {
        res.status(404);
        throw new Error("Image not found");
    }
    res.json({ image });
});