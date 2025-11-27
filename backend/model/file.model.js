import mongoose from "mongoose";

const fileSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    subject: {
        type: String
    },
    fileUrl: {
        type: String,
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    aiSummary: {
        type: String
    },
    aiQuiz: [
        {
            question: { type: String },
            options: [{ type: String }],
            answer: { type: String }
        }
    ]
});

const File = mongoose.model("File", fileSchema);
export default File;