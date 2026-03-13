import 'dotenv/config'
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authorized, isAdmin } from '../middleware/auth';


const users = Router();


users.get("/", async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        const users = await prisma.user.findMany({
            take: limitNumber,
            skip: (pageNumber - 1) * limitNumber
        });

        const total = await prisma.user.count()

        return res.status(200).json({
            success: true,
            users,
            metadata: {
                page,
                limit,
                totalUsers: total,
            }
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


users.get("/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.findUnique({
            where: {
                id
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "This ID doesn't exist"
            })
        }

        return res.status(200).json({
            success: true,
            user
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

users.put("/:id", authorized, isAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.update({
            where: {
                id: id as string
            },
            data: req.body
        });

        return res.status(200).json({
            success: true,
            message: `Successful update user id(${id})`,
            user
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

users.delete("/:id", authorized, isAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await prisma.user.delete({
            where: {
                id: id as string
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful delete user id(${id})`,
            user
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
})


export default users;