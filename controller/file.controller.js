import cloudinary from "../config/cloud.js";
import File from "../model/file.model.js";
import mongoose from "mongoose";

export const addFile = async (req, res) => {
    try {
        const { title, description, subject } = req.body;

        if (!title || !subject) {
            return res.status(400).json({
                message: "Title and subject are required"
            });
        }

        if (!req.user || !req.user._id) {
            return res.status(401).json({ message: "Unauthorized: user info missing" });
        }

        let fileUrl = undefined;

        if (req.file) {
            try {
                const base64File = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
                const uploadResult = await cloudinary.uploader.upload(base64File, {
                    folder: "studygeni_files"
                });
                fileUrl = uploadResult.secure_url;
            } catch (error) {
                console.error("File Upload Error:", error);
                return res.status(500).json({ message: "File upload error" });
            }
        } else {
            return res.status(400).json({ message: "File is required" });
        }

        const newFile = await File.create({
            title,
            description,
            subject,
            fileUrl,
            createdBy: new mongoose.Types.ObjectId(req.user._id)
        });

        res.status(201).json({
            success: true,
            message: "File uploaded successfully",
            file: newFile
        });

    } catch (error) {
        console.error("Add File Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const getAllFiles = async(req, res) => {
    try {
        const files = await File.find();
        return res.status(200).json({
            success: true,
            count: files.length,
            files
        })
    } catch (error) {
        return res.status(500).json({
            message: "Internal Server error"
        })
    }
}

export const getFileById = async(req, res) => {
    try {
        const { id } = req.params;
        const file = await File.findById(id);

        if(!file) {
            return res.status(404).json({
                message: "File not found"
            })
        }

        return res.status(200).json({
            success: true,
            file
        })
    } catch (error) {
        return res.status(500).json({
            message: "Internal Server error"
        })
    }
}