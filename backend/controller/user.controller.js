import User from '../model/user.model.js';
import jwt from "jsonwebtoken";

const generateToken = (userId, role) => {
    return jwt.sign({userId, role}, process.env.JWT_SECRET_KEY, {expiresIn: "30d"})
}

export const signUp = async (req, res) => {
    try {
        const {username, email, password, role} = req.body;

        if(!username || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const userExist = await User.findOne({email})

        if(userExist) {
            return res.status(400).json({
                message: "User already exist"
            })
        }

        const newUser = await User.create({
            username,
            email,
            password,
            role
        })

        const token = generateToken(newUser._id, newUser.role);

        res.status(201).json({
            success: true,
            message: "User Created",
            token,
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
            }
        })

    } catch (error) {
        console.error("Signup Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if(!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            })
        }

        const user = await User.findOne({ email }).select("+password");

        if(!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const isPasswordCorrect = await user.matchPassword(password);

        if(!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid Password"
            })
        }

        const token = generateToken(user._id, user.role);

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            },
        });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

export const getMe = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: "Not authorized" });
        }

        res.status(200).json({
            success: true,
            user: req.user
        });
    } catch (error) {
        console.error("Get Me Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
