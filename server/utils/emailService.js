const crypto = require('crypto');
const tls = require('tls');

const decode = (chunk) => chunk.toString('utf8');

const waitFor = (socket, expectedCodes) =>
  new Promise((resolve, reject) => {
    let buffer = '';

    const onData = (chunk) => {
      buffer += decode(chunk);
      const lines = buffer.trim().split(/\r?\n/);
      const lastLine = lines[lines.length - 1] || '';
      const code = lastLine.slice(0, 3);

      if (expectedCodes.includes(code) && lastLine[3] !== '-') {
        socket.off('data', onData);
        socket.off('error', onError);
        resolve(buffer);
      } else if (/^[45]\d\d/.test(code) && lastLine[3] !== '-') {
        socket.off('data', onData);
        socket.off('error', onError);
        reject(new Error(buffer));
      }
    };

    const onError = (error) => {
      socket.off('data', onData);
      reject(error);
    };

    socket.on('data', onData);
    socket.on('error', onError);
  });

const sendCommand = async (socket, command, expectedCodes) => {
  socket.write(`${command}\r\n`);
  return waitFor(socket, expectedCodes);
};

const escapeHeader = (value = '') => String(value).replace(/[\r\n]/g, ' ').trim();

const createMessage = ({ to, subject, html, text }) => {
  const boundary = `dt-${crypto.randomBytes(12).toString('hex')}`;
  const fromName = process.env.SMTP_FROM_NAME || 'Noi That Dinh Thanh';
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

  return [
    `From: "${escapeHeader(fromName)}" <${fromEmail}>`,
    `To: <${to}>`,
    `Subject: ${escapeHeader(subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    text,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    html,
    '',
    `--${boundary}--`,
    '',
  ].join('\r\n');
};

const sendEmail = async ({ to, subject, html, text }) => {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_APP_PASSWORD || process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);

  if (!user || !pass) {
    console.log('[Email preview]', { to, subject, text });
    return { delivered: false, preview: true };
  }

  const socket = tls.connect({ host, port, servername: host });
  await waitFor(socket, ['220']);
  await sendCommand(socket, `EHLO ${process.env.SMTP_HELO || 'dinhthanh.local'}`, ['250']);
  await sendCommand(socket, 'AUTH LOGIN', ['334']);
  await sendCommand(socket, Buffer.from(user).toString('base64'), ['334']);
  await sendCommand(socket, Buffer.from(pass).toString('base64'), ['235']);
  await sendCommand(socket, `MAIL FROM:<${process.env.SMTP_FROM_EMAIL || user}>`, ['250']);
  await sendCommand(socket, `RCPT TO:<${to}>`, ['250', '251']);
  await sendCommand(socket, 'DATA', ['354']);
  socket.write(`${createMessage({ to, subject, html, text })}\r\n.\r\n`);
  await waitFor(socket, ['250']);
  await sendCommand(socket, 'QUIT', ['221']);
  socket.end();
  return { delivered: true };
};

const baseShell = (content) => `
  <div style="margin:0;padding:32px;background:#080706;color:#f7f1e6;font-family:Arial,sans-serif">
    <div style="max-width:640px;margin:auto;border:1px solid rgba(214,180,104,.32);padding:28px;background:#11100e">
      <div style="color:#d6b468;letter-spacing:3px;text-transform:uppercase;font-weight:700">Nội Thất Đình Thanh</div>
      ${content}
    </div>
  </div>
`;

const sendWelcomeEmail = (user) =>
  sendEmail({
    to: user.email,
    subject: 'Chào mừng bạn đến với Nội Thất Đình Thanh',
    text: `Xin chào ${user.name}, tài khoản Nội Thất Đình Thanh của bạn đã được tạo thành công.`,
    html: baseShell(`
      <h1 style="font-size:28px;margin:22px 0 12px;color:#f7f1e6">Chào mừng ${user.name}</h1>
      <p style="line-height:1.7;color:#d9cdbc">Tài khoản khách hàng của bạn đã được tạo thành công. Bạn có thể lưu sản phẩm yêu thích, gửi yêu cầu báo giá và cập nhật hồ sơ mua sắm nội thất.</p>
    `),
  });

const sendResetPasswordEmail = (user, resetUrl) =>
  sendEmail({
    to: user.email,
    subject: 'Đặt lại mật khẩu tài khoản Đình Thanh',
    text: `Xin chào ${user.name}, mở liên kết này để đặt lại mật khẩu: ${resetUrl}. Liên kết hết hạn sau 30 phút.`,
    html: baseShell(`
      <h1 style="font-size:28px;margin:22px 0 12px;color:#f7f1e6">Đặt lại mật khẩu</h1>
      <p style="line-height:1.7;color:#d9cdbc">Bạn vừa yêu cầu đặt lại mật khẩu. Liên kết này có hiệu lực trong 30 phút.</p>
      <a href="${resetUrl}" style="display:inline-block;margin-top:18px;padding:14px 22px;background:#d6b468;color:#080706;text-decoration:none;font-weight:700">Đặt lại mật khẩu</a>
    `),
  });

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendResetPasswordEmail,
};
