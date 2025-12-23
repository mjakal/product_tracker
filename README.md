# product_tracker

A simple Node.js application that monitors product pages and sends an **email notification when a product becomes available**.

---

## ✨ Features

- Track multiple product URLs
- Product list managed in a separate `data.js` file
- Detect when a product changes from **sold out → available**
- Send a single email notification per availability change
- Simple setup: clone, install, configure, run
- Uses Gmail + Nodemailer

---

## 📦 Requirements

- Node.js **v18+** (v22 recommended)
- A Gmail account
- Gmail **App Password** (requires 2FA)

---

## 🚀 Quick Start

### 1️⃣ Clone the repository

```bash
git clone https://github.com/your-username/product_tracker.git
cd product_tracker
```

---

### 2️⃣ Install dependencies

```bash
npm install
```

---

### 3️⃣ Configure environment variables

Create a `.env` file in the project root:

```env
GMAIL_USER=your.email@gmail.com
GMAIL_APP_PASSWORD=your-16-character-app-password
EMAIL_TO=your.email@gmail.com
```

⚠️ **Important**
- Use a Gmail **App Password**, not your normal Gmail password
- Never commit `.env` to git

---

### 4️⃣ Configure products to track

Edit `data.js`:

```js
export const PRODUCTS = [
  {
    name: "Product 1",
    url: "https://www.some_product.com/",
  },
  {
    name: "Product 2",
    url: "https://www.some_product.com/",
  },
];
```

Add or remove products as needed.

---

### 5️⃣ Start the application

```bash
npm start
```

On startup:
- A **test email** is sent to confirm configuration
- Product monitoring begins immediately

---

## 🧠 How It Works

- Product URLs are loaded from `data.js`
- Each product page is fetched at a fixed interval
- The HTML is checked for the text `"Product is sold out"`
- Product state is tracked in memory
- An email is sent **only when the product becomes available**

This prevents repeated notifications while the product stays in stock.

---

## ⏱ Check Interval

The default check interval is **15 minutes**.  
You can change it in the source code:

```js
const CHECK_INTERVAL = 15 * 60 * 1000;
```

Please avoid very short intervals to be respectful to the target website.

---

## 📬 Email Notification Behavior

| Event | Email sent |
|-----|------------|
| Application start | ✅ Test email |
| Product still sold out | ❌ |
| Product becomes available | ✅ |
| Product stays available | ❌ |
| Product sold out again | ❌ |

---

## ⚠️ Notes

- Product state is stored **in memory**
- Restarting the application resets state
- Intended for personal use

---

## 📄 License

MIT
