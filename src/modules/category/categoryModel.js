import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            min: 3,
            max: 100,
            unique: true, // BUG FIX: was "unqiue", a typo Mongoose silently ignores, so titles were never actually enforced unique
        },
        slug: {
            type: String,
            unique: true, // BUG FIX: same typo here
            required: true,
        },
        parentId: {
            type: mongoose.Types.ObjectId,
            ref: "Category",
            default: null,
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

export const categoryModel = mongoose.model("Category", categorySchema);
