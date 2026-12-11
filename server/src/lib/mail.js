// Sends e-mails (only the "reset your password" link for now) through a Gmail
// account. The address and the Gmail *app password* are read from server/.env:
//   SMTP_USER=someone@gmail.com
//   SMTP_PASSWORD=abcd efgh ijkl mnop
// Without them, mailEnabled() is false and the website only offers recovery codes.
// MAIL_TRANSPORT=memory (tests, trying things out): nothing is sent; the e-mails
// are kept in `sentMail` and the link is printed in the server window.
import nodemailer from 'nodemailer'

const memory = process.env.MAIL_TRANSPORT === 'memory'
const user = process.env.SMTP_USER?.trim()
const pass = process.env.SMTP_PASSWORD?.replace(/\s+/g, '') // Google shows it in groups of 4

export const sentMail = []
export const mailEnabled = () => memory || Boolean(user && pass)

let transport = null
function getTransport() {
  if (!transport) {
    transport = memory
      ? nodemailer.createTransport({ jsonTransport: true })
      : nodemailer.createTransport({
          host: process.env.SMTP_HOST ?? 'smtp.gmail.com',
          port: Number(process.env.SMTP_PORT ?? 465),
          secure: Number(process.env.SMTP_PORT ?? 465) === 465,
          auth: { user, pass },
        })
  }
  return transport
}

// The texts of the reset e-mail in the languages the website has them in.
const TEXTS = {
  en: {
    subject: 'Reset your ByteGuard password',
    hello: (name) => `Hi ${name},`,
    body: 'Someone (hopefully you) asked to reset the password of your ByteGuard Academy account. Open this link to choose a new one:',
    expires: 'The link works for 30 minutes and only once.',
    ignore: "If you didn't ask for this, you can ignore this e-mail: your password stays the same.",
    button: 'Choose a new password',
  },
  tr: {
    subject: 'ByteGuard şifreni sıfırla',
    hello: (name) => `Merhaba ${name},`,
    body: 'Biri (umarız sensin) ByteGuard Academy hesabının şifresini sıfırlamak istedi. Yeni bir şifre seçmek için bu bağlantıyı aç:',
    expires: 'Bağlantı 30 dakika ve yalnızca bir kez çalışır.',
    ignore: 'Bunu sen istemediysen bu e-postayı görmezden gelebilirsin: şifren aynı kalır.',
    button: 'Yeni şifre seç',
  },
  fr: {
    subject: 'Réinitialise ton mot de passe ByteGuard',
    hello: (name) => `Bonjour ${name},`,
    body: 'Quelqu’un (toi, on l’espère) a demandé à réinitialiser le mot de passe de ton compte ByteGuard Academy. Ouvre ce lien pour en choisir un nouveau :',
    expires: 'Le lien fonctionne pendant 30 minutes, une seule fois.',
    ignore: 'Si tu n’as rien demandé, ignore cet e-mail : ton mot de passe ne change pas.',
    button: 'Choisir un nouveau mot de passe',
  },
  de: {
    subject: 'Setze dein ByteGuard-Passwort zurück',
    hello: (name) => `Hallo ${name},`,
    body: 'Jemand (hoffentlich du) möchte das Passwort deines ByteGuard-Academy-Kontos zurücksetzen. Öffne diesen Link, um ein neues zu wählen:',
    expires: 'Der Link funktioniert 30 Minuten lang und nur einmal.',
    ignore: 'Wenn du das nicht angefordert hast, kannst du diese E-Mail ignorieren: Dein Passwort bleibt gleich.',
    button: 'Neues Passwort wählen',
  },
  es: {
    subject: 'Restablece tu contraseña de ByteGuard',
    hello: (name) => `Hola, ${name}:`,
    body: 'Alguien (esperamos que tú) ha pedido restablecer la contraseña de tu cuenta de ByteGuard Academy. Abre este enlace para elegir una nueva:',
    expires: 'El enlace funciona durante 30 minutos y solo una vez.',
    ignore: 'Si no lo has pedido tú, puedes ignorar este correo: tu contraseña no cambia.',
    button: 'Elegir una contraseña nueva',
  },
  ru: {
    subject: 'Сброс пароля ByteGuard',
    hello: (name) => `Здравствуйте, ${name}!`,
    body: 'Кто-то (надеемся, что вы) запросил сброс пароля для вашей учётной записи ByteGuard Academy. Откройте эту ссылку, чтобы выбрать новый пароль:',
    expires: 'Ссылка действует 30 минут и только один раз.',
    ignore: 'Если вы этого не запрашивали, просто проигнорируйте это письмо: ваш пароль останется прежним.',
    button: 'Выбрать новый пароль',
  },
}

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

export async function sendResetMail({ to, name, link, language }) {
  const t = TEXTS[language] ?? TEXTS.en
  const text = `${t.hello(name)}\n\n${t.body}\n${link}\n\n${t.expires}\n${t.ignore}\n\nByteGuard Academy`
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1e293b;max-width:480px">
<p>${escape(t.hello(name))}</p>
<p>${escape(t.body)}</p>
<p><a href="${escape(link)}" style="display:inline-block;background:#137a6f;color:#fff;text-decoration:none;font-weight:bold;padding:10px 18px;border-radius:10px">${escape(t.button)}</a></p>
<p style="font-size:13px;color:#64748b">${escape(t.expires)}<br>${escape(t.ignore)}</p>
<p style="font-size:13px;color:#64748b">${escape(link)}</p>
<p style="font-size:13px;color:#137a6f;font-weight:bold">ByteGuard Academy</p></div>`
  const message = { from: { name: process.env.MAIL_FROM_NAME ?? 'ByteGuard Academy', address: user ?? 'test@example.com' }, to, subject: t.subject, text, html }
  await getTransport().sendMail(message)
  if (memory) {
    sentMail.push(message)
    if (process.env.NODE_ENV !== 'test') console.log(`[test e-mail to ${to}] ${link}`)
  }
}
