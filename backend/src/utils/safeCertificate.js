function safeCertificate(certificate) {
  return {
    id: certificate.id,
    user: certificate.user,
    title: certificate.title,
    issuer: certificate.issuer,
    credentialId: certificate.credentialId,
    credentialUrl: certificate.credentialUrl,
    fileUrl: certificate.fileUrl,
    issuedAt: certificate.issuedAt,
    expiresAt: certificate.expiresAt,
    verified: certificate.verified,
    revokedAt: certificate.revokedAt,
    revokedBy: certificate.revokedBy,
    revocationReason: certificate.revocationReason,
    createdAt: certificate.createdAt,
    updatedAt: certificate.updatedAt,
  };
}

module.exports = safeCertificate;
