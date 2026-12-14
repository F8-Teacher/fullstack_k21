import ejs from "ejs";
import { transporter } from "../libs/nodemailer.js";
import path from "node:path";

export const sendMail = (to: string, subject: string, message: string) => {
    return transporter.sendMail({
        from: `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM_EMAIL}>`, // sender address
        to, // list of recipients
        subject, // subject line
        html: message, // HTML body
    });
}

export const sendMailWithTemplate = async (to: string, subject: string, template: string, context?: {
    [key: string]: unknown
}) => {
    const templatePath = path.join(import.meta.dirname, '..', 'templates', `${template}.ejs`);
    const html = await ejs.renderFile(templatePath, context);
    return sendMail(to, subject, html);
}