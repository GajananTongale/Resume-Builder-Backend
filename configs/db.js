import mongoose from "mongoose";

let isConnected = false;

const connectDB = async () => {
    try {
        if (isConnected) {
            return;
        }

        const mongodbURI = process.env.MONGODB_URI;

        if (!mongodbURI) {
            throw new Error("MongoDB URI not found in environment variables");
        }

        const connection = await mongoose.connect(mongodbURI, {
            dbName: "resume-builder",
        });

        isConnected = true;

        console.log("✅ MongoDB connected:", connection.connection.host);

    } catch (error) {
        console.error("❌ MongoDB connection error:", error.message);
        process.exit(1); // important for Render
    }
};

export default connectDB;
