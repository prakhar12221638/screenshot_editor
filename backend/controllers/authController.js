const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const signToken = require("../utils/token");

exports.register = asyncHandler(async(req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        res.status(400);
        throw new Error("All fields are required");
    }

    const exists = await User.findOne({ email });
    if (exists) {
        res.status(400);
        throw new Error("User already exists");
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    res.status(201).json({
        token,
        user: { id: user._id, name: user.name, email: user.email }
    });
});

exports.login = asyncHandler(async(req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
        res.status(401);
        throw new Error("Invalid credentials");
    }

    const token = signToken(user._id);
    res.json({
        token,
        user: { id: user._id, name: user.name, email: user.email }
    });
});

exports.me = asyncHandler(async(req, res) => {
    if (!req.user) {
        res.status(401);
        throw new Error("Unauthorized");
    }
    res.json({ user: req.user });
});