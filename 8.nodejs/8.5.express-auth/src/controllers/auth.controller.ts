import { Request, Response } from "express";
import { authService } from "../services/auth.service.js";

export const authController = {
    async login(req: Request, res: Response) {
        const { email, password } = req.body;
        const data = await authService.login(email, password, req);
        return res.json({
            data,
            success: true
        })
    },

    async profile(req: Request, res: Response) {
        const data = req.user;
        return res.json({
            data,
            success: true,
            message: "Get profile success"
        });
    },

    async logout(req: Request, res: Response) {
        const token = req.token;
        const user = req.user;
        await authService.logout(user!.id, token!.jti, token!.exp, token!.grandId);
        return res.json({
            success: true,
            message: "Logout success"
        })
    },

    async refreshToken(req: Request, res: Response) {
        const { refreshToken } = req.body;
        const data = await authService.refreshToken(refreshToken);
        return res.json({
            data,
            success: true,
            message: "Get new token success"
        })
    },

    async revokedToken(req: Request, res: Response) {
        await authService.revokedToken(req!.user!.id);
        return res.json({});
    }

}