import 'dotenv/config'
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authorized, isAdmin } from '../middleware/auth';
import { upload } from '../lib/multer';

const products = Router();


products.get("/", async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const limitOfProduct = Number(limit);
        const pageOfProduct = Number(page);
        const products = await prisma.product.findMany({
            take: limitOfProduct,
            skip: (pageOfProduct - 1) * limitOfProduct
        });
        const total = await prisma.product.count();
        return res.status(200).json({
            susccess: true,
            products,
            metadata: {
                totalProducts: total,
                page: pageOfProduct,
                limit: limitOfProduct
            }
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


products.get("/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        const product = await prisma.product.findUnique({
            where: {
                id
            }
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "This ID doesn't exist"
            })
        }

        return res.status(200).json({
            success: true,
            product
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


products.post("/", authorized, isAdmin, upload.single("image"), async (req, res, next) => {
    try {
        const {
            title, details, price,
            quantity, brandId, categoryId,
            rating
        } = req.body;

        const sizes = JSON.parse(req.body.sizes);
        const colors = JSON.parse(req.body.colors);

        if (
            !title || !details || !price ||
            !brandId || !categoryId || !sizes || !colors || !rating
        ) {
            return res.status(400).json({
                success: false,
                message: "Required values!"
            })
        }

        const image = req.file?.filename;

        if (!image) {
            return res.status(400).json({
                message: "Required Image!"
            })
        }

        const product = await prisma.product.create({
            data: {
                title, details, price,
                quantity, brandId, categoryId,
                colors, sizes, rating,
                image
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful create product`,
            product
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


products.post("/:productId/image", authorized, isAdmin, upload.single("image"), async (req, res, next) => {
    try {
        const { productId } = req.params;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Required productId!"
            })
        }

        const image = req.file?.filename;

        if (!image) {
            return res.status(400).json({
                message: "Required Image!"
            })
        }

        const product = await prisma.productImage.create({
            data: {
                productId: productId as string,
                url: image
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful create product`,
            product
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
})


products.put("/:id", authorized, isAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;

        const product = await prisma.product.update({
            where: {
                id: id as string,
            },
            data: { ...req.body }
        });


        return res.status(200).json({
            success: true,
            message: `Successful update product id(${id})`,
            product
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


products.delete("/:id", authorized, isAdmin, async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await prisma.product.delete({
            where: {
                id: id as string
            }
        });

        return res.status(200).json({
            success: true,
            message: `Successful delete product id(${id})`,
            product,
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Server error"
        });
    }
})

export default products;