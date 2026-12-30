import nodemailer from "nodemailer";
import { env } from "./env.js";

export const isMailerConfigured = () =>
  Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

let transporter = null;

export const getTransporter = () => {
  if (!isMailerConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
};
