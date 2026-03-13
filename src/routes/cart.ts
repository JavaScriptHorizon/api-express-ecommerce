import 'dotenv/config'
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authorized } from '../middleware/auth';

const cart = Router()


cart.get("/cart", authorized, async (req, res, next) => {
    try {
        const user = (req as any).user;

        const carts = await prisma.cart.findMany({
            where: {
                userId: user.id as string
            }
        });

        const total = await prisma.cart.count()

        return res.status(200).json({
            success: true,
            carts,
            metadata: {
                totalCarts: total,
                userId: user.id
            }
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


cart.post("/add/:productId", authorized, async (req, res, next) => {
    try {
        const user = (req as any).user;
        const { productId } = req.params;

        const cart = await prisma.cart.create({
            data: {
                productId: productId as string,
                userId: user.id as string
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful create cart id(${cart.id})`,
            cart
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
})


cart.delete("/remove/:productId", authorized, async (req, res, next) => {
    try {
        const user = (req as any).user;
        const { productId } = req.params;

        const cart = await prisma.cart.delete({
            where: {
                productId_userId: {
                    productId: productId as string,
                    userId: user.id as string,
                }
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful delete cart id(${cart.id})`,
            cart
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


cart.put("/update/:productId", authorized, async (req, res, next) => {
    try {
        const user = (req as any).user;
        const { productId } = req.params;

        const cart = await prisma.cart.update({
            where: {
                productId_userId: {
                    productId: productId as string,
                    userId: user.id as string,
                }
            },
            data: req.body
        });

        return res.status(200).json({
            success: true,
            message: `Successful delete cart id(${cart.id})`,
            cart
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
})

export default cart;