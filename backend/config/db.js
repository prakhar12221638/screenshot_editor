const mongoose = require("mongoose");

const connectDB = async(uri) => {
    if (mongoose.connection.readyState >= 1) return;
    await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    });
    return mongoose.connection;
};

module.exports = connectDB;