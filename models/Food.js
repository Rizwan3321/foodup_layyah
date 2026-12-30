
const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    // Existing price field for compatibility
    price: {
        type: Number,
        required: true
    },

    // New size-wise prices
    sizes: [{
        name: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        }
    }],

    description: {
        type: String,
        default: ""
    },

    flavors: {
        type: String,
        default: "Classic"
    },

    image: {
        type: String,
        default: ""
    },

    isAvailable: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

module.exports = mongoose.model("Food", foodSchema);
