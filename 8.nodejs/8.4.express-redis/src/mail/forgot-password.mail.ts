import { sendMailWithTemplate } from "../utils/mail.js";

export const sendMailForgotPassword = (data: { email: string, otp: string }) => {
    const subject = `OTP đặt lại mật khẩu của bạn`;
    return sendMailWithTemplate(data.email, subject, `forgot-password`, data);
}