const crypto = require('crypto');

const scrypt = (password, salt) =>
  new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) reject(error);
      resolve(derivedKey.toString('hex'));
    });
  });

const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt);
  return `${salt}:${hash}`;
};

const verifyPassword = async (password, passwordHash = '') => {
  const [salt, hash] = passwordHash.split(':');
  if (!salt || !hash) return false;

  const candidate = await scrypt(password, salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(candidate, 'hex'));
};

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = {
  hashPassword,
  verifyPassword,
  hashToken,
};
