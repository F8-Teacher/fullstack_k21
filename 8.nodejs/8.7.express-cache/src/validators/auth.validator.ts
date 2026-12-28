import z from "zod";

export const loginSchema = z.object({
    email: z.email('Email invalid'),
    password: z.string('Password is required')
})

export const refreshTokenSchema = z.object({
    refreshToken: z.string("Refresh Token is required")
})