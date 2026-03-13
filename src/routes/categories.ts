import 'dotenv/config'
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authorized, isAdmin } from '../middleware/auth';


const categories = Router();


categories.get("/", async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const limitOfCategory = Number(limit);
        const pageOfCategory = Number(page);
        const categories = await prisma.category.findMany({
            take: limitOfCategory,
            skip: (pageOfCategory - 1) * limitOfCategory,
            include: {
                products: {
                    take: 4,
                }
            },
            orderBy: { createdAt: "desc" }
        });

        const total = await prisma.category.count()

        return res.status(200).json({
            success: true,
            categories,
            metadata: {
                totalCategories: total,
                page: pageOfCategory,
                limit: limitOfCategory
            }
        })

    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


categories.post("/", authorized, isAdmin, async (req, res, next) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(404).json({
                success: false,
                message: "Required values!"
            });
        }

        const category = await prisma.category.create({
            data: {
                name
            }
        });

        return res.status(200).json({
            success: true,
            category
        })
    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


categories.put("/:id", authorized, isAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const category = await prisma.category.update({
            where: {
                id: id as string
            },
            data: req.body
        });

        return res.status(200).json({
            success: true,
            message: `Successful update category id(${id})`,
            category
        })

    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
})


categories.delete("/:id", authorized, isAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const category = await prisma.category.delete({
            where: {
                id: id as string
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful delete category id(${id})`,
            category
        })
    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
})


export default categories;