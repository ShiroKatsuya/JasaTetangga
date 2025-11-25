const prisma = require('../lib/prisma');

const webPush = require('../lib/webPush');

const sendMessage = async (req, res) => {
    const { content, receiverId, jobId } = req.body;
    const senderId = req.user.userId;

    try {
        const message = await prisma.message.create({
            data: {
                content,
                senderId,
                receiverId: parseInt(receiverId),
                jobId: jobId ? parseInt(jobId) : null,
            },
            include: {
                sender: { select: { id: true, name: true } },
                receiver: { select: { id: true, name: true } },
            },
        });

        // Emit real-time event
        if (req.io) {
            req.io.to(`user:${receiverId}`).emit('message:received', message);
        }

        // Send Push Notification
        if (message.receiver.pushSubscription) {
            const payload = JSON.stringify({
                title: `Pesan baru dari ${message.sender.name || 'Seseorang'}`,
                body: content,
                url: `/messages/${senderId}`
            });

            try {
                await webPush.sendNotification(message.receiver.pushSubscription, payload);
            } catch (err) {
                console.error('Error sending push notification:', err);
            }
        }

        res.json(message);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to send message' });
    }
};

const getMessages = async (req, res) => {
    const userId = req.user.userId;
    const { otherUserId } = req.params;
    const { jobId } = req.query;

    try {
        const whereClause = {
            OR: [
                { senderId: userId, receiverId: parseInt(otherUserId) },
                { senderId: parseInt(otherUserId), receiverId: userId },
            ],
        };

        if (jobId) {
            whereClause.jobId = parseInt(jobId);
        }

        const messages = await prisma.message.findMany({
            where: whereClause,
            orderBy: { createdAt: 'asc' },
            include: {
                sender: { select: { id: true, name: true } },
            },
        });

        res.json(messages);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
};

const getConversations = async (req, res) => {
    const userId = req.user.userId;

    try {
        // Get all messages involving the user
        const messages = await prisma.message.findMany({
            where: {
                OR: [
                    { senderId: userId },
                    { receiverId: userId },
                ],
            },
            orderBy: { createdAt: 'desc' },
            include: {
                sender: { select: { id: true, name: true, phoneNumber: true } },
                receiver: { select: { id: true, name: true, phoneNumber: true } },
            },
        });

        // Group by other user
        const conversations = {};
        messages.forEach(msg => {
            const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
            if (!conversations[otherUser.id]) {
                conversations[otherUser.id] = {
                    user: otherUser,
                    lastMessage: msg,
                };
            }
        });

        res.json(Object.values(conversations));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch conversations' });
    }
};

module.exports = { sendMessage, getMessages, getConversations };
