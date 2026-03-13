import 'dotenv/config'
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authorized, isAdmin } from '../middleware/auth';


const orders = Router()


orders.get("/", authorized, isAdmin, async (req, res, next) => {
    try {
        const { page, limit } = req.query;

        const pageOfOrders = Number(page);
        const limitOfOrders = Number(limit);

        const orders = await prisma.order.findMany({
            take: limitOfOrders,
            skip: (pageOfOrders - 1) * limitOfOrders
        });

        const total = await prisma.order.count();

        return res.status(200).json({
            success: true,
            orders,
            metadata: {
                totalOrders: total,
                limit: limitOfOrders,
                page: pageOfOrders,
            }
        })
    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


orders.get("/user", authorized, async (req, res, next) => {
    try {
        const { page, limit } = req.query;

        const pageOfOrders = Number(page);
        const limitOfOrders = Number(limit);
        const user = (req as any).user;

        const orders = await prisma.order.findMany({
            where: {
                userId: user.id as string
            },
            take: limitOfOrders,
            skip: (pageOfOrders - 1) * limitOfOrders
        });

        const total = await prisma.order.count();

        return res.status(200).json({
            success: true,
            orders,
            metadata: {
                totalOrders: total,
                limit: limitOfOrders,
                page: pageOfOrders,
            }
        })
    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


orders.get("/:id", authorized, async (req, res, next) => {
    try {
        const { id } = req.params;
        const order = await prisma.product.findUnique({
            where: {
                id: id as string
            }
        });

        return res.status(200).json({
            success: true,
            order
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


orders.post("/", authorized, async (req, res, next) => {
    try {
        const { status, totalPrice, addressId } = req.body;

        if (
            !status || !totalPrice || !addressId
        ) {
            return res.status(400).json({
                success: false,
                message: "Required values!"
            })
        }

        const user = (req as any).user;

        const order = await prisma.order.create({
            data: {
                userId: user.id as string,
                status,
                totalPrice,
                addressId
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful create order`,
            order
        });
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


orders.put("/:id/status", authorized, isAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (
            !status
        ) {
            return res.status(400).json({
                success: false,
                message: "Required values!"
            })
        }

        const order = await prisma.order.update({
            where: {
                id: id as string,
            },
            data: {
                status
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful update order id(${id})`,
            order
        })
    } catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

export default orders;