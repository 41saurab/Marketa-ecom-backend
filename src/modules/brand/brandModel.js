import mongoose from "mongoose";

const brandSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            min: 3,
            max: 100,
            unique: true, // BUG FIX: was "unqiue"
        },
        slug: {
            type: String,
            unique: true, // BUG FIX: was "unqiue"
            required: true,
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "inactive",
        },
        description: {
            type: String,
            min: 3,
            max: 250,
        },
        image: {
            type: String,
            required: true,
        },
        createdBy: {
            type: mongoose.Types.ObjectId,
            ref: "User",
            default: null,
        },
        updatedBy: {
            type: mongoose.Types.ObjectId,
            ref: "User",
            default: null,
        },
    },
    {
        timestamps: true,
        autoCreate: true,
        autoIndex: true,
    }
);

export const brandModel = mongoose.model("Brand", brandSchema);
