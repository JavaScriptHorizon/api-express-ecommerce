import 'dotenv/config'
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authorized, isAdmin } from '../middleware/auth';


const brands = Router();


brands.get("/", async (req, res, next) => {
    try {
        const brands = await prisma.brand.findMany({
            include: {
                products: true
            }
        });

        const total = await prisma.brand.count()

        return res.status(200).json({
            success: true,
            brands,
            metadata: {
                totalbrands: total
            }
        })

    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


brands.post("/", authorized, isAdmin, async (req, res, next) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(404).json({
                success: false,
                message: "Required values!"
            });
        }

        const brand = await prisma.brand.create({
            data: {
                name
            }
        });

        return res.status(200).json({
            success: true,
            brand
        })
    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


brands.put("/:id", authorized, isAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const brand = await prisma.brand.update({
            where: {
                id: id as string
            },
            data: req.body
        });

        return res.status(200).json({
            success: true,
            message: `Successful update brand id(${id})`,
            brand
        })

    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


brands.delete("/:id", authorized, isAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const brand = await prisma.brand.delete({
            where: {
                id: id as string
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful delete brand id(${id})`,
            brand
        })
    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


export default brands;