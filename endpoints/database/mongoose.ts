import mongoose from "mongoose";

export async function connectMongo(uri: string): Promise<void> {
await mongoose.connect(uri);
mongoose.connection.on("error", err => {
    console.error("MongoDB connection error:", err);
});
console.log("Connected to MongoDB");
}