import { Request, Response } from "express";
import { redisClient } from "../libs/ioredis.js";
import { sendMail, sendMailWithTemplate } from "../utils/mail.js";
import { sendMailForgotPassword } from "../mail/forgot-password.mail.js";

export const redisController = {
    async index(req: Request, res: Response) {
        //set key + expire redis
        // await redisClient.setex('username', 300, 'hoangan');
        // const data = await redisClient.get('username');
        // console.log(data);

        // const existing = await redisClient.exists('username');
        // console.log(existing);

        // await redisClient.unlink('users');

        //Keys
        // const lists = await redisClient.keys('name_*');
        // await redisClient.unlink(...lists);

        //Expire 
        // await redisClient.expire('name', 300);

        // const count = await redisClient.decr('views');
        // console.log(count);

        // await redisClient.set('name', 'an');
        // console.log(await redisClient.get('name'));

        // await redisClient.select(1);

        // console.log(await redisClient.get('name'));
        // await redisClient.set('name', 'son');

        // await sendMailWithTemplate('hoangan.web@gmail.com', 'Đăng ký tài khoản thành công', 'welcome-register', {
        //     name: 'Hoàng An'
        // });

        await sendMailForgotPassword({ email: 'hoangan.web@gmail.com', otp: '1234' });

        return res.json({});
    }
}