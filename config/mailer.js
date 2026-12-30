
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Send Email OTP
const sendOTP = async (email, otp) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: "FOODUP LAYYAH - Email Verification OTP",

            html: `
                <div style="font-family: Arial; padding: 20px;">
                    <h2 style="color: #ff4d00;">
                        FOODUP LAYYAH
                    </h2>

                    <h3>Email Verification</h3>

                    <p>Your verification OTP is:</p>

                    <h1 style="color: #ff4d00; letter-spacing: 5px;">
                        ${otp}
                    </h1>

                    <p>This OTP will expire in 5 minutes.</p>

                    <p>Please do not share this OTP with anyone.</p>
                </div>
            `
        };

        const info = await transporter.sendMail(mailOptions);

        console.log("OTP Email Sent Successfully:", info.messageId);

        return true;

    } catch (error) {
        console.log("Email Sending Error:", error.message);
        throw error;
    }
};

module.exports = { sendOTP };
