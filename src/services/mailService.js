import nodemailer from "nodemailer";

class MailService {
    transport;

    constructor() {
        try {
            const config = {
                host: process.env.SMTP_HOST,
                port: process.env.SMTP_PORT,
                auth: {
                    user: process.env.SMTP_MAIL,
                    pass: process.env.SMTP_PASSWORD,
                },
            };

            if (process.env.SMTP_SERVICE === "gmail") {
                config.service = "gmail";
            }

            this.transport = nodemailer.createTransport(config);
        } catch (exception) {
            console.error("Error connecting mail server...", exception);
        }
    }

    sendEmail = async (to, sub, message, attachments = null) => {
        try {
            return await this.transport.sendMail({
                to,
                from: process.env.SMTP_FROM,
                subject: sub,
                html: message,
                ...(attachments ? { attachments } : {}),
            });
        } catch (exception) {
            console.error("Error sending email...", exception);
            throw exception;
        }
    };
}

export const mailSvc = new MailService();
