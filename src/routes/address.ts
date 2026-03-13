import 'dotenv/config'
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authorized, isAdmin } from '../middleware/auth';


const addresses = Router();


addresses.get("/", async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        const addresses = await prisma.address.findMany({
            take: limitNumber,
            skip: (pageNumber - 1) * limitNumber
        });

        const total = await prisma.address.count()

        return res.status(200).json({
            success: true,
            addresses,
            metadata: {
                page,
                limit,
                totaladdresses: total,
            }
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


addresses.get("/user", async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const pageNumber = Number(page);
        const limitNumber = Number(limit);
        const user = (req as any).user;
        const addresses = await prisma.address.findMany({
            where: {
                userId: user.id as string,
            },
            take: limitNumber,
            skip: (pageNumber - 1) * limitNumber
        });

        const total = await prisma.address.count()

        return res.status(200).json({
            success: true,
            addresses,
            metadata: {
                page,
                limit,
                totaladdresses: total,
            }
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


addresses.get("/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const address = await prisma.address.findUnique({
            where: {
                id
            }
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "This ID doesn't exist"
            })
        }

        return res.status(200).json({
            success: true,
            address
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


addresses.put("/:id", authorized, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = (req as any).user;
        const address = await prisma.address.update({
            where: {
                userId: user.id as string,
                id: id as string
            },
            data: req.body
        });

        return res.status(200).json({
            success: true,
            message: `Successful update address id(${id})`,
            address
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


addresses.delete("/:id", authorized, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = (req as any).user;
        const address = await prisma.address.delete({
            where: {
                userId: user.id as string,
                id: id as string
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful delete address id(${id})`,
            address
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
})


export default addresses;