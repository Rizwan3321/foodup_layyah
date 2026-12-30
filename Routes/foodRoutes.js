
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Food = require("../models/Food");

// Save images in public/images
const imageFolder = path.join(__dirname, "../public/images");

if (!fs.existsSync(imageFolder)) {
    fs.mkdirSync(imageFolder, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, imageFolder);
    },
    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Please upload an image file."));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

// Convert sizes received from FormData into an array
function parseSizes(value) {
    if (!value) return [];

    const sizes = typeof value === "string"
        ? JSON.parse(value)
        : value;

    if (!Array.isArray(sizes)) {
        throw new Error("Sizes must be an array.");
    }

    return sizes.map(size => {
        if (!size.name || size.price === undefined || size.price === "") {
            throw new Error("Every size must have a name and price.");
        }

        const price = Number(size.price);

        if (!Number.isFinite(price) || price < 0) {
            throw new Error("Size price must be a valid positive number.");
        }

        return {
            name: String(size.name).trim(),
            price
        };
    });
}

// Get all food items
router.get("/", async (req, res) => {
    try {
        const foods = await Food.find().sort({ createdAt: -1 });
        res.json(foods);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add food
router.post("/", upload.single("image"), async (req, res) => {
    try {
        const { name, category, price, description, flavors } = req.body;

        const sizes = parseSizes(req.body.sizes);

        const finalPrice = price !== undefined && price !== ""
            ? Number(price)
            : (sizes.length ? sizes[0].price : NaN);

        if (!name || !category || !Number.isFinite(finalPrice) || finalPrice < 0) {
            return res.status(400).json({
                message: "Name, category and a valid price are required."
            });
        }

        const food = new Food({
            name,
            category,
            price: finalPrice,
            sizes,
            description: description || "",
            flavors: flavors || "Classic",
            image: req.file ? "/images/" + req.file.filename : ""
        });

        const savedFood = await food.save();
        res.status(201).json(savedFood);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update food
router.put("/:id", upload.single("image"), async (req, res) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food) {
            return res.status(404).json({ message: "Food not found." });
        }

        const { name, category, price, description, flavors } = req.body;

        if (name !== undefined) food.name = name;
        if (category !== undefined) food.category = category;
        if (description !== undefined) food.description = description;
        if (flavors !== undefined) food.flavors = flavors;

        if (req.body.sizes !== undefined) {
            food.sizes = parseSizes(req.body.sizes);
        }

        if (price !== undefined && price !== "") {
            const newPrice = Number(price);

            if (!Number.isFinite(newPrice) || newPrice < 0) {
                return res.status(400).json({
                    message: "Please enter a valid price."
                });
            }

            food.price = newPrice;
        } else if (food.sizes.length > 0) {
            food.price = food.sizes[0].price;
        }

        if (req.file) {
            food.image = "/images/" + req.file.filename;
        }

        const updatedFood = await food.save();
        res.json(updatedFood);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete food
router.delete("/:id", async (req, res) => {
    try {
        const deletedFood = await Food.findByIdAndDelete(req.params.id);

        if (!deletedFood) {
            return res.status(404).json({ message: "Food not found." });
        }

        res.json({ message: "Food deleted successfully." });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
