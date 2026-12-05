function success(res, data = {}, message = 'Operation completed successfully', status = 200, pagination = null) {
  return res.status(status).json({ success: true, message, data, pagination });
}

module.exports = { success };
