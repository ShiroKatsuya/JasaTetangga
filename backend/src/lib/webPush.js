const webPush = require('web-push');

if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    try {
        webPush.setVapidDetails(
            process.env.VAPID_SUBJECT || 'mailto:example@test.com',
            process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
            process.env.VAPID_PRIVATE_KEY
        );
        console.log('Web Push VAPID details set successfully.');
    } catch (error) {
        console.error('Failed to set Web Push VAPID details:', error.message);
    }
} else {
    console.warn('Web Push VAPID keys are missing.');
}

module.exports = webPush;
