import { LoginDevice } from "../prisma/generated/prisma/client.js";
import { sendMailWithTemplate } from "../utils/mail.js";

export const sendEmailLoginNotify = (email: string, device: LoginDevice) => {
    const subject = "Cảnh báo đăng nhập";

    return sendMailWithTemplate(email, subject, "login-notify", {
        email,
        device
    })
}