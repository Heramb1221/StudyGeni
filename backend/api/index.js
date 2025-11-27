import express from 'express';
import cors from 'cors';
import connectDB from '../config/db.js';
import authRouters from '../routes/auth.routes.js';
import fileRoutes from '../routes/file.routes.js';
import aiRoutes from '../routes/ai.routes.js';

const app = express();

connectDB();

// CORS Configuration for Production
const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'https://your-frontend-app.vercel.app', // Will update this after frontend deployment
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) === -1) {
            return callback(new Error('CORS not allowed'), false);
        }
        return callback(null, true);
    },
    credentials: true
}));

app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
    res.send('StudyGeni API is running');
})

app.use("/api/auth", authRouters);
app.use("/api/file", fileRoutes);
app.use("/api/ai", aiRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`);
})