import { Router } from "express";
import users from "./users";
import categories from "./categories";
import cart from "./cart";
import products from "./products";
import orders from "./orders";
import brands from "./brands";
import auth from "./auth";

const router = Router();


// exp uses routes
router.use("/auth", auth)
router.use("/users", users)
router.use("/categories", categories)
router.use("/cart", cart)
router.use("/products", products)
router.use("/orders", orders)
router.use("/brands", brands)


export default router;
