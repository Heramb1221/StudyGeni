import express from 'express';
import cors from 'cors';
import connectDB from '../config/db.js';
import authRouters from '../routes/auth.routes.js';
import fileRoutes from '../routes/file.routes.js';
import aiRoutes from '../routes/ai.routes.js';

const app = express();

connectDB();

app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        
        const allowedOrigins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'https://study-geni-gamma.vercel.app',
            '/https:\/\/study-geni-gamma-.*\.vercel\.app$/'
        ];
        
        const isAllowed = allowedOrigins.some(allowed => {
            if (typeof allowed === 'string') return origin === allowed;
            if (allowed instanceof RegExp) return allowed.test(origin);
            return false;
        });
        
        if (isAllowed) {
            callback(null, true);
        } else {
            console.log('Blocked origin:', origin);
            callback(new Error('CORS not allowed'), false);
        }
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