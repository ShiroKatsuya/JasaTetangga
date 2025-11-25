const prisma = require('../lib/prisma');
const jwt = require('jsonwebtoken');

const login = async (req, res) => {
    const { phoneNumber } = req.body;
    if (!phoneNumber) {
        return res.status(400).json({ error: 'Phone number is required' });
    }

    // Mock OTP generation
    const otp = '1234';

    // In a real app, we would send this OTP via WhatsApp
    console.log(`OTP for ${phoneNumber}: ${otp}`);

    res.json({ message: 'OTP sent', otp }); // Return OTP for testing convenience
};

const verify = async (req, res) => {
    const { phoneNumber, otp } = req.body;

    if (otp !== '1234') {
        return res.status(400).json({ error: 'Invalid OTP' });
    }

    try {
        let user = await prisma.user.findUnique({
            where: { phoneNumber },
        });

        if (!user) {
            user = await prisma.user.create({
                data: { phoneNumber },
            });
        }

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: '7d',
        });

        res.json({ token, user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Something went wrong' });
    }
};

module.exports = { login, verify };
