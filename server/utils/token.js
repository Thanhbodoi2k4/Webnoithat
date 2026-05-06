const crypto = require('crypto');

const base64url = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const parseBase64url = (value) => JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));

const getSecret = () => process.env.JWT_SECRET || 'dev-dinh-thanh-change-this-secret';

const signToken = (payload, expiresInSeconds = 60 * 60 * 24 * 7) => {
  const header = { alg: 'HS256', typ: 'JWT' };
  const body = {
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  };
  const unsigned = `${base64url(header)}.${base64url(body)}`;
  const signature = crypto.createHmac('sha256', getSecret()).update(unsigned).digest('base64url');
  return `${unsigned}.${signature}`;
};

const verifyToken = (token = '') => {
  const [header, body, signature] = token.split('.');
  if (!header || !body || !signature) return null;

  const unsigned = `${header}.${body}`;
  const expected = crypto.createHmac('sha256', getSecret()).update(unsigned).digest('base64url');

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;

  const payload = parseBase64url(body);
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
};

module.exports = {
  signToken,
  verifyToken,
};
