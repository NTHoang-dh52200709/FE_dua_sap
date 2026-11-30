// Hàm serverless trên Vercel: gửi hộ email cho backend.
// Lý do: Render gói miễn phí chặn các cổng SMTP, còn Vercel thì không. Backend gọi hàm này qua HTTPS
// kèm khóa bảo vệ (MAIL_RELAY_SECRET), hàm gửi email bằng Gmail (mật khẩu ứng dụng).
//
// Biến môi trường (đặt trong Vercel của website):
//   MAIL_RELAY_SECRET  khóa dùng chung với backend (chuỗi ngẫu nhiên dài)
//   MAIL_SMTP_USER     địa chỉ Gmail dùng để gửi
//   MAIL_SMTP_PASS     mật khẩu ứng dụng Gmail (16 ký tự)
//   MAIL_FROM          người gửi, ví dụ: Dừa sáp Trà Vinh <email@gmail.com>
import { timingSafeEqual } from 'node:crypto'
import nodemailer from 'nodemailer'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const safeEqual = (a, b) => {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  return left.length === right.length && timingSafeEqual(left, right)
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    response.status(405).json({ message: 'Method not allowed' })
    return
  }

  const secret = process.env.MAIL_RELAY_SECRET
  if (!secret || secret.length < 24) {
    response.status(503).json({ message: 'Relay chưa được cấu hình.' })
    return
  }
  const token = String(request.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!safeEqual(token, secret)) {
    response.status(401).json({ message: 'Unauthorized' })
    return
  }

  const { to, subject, text, html } = request.body ?? {}
  if (
    typeof to !== 'string' || !emailPattern.test(to) || to.length > 254 ||
    typeof subject !== 'string' || subject.length === 0 || subject.length > 300 ||
    typeof text !== 'string' || text.length > 100000 ||
    (html !== undefined && (typeof html !== 'string' || html.length > 200000))
  ) {
    response.status(400).json({ message: 'Dữ liệu không hợp lệ.' })
    return
  }
  if (!process.env.MAIL_SMTP_USER || !process.env.MAIL_SMTP_PASS) {
    response.status(503).json({ message: 'Tài khoản gửi mail chưa được cấu hình.' })
    return
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: process.env.MAIL_SMTP_USER, pass: process.env.MAIL_SMTP_PASS },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 8000,
    })
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.MAIL_SMTP_USER,
      to,
      subject,
      text,
      html,
    })
    response.status(200).json({ ok: true })
  } catch (error) {
    console.error('Gửi mail thất bại:', error.code || error.message)
    response.status(502).json({ message: 'Không gửi được email.' })
  }
}
