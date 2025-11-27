import express from 'express';
import cors from 'cors';
import connectDB from '../config/db.js';
import authRouters from '../routes/auth.routes.js';
import fileRoutes from '../routes/file.routes.js';
import aiRoutes from '../routes/ai.routes.js';

const app = express();

connectDB();

// Enable CORS for frontend
app.use(cors({
    origin: 'http://localhost:3001', // Your frontend URL
    credentials: true
}));

app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
    res.send('StudyGeni is running');
})

app.use("/api/auth", authRouters)
app.use("/api/file", fileRoutes)
app.use("/api/ai", aiRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`)
})