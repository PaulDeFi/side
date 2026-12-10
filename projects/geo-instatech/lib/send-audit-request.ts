import net from "node:net";
import tls from "node:tls";
import type { AuditRequest } from "@/lib/audit-request";

const HOST = "pro3.mail.ovh.net";
const PORT = 587;
const FROM = "paul@instatech.fr";

export function auditRequestMail(request: AuditRequest): { readonly subject: string; readonly text: string } {
  return {
    subject: `Audit demandé — ${request.site}`,
    text: [
      `Site : ${request.site}`,
      `E-mail : ${request.email}`,
      "Audit : ce que répondent ChatGPT, Claude et Google, et si le site se laisse lire.",
    ].join("\n"),
  };
}

export async function sendAuditRequest(request: AuditRequest, password: string): Promise<void> {
  const mail = auditRequestMail(request);
  const socket = net.connect({ host: HOST, port: PORT });
  socket.setTimeout(15_000);
  try {
    await expectCode(socket, 220);
    await command(socket, "EHLO instatech.fr", 250);
    await command(socket, "STARTTLS", 220);
    const secure = tls.connect({ socket, servername: HOST });
    secure.setTimeout(15_000);
    try {
      await once(secure, "secureConnect");
      await command(secure, "EHLO instatech.fr", 250);
      await command(secure, "AUTH LOGIN", 334);
      await command(secure, Buffer.from(FROM).toString("base64"), 334);
      await command(secure, Buffer.from(password).toString("base64"), 235);
      await command(secure, `MAIL FROM:<${FROM}>`, 250);
      await command(secure, `RCPT TO:<${FROM}>`, 250);
      await command(secure, "DATA", 354);
      await command(
        secure,
        [
          `From: Paul Laulan <${FROM}>`,
          `To: ${FROM}`,
          `Subject: ${mail.subject}`,
          "MIME-Version: 1.0",
          "Content-Type: text/plain; charset=utf-8",
          "",
          mail.text,
          ".",
        ].join("\r\n"),
        250,
      );
      await command(secure, "QUIT", 221);
    } finally {
      secure.destroy();
    }
  } finally {
    socket.destroy();
  }
}

type MailSocket = net.Socket | tls.TLSSocket;

async function command(socket: MailSocket, line: string, expected: number): Promise<void> {
  socket.write(`${line}\r\n`);
  await expectCode(socket, expected);
}

function expectCode(socket: MailSocket, expected: number): Promise<void> {
  return new Promise((resolve, reject) => {
    let data = "";
    const timer = setTimeout(() => finish(new Error("Le serveur mail n’a pas répondu.")), 15_000);
    const onData = (chunk: Buffer) => {
      data += chunk.toString("utf8");
      const lines = data.split(/\r?\n/).filter((line) => line.length > 0);
      const last = lines[lines.length - 1] ?? "";
      if (!/^\d{3} /.test(last)) return;
      finish(last.startsWith(String(expected)) ? null : new Error(last));
    };
    const onError = (error: Error) => finish(error);
    function finish(error: Error | null) {
      clearTimeout(timer);
      socket.off("data", onData);
      socket.off("error", onError);
      if (error) reject(error);
      else resolve();
    }
    socket.on("data", onData);
    socket.on("error", onError);
  });
}

function once(socket: tls.TLSSocket, event: "secureConnect"): Promise<void> {
  return new Promise((resolve, reject) => {
    socket.once(event, () => resolve());
    socket.once("error", reject);
  });
}
