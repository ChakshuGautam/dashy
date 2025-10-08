/**
 * Service to check SSL certificate information for a given domain
 * Used by the SSL Certificate Monitor widget
 */

const https = require('https');

/**
 * Checks SSL certificate for a given domain
 * @param {string} domain - The domain to check (without https://)
 * @returns {Promise} Promise resolving to certificate info
 */
const checkSslCert = (domain) => new Promise((resolve, reject) => {
  const options = {
    hostname: domain,
    port: 443,
    method: 'GET',
    rejectUnauthorized: false, // Allow checking even invalid certs
    agent: false,
  };

  const req = https.request(options, (res) => {
    const cert = res.socket.getPeerCertificate();

    if (!cert || Object.keys(cert).length === 0) {
      resolve({
        valid: false,
        error: 'No certificate found',
      });
      return;
    }

    const now = new Date();
    const validFrom = new Date(cert.valid_from);
    const validTo = new Date(cert.valid_to);
    const isValid = now >= validFrom && now <= validTo;

    resolve({
      valid: isValid,
      issuer: cert.issuer?.O || cert.issuer?.CN || 'Unknown',
      validFrom: cert.valid_from,
      validTo: cert.valid_to,
      dnsNames: cert.subjectaltname
        ? cert.subjectaltname.split(',').map(name => name.trim().replace('DNS:', ''))
        : [],
      subject: cert.subject?.CN || domain,
    });
  });

  req.on('error', (error) => {
    resolve({
      valid: false,
      error: error.message,
    });
  });

  req.on('timeout', () => {
    req.destroy();
    resolve({
      valid: false,
      error: 'Connection timeout',
    });
  });

  req.setTimeout(5000);
  req.end();
});

module.exports = checkSslCert;
