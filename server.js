const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { Resend } = require("resend");
const db = require("./database");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const resend = new Resend(process.env.RESEND_API_KEY);

console.log(
    "API Key Loaded:",
    process.env.RESEND_API_KEY ? "YES" : "NO"
);

/* ==========================
   Subscribe Endpoint
========================== */

app.post("/subscribe", (req, res) => {

    const email = req.body.email
        ?.trim()
        .toLowerCase();

    if (!email) {

        return res.status(400).json({
            message: "Please enter an email address."
        });

    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {

        return res.status(400).json({
            message: "Please enter a valid email address."
        });

    }

    try {

        db.prepare(`
            INSERT INTO subscribers (email)
            VALUES (?)
        `).run(email);

        res.json({
            message: "Thank you for choosing to listen."
        });

    }

    catch (error) {

        if (error.message.includes("UNIQUE")) {

            return res.json({
                message: "This email is already subscribed."
            });

        }

        console.error(error);

        res.status(500).json({
            message: "Database error."
        });

    }

});

/* ==========================
   Send Message Endpoint
========================== */

app.post("/send-message", async (req, res) => {

    const message = req.body.message?.trim();

    if (!message) {

        return res.status(400).json({
            message: "Message cannot be empty."
        });

    }

    const subscribers = db
        .prepare("SELECT email FROM subscribers")
        .all();

    if (subscribers.length === 0) {

        return res.status(400).json({
            message: "No subscribers registered."
        });

    }

    try {

        for (const subscriber of subscribers) {

            const result =
                await resend.emails.send({

                    from: "onboarding@resend.dev",

                    to: subscriber.email,

                    subject: "I Have Something To Share | Eikei Harassment Report",

                    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
</head>

<body style="
    margin:0;
    padding:0;
    background-color:#eeb3c2;
    font-family:Arial,sans-serif;
">

<div style="
    max-width:600px;
    margin:40px auto;
    background-color:#ffc2d1;
    border-radius:20px;
    overflow:hidden;
">

    <div style="
        background-color:#ff8fab;
        padding:20px;
        text-align:center;
    ">

        <h1 style="
            color:white;
            margin:0;
            font-size:32px;
        ">
            I Have Something To Share
        </h1>

        <p style="
            color:white;
            margin-top:10px;
            font-size:16px;
        ">
            Eikei Harassment Report
        </p>

    </div>

    <div style="padding:30px;">

        <h2 style="
            color:#c9184a;
            text-align:center;
        ">
            Anonymous Submission
        </h2>

        <div style="
            background:white;
            padding:20px;
            border-radius:12px;
            border-left:5px solid #c9184a;
        ">

            <p style="
                color:#9d174d;
                font-size:18px;
                line-height:1.6;
                margin:0;
                white-space:pre-wrap;
            ">
${message}
            </p>

        </div>

        <p style="
            color:#9d174d;
            font-size:14px;
            margin-top:25px;
            text-align:center;
        ">
            This message was submitted anonymously through the
            Eikei Harassment Report platform.
        </p>

    </div>

</div>

</body>
</html>
`

                });

            if (result.error) {

                throw new Error(
                    result.error.message
                );

            }

        }

        console.log(
            `Anonymous message sent to ${subscribers.length} subscriber(s).`
        );

        res.json({
            message:
                "Your anonymous report has been successfully distributed."
        });

    }

    catch (error) {

        console.error("EMAIL ERROR:");
        console.error(error);

        res.status(500).json({
            message:
                "Failed to send emails."
        });

    }

});

/* ==========================
   Subscriber List Endpoint
========================== */

app.get("/subscribers", (req, res) => {

    const subscribers = db
        .prepare(`
            SELECT *
            FROM subscribers
            ORDER BY id
        `)
        .all();

    res.json(subscribers);

});

/* ==========================
   Start Server
========================== */

app.listen(3000, () => {

    console.log("");
    console.log("Server running at:");
    console.log("http://localhost:3000");
    console.log("");

});