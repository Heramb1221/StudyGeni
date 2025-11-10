import cloudinary from "../config/cloud.js";
import File from "../model/file.model.js";
import mongoose from "mongoose";
import streamifier from "streamifier"; // npm install streamifier
import path from "path";

export const addFile = async (req, res) => {
  try {
    const { title, description, subject } = req.body;

    if (!title || !subject) {
      return res.status(400).json({ message: "Title and subject are required" });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized: user info missing" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "File is required" });
    }

    const originalName = req.file.originalname;
    const ext = path.extname(originalName).toLowerCase();
    const baseName = path.basename(originalName, ext);

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "studygeni_files",
          resource_type: "raw",
          public_id: `${baseName}${ext}`,
          use_filename: true,
          unique_filename: false,
          overwrite: true,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
    });

    let fileUrl = uploadResult.secure_url;
    if (!fileUrl.includes("/raw/upload/")) {
      fileUrl = fileUrl.replace("/upload/", "/raw/upload/");
    }

    const newFile = await File.create({
      title,
      description,
      subject,
      fileUrl,
      createdBy: new mongoose.Types.ObjectId(req.user._id),
    });

    return res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      file: newFile,
    });
  } catch (error) {
    console.error("Add File Error:", error);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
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