const cron = require('node-cron');
const prisma = require('../lib/prisma');

const initCleanupCron = () => {
    // Run every day at midnight
    cron.schedule('0 0 * * *', async () => {
        console.log('Running cleanup cron job...');
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        try {
            // Find jobs completed more than 7 days ago
            const oldJobs = await prisma.job.findMany({
                where: {
                    status: 'COMPLETED',
                    updatedAt: {
                        lt: sevenDaysAgo,
                    },
                },
                select: { id: true },
            });

            const jobIds = oldJobs.map(job => job.id);

            if (jobIds.length > 0) {
                // Delete messages associated with these jobs
                const deleted = await prisma.message.deleteMany({
                    where: {
                        jobId: {
                            in: jobIds,
                        },
                    },
                });
                console.log(`Deleted ${deleted.count} messages from ${jobIds.length} old completed jobs.`);
            } else {
                console.log('No old completed jobs found for cleanup.');
            }
        } catch (error) {
            console.error('Error running cleanup cron:', error);
        }
    });
};

module.exports = initCleanupCron;
