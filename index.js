import nodemailer from "nodemailer";
import * as cheerio from "cheerio";
import "dotenv/config";
import { PRODUCTS } from './data.js';

// ================== CONFIG ==================
const SOLD_OUT_TEXT = "Product is sold out";
const CHECK_INTERVAL = 15 * 60 * 1000; // 15 minutes

// Gmail credentials
const GMAIL_USER = process.env.GMAIL_USER || ''; // your Gmail
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD || ''; // 16-character app password
const EMAIL_TO = process.env.EMAIL_TO || ''; // recipient email
// ============================================

// Store last known status per URL
const lastStatus = new Map();
let testEmailSent = false;

// ---------- Nodemailer Setup ----------
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: GMAIL_USER,
    pass: GMAIL_APP_PASSWORD,
  },
});

// Send email helper
async function sendEmail(subject, text) {
  const mailOptions = {
    from: `"Product Tracker" <${GMAIL_USER}>`,
    to: EMAIL_TO,
    subject,
    text,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.response);
  } catch (err) {
    console.error("Error sending email:", err);
  }
}

// ---------- Stock Check ----------
async function checkProduct(product) {
  try {
    const res = await fetch(product.url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (ProductTracker)",
      },
    });

    const html = await res.text();
    const isSoldOut = html.includes(SOLD_OUT_TEXT);

    const previous = lastStatus.get(product.url);

    if (previous === undefined) {
      lastStatus.set(product.url, isSoldOut);
      console.log(
        `[INIT] ${product.name}: ${isSoldOut ? "SOLD OUT" : "AVAILABLE"}`
      );
      return;
    }

    if (previous !== isSoldOut) {
      lastStatus.set(product.url, isSoldOut);

      const subject = isSoldOut
        ? `❌ ${product.name} is SOLD OUT again`
        : `🎉 ${product.name} is BACK IN STOCK!`;

      const body = isSoldOut
        ? `The product "${product.name}" is SOLD OUT again.`
        : `The product "${product.name}" is BACK IN STOCK!\n${product.url}`;

      console.log(`[CHANGE] ${product.name}`);
      await sendEmail(subject, body);
    } else {
      console.log(
        `[NO CHANGE] ${product.name}: ${isSoldOut ? "sold out" : "available"}`
      );
    }
  } catch (err) {
    console.error(`[ERROR] ${product.name}:`, err.message);
  }
}

// ---------- Monitoring Loop ----------
async function startMonitoring() {
  // Send test email once
  if (!testEmailSent) {
    testEmailSent = true;
    await sendEmail("✅ Product Tracker Started", "Product tracker is running and connected.");
  }

  // Initial check
  PRODUCTS.forEach(checkProduct);

  // Periodic check
  setInterval(() => {
    PRODUCTS.forEach(checkProduct);
  }, CHECK_INTERVAL);
}

// Start monitoring
startMonitoring();
