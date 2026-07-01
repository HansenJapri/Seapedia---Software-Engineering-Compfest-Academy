/** Controller Pengemudi (Level 5). userId dari sesi; otorisasi peran aktif di rute. */
const driverService = require('./driver.service');

const uid = (req) => req.currentUser.id;

async function listJobs(req, res, next) {
  try {
    res.json({ success: true, data: await driverService.listAvailableJobs() });
  } catch (e) {
    next(e);
  }
}
async function getJob(req, res, next) {
  try {
    res.json({ success: true, data: await driverService.getJobDetail(uid(req), req.params.id) });
  } catch (e) {
    next(e);
  }
}
async function takeJob(req, res, next) {
  try {
    const data = await driverService.takeJob(uid(req), req.params.id);
    res.json({ success: true, message: 'Pekerjaan diambil: Sedang Dikirim.', data });
  } catch (e) {
    next(e);
  }
}
async function completeJob(req, res, next) {
  try {
    const data = await driverService.completeJob(uid(req), req.params.id);
    res.json({ success: true, message: 'Pengiriman selesai: Pesanan Selesai.', data });
  } catch (e) {
    next(e);
  }
}
async function active(req, res, next) {
  try {
    res.json({ success: true, data: await driverService.listActive(uid(req)) });
  } catch (e) {
    next(e);
  }
}
async function history(req, res, next) {
  try {
    res.json({ success: true, data: await driverService.listHistory(uid(req)) });
  } catch (e) {
    next(e);
  }
}
async function report(req, res, next) {
  try {
    res.json({ success: true, data: await driverService.getReport(uid(req)) });
  } catch (e) {
    next(e);
  }
}

module.exports = { listJobs, getJob, takeJob, completeJob, active, history, report };
