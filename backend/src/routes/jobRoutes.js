const express = require('express');
const { createJob, getJobs, getJob, updateJob } = require('../controllers/jobController');

const router = express.Router();

router.post('/', createJob);
router.get('/', getJobs);
router.get('/:id', getJob);
router.put('/:id', updateJob);

module.exports = router;
