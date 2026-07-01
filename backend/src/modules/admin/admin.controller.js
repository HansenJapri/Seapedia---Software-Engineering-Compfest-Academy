/** Controller Admin (Level 6): pemantauan pasar & simulasi waktu / refund otomatis. */
const adminService = require('./admin.service');

async function monitoring(req, res, next) {
  try {
    res.json({ success: true, data: await adminService.getMonitoring() });
  } catch (e) {
    next(e);
  }
}
async function simState(req, res, next) {
  try {
    res.json({ success: true, data: await adminService.getSimState() });
  } catch (e) {
    next(e);
  }
}
async function advanceDay(req, res, next) {
  try {
    const data = await adminService.advanceDay();
    res.json({ success: true, message: `Waktu dimajukan ke +${data.offsetDays} hari. ${data.processedCount} pesanan dikembalikan.`, data });
  } catch (e) {
    next(e);
  }
}
async function runOverdue(req, res, next) {
  try {
    const data = await adminService.runOverdueSweep();
    res.json({ success: true, message: `${data.processedCount} pesanan terlambat dikembalikan.`, data });
  } catch (e) {
    next(e);
  }
}
async function resetSim(req, res, next) {
  try {
    res.json({ success: true, message: 'Simulasi waktu direset.', data: await adminService.resetSim() });
  } catch (e) {
    next(e);
  }
}

module.exports = { monitoring, simState, advanceDay, runOverdue, resetSim };
