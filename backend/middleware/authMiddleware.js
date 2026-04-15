const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

const protect = asyncHandler(async(req, res, next) => {
    const bearer = req.headers.authorization;
    if (!bearer || !bearer.startsWith("Bearer ")) {
        res.status(401);
        throw new Error("Unauthorized");
    }
    const token = bearer.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
        res.status(401);
        throw new Error("Unauthorized");
    }
    req.user = user;
    next();
});

module.exports = protect;