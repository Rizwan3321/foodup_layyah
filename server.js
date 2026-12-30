
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./Routes/authRoutes");
const foodRoutes = require("./Routes/foodRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Website files and uploaded images
app.use(express.static("public"));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/foods", foodRoutes);

app.get("/", (req, res) => {
    res.send("FOODUP LAYYAH Server Running!");
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup error:", error.message);
    }
};

startServer();
