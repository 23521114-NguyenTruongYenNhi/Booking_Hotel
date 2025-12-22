import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { User } from "../entities/User";
import * as bcrypt from "bcryptjs";
import * as jwt from "jsonwebtoken";

export class AuthController {

    /**
     * LOGIN METHOD
     * Authenticates user and returns a JWT token.
     */
    static login = async (req: Request, res: Response) => {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        try {
            const userRepo = AppDataSource.getRepository(User);

            // We must explicitly select password_hash because it is hidden by default in the Entity
            const user = await userRepo.findOne({
                where: { email },
                select: ["id", "email", "password_hash", "role", "fullName"]
            });

            if (!user) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            const isValid = await bcrypt.compare(password, user.password_hash);
            if (!isValid) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            // Generate JWT Token
            const token = jwt.sign(
                { userId: user.id, role: user.role },
                process.env.JWT_SECRET || "your_secret_key",
                { expiresIn: "24h" }
            );

            return res.json({
                token,
                user: {
                    id: user.id,
                    fullName: user.fullName,
                    role: user.role
                }
            });
        } catch (error) {
            console.error("Login Error:", error);
            return res.status(500).json({ message: "Server error during login" });
        }
    };

    /**
     * REGISTER METHOD
     */
    static register = async (req: Request, res: Response) => {
        const { fullName, email, password, phone } = req.body;

        try {
            const userRepo = AppDataSource.getRepository(User);

            const existingUser = await userRepo.findOneBy({ email });
            if (existingUser) {
                return res.status(400).json({ message: "Email is already registered" });
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            const newUser = userRepo.create({
                fullName,
                email,
                phone,
                password_hash: hashedPassword,
                role: 'staff',
                isActive: true
            });

            await userRepo.save(newUser);
            return res.status(201).json({ message: "User registered successfully" });
        } catch (error) {
            console.error("Registration Error:", error);
            return res.status(500).json({ message: "Registration failed" });
        }
    };

    /**
     * GET PROFILE METHOD
     * Returns the currently logged-in user's data.
     */
    static getProfile = async (req: Request, res: Response) => {
        try {
            // "req.user" is typically populated by your AuthMiddleware (VerifyToken)
            const userId = (req as any).user?.userId; 

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const userRepo = AppDataSource.getRepository(User);
            const user = await userRepo.findOneBy({ id: userId });

            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }

            return res.json({
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                phone: user.phone
            });
        } catch (error) {
            return res.status(500).json({ message: "Error retrieving profile" });
        }
    };
}