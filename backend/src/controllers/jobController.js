const prisma = require('../lib/prisma');

const createJob = async (req, res) => {
    const { title, description, price, latitude, longitude, requesterId } = req.body;
    try {
        const job = await prisma.job.create({
            data: {
                title,
                description,
                price,
                latitude,
                longitude,
                requesterId,
                status: 'OPEN',
            },
        });

        if (req.io) {
            req.io.emit('job:created', job);
        }

        res.json(job);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create job' });
    }
};

const getJobs = async (req, res) => {
    try {
        const jobs = await prisma.job.findMany({
            include: { requester: true },
            orderBy: { createdAt: 'desc' },
        });
        res.json(jobs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
};

const getJob = async (req, res) => {
    const { id } = req.params;
    try {
        const job = await prisma.job.findUnique({
            where: { id: parseInt(id) },
            include: { requester: true, worker: true },
        });
        if (!job) return res.status(404).json({ error: 'Job not found' });
        res.json(job);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch job' });
    }
};

const webPush = require('../lib/webPush');

const updateJob = async (req, res) => {
    const { id } = req.params;
    const { status, workerId } = req.body;
    try {
        const job = await prisma.job.update({
            where: { id: parseInt(id) },
            data: { status, workerId },
            include: {
                requester: true,
                worker: true
            }
        });

        if (req.io) {
            req.io.emit('job:updated', job);
        }

        // Send Push Notification
        if (workerId && job.requester && job.requester.pushSubscription) {
            // Job taken by worker
            const payload = JSON.stringify({
                title: 'Tawaran Diambil!',
                body: `Tawaran "${job.title}" telah diambil oleh ${job.worker ? job.worker.name : 'seseorang'}.`,
                url: `/services/${job.id}`
            });
            try {
                await webPush.sendNotification(job.requester.pushSubscription, payload);
            } catch (err) {
                console.error('Error sending push notification:', err);
            }
        } else if (status && job.requester && job.requester.pushSubscription) {
            // Status update (e.g. DONE)
            const payload = JSON.stringify({
                title: 'Status Update',
                body: `Status tawaran "${job.title}" berubah menjadi ${status}.`,
                url: `/services/${job.id}`
            });
            try {
                await webPush.sendNotification(job.requester.pushSubscription, payload);
            } catch (err) {
                console.error('Error sending push notification:', err);
            }
        }

        res.json(job);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update job' });
    }
};

module.exports = { createJob, getJobs, getJob, updateJob };
