const prisma = require('../lib/prisma');

const subscribe = async (req, res) => {
    const { subscription } = req.body;
    const userId = req.user.userId;

    if (!subscription) {
        return res.status(400).json({ error: 'Subscription object is required' });
    }

    try {
        await prisma.user.update({
            where: { id: userId },
            data: {
                pushSubscription: subscription,
            },
        });

        res.status(200).json({ message: 'Subscription saved successfully' });
    } catch (error) {
        console.error('Error saving subscription:', error);
        res.status(500).json({ error: 'Failed to save subscription' });
    }
};

module.exports = { subscribe };
