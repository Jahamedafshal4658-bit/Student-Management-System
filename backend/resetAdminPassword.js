
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const resetPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = "admin@example.com";
        const newPassword = "Admin@12345";

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        const admin = await User.findOneAndUpdate(
            { email },
            { $set: { password: hashedPassword } },
            { new: true }
        );

        if (!admin) {
            console.log("Admin account not found!");
        } else {
            console.log("Admin password reset successfully!");
        }

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

resetPassword();
