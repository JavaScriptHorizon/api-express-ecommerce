import 'dotenv/config'
import { Router } from "express";
import { prisma } from "../lib/prisma";
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"

const saltRounds = 10;
const auth = Router();


auth.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Required values!"
            });
        }

        const check_user = await prisma.user.findUnique({
            where: { email }
        });

        if (check_user) {
            return res.status(400).json({
                success: false,
                message: "This user already exists"
            });
        }

        const passwordhashed = await bcrypt.hash(password, saltRounds);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: passwordhashed
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true
            }
        });

        const token = jwt.sign(
            { name: user?.name ?? "User", email, id: user.id, role: user.role },
            process.env.JWT_KEY!
        );

        res.status(200).json({
            success: true,
            user,
            token
        });

    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

auth.post("/login", async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: "Required values!"
            });
        }
        const check_user = await prisma.user.findUnique({
            where: {
                email
            },
            select: {
                password: true
            }
        });

        if (!check_user) {
            return res.status(400).json({
                success: false,
                message: "This user already doesn't exist"
            });
        }

        const check_password = await bcrypt.compare(password, check_user.password);
        if (!check_password) {
            return res.status(400).json({
                message: "Your password is not correct"
            });
        }

        const user = await prisma.user.findUnique({
            where: {
                email
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true
            }
        })

        const token = jwt.sign(
            { name: user?.name ?? "User", email, id: user?.id, role: user?.role },
            process.env.JWT_KEY!
        );

        res.status(200).json({
            success: true,
            user,
            token,
        });

    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
})



export default auth;