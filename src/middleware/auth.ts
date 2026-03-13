import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function authorized(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!);

        (req as any).user = decoded;

        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }
}



export function isAdmin(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user as { role?: string };

    if (!user || user.role !== "ADMIN") {
        return res.status(403).json({
            message: "Forbidden: Admins only"
        });
    }

    next();
}
