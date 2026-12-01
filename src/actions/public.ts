"use server";

import { prisma } from "@lib/prisma";
import { getCurrentUser } from "@lib/user-session";
import { after } from "next/server";
import { bookingReceivedEmail, emailConfigured, messageReceivedEmail, newsletterWelcomeEmail, sendEmail, staffAlertEmail } from "@lib/email";
import { rateLimit } from "@lib/rate-limit";
import { guard } from "@lib/safe-action";
import { fieldErrors, messageSchema, reservationSchema, type FormState } from "@lib/validation";

const toObj = (fd: FormData) => Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)]));

async function submitReservationUnsafe(_: FormState, fd: FormData): Promise<FormState> {
  const values = toObj(fd);
  if (values.company) return { ok: true, message: "Thanks!" }; // honeypot: silently drop bots

  const parsed = reservationSchema.safeParse(values);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), values };

  if (!(await rateLimit("reserve"))) return { ok: false, message: "Too many requests. Please call us instead.", values };
  const r = parsed.data;
  const user = await getCurrentUser();
  // signed-in guests: carry their saved dietary needs onto every booking for the kitchen
  const diet = user?.dietaryNotes?.trim();
  const notes = diet && !r.notes.toLowerCase().includes(diet.toLowerCase()) ? [r.notes, `Dietary: ${diet}`].filter(Boolean).join(" | ") : r.notes;
  const email = r.email || user?.email || "";
  const booking = await prisma.reservation.create({ data: { ...r, email, notes, userId: user?.id ?? null } });
  // emails go out after the response is sent, so a slow or failing provider never delays or breaks the form
  after(async () => {
    await Promise.all([
      email && sendEmail(await bookingReceivedEmail({ ...booking, notes })),
      sendEmail(await staffAlertEmail(`New reservation: ${r.name}, ${r.guests} guests`, {
        Name: r.name, Phone: r.phone, Email: email || "-", Date: r.date, Time: r.time, Guests: r.guests, Seating: r.seating, Notes: notes || "-",
      })),
    ]);
  });
  return { ok: true, message: `Thanks ${r.name.split(" ")[0]}! We've received your request for ${r.guests} on ${r.date} at ${r.time}. We'll call or message ${r.phone} to confirm.${email && emailConfigured() ? ` A copy is on its way to ${email}.` : ""}${user ? " You can see it under My account." : ""}` };
}

async function submitMessageUnsafe(_: FormState, fd: FormData): Promise<FormState> {
  const values = toObj(fd);
  if (values.company) return { ok: true, message: "Thanks!" };

  const parsed = messageSchema.safeParse(values);
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), values };

  if (!(await rateLimit("contact"))) return { ok: false, message: "Too many messages. Please try again later.", values };
  const m = parsed.data;
  await prisma.message.create({ data: m });
  after(async () => {
    await Promise.all([
      m.email && sendEmail(await messageReceivedEmail({ ...m, email: m.email })),
      sendEmail(await staffAlertEmail(`New message from ${m.name}`, { Name: m.name, Phone: m.phone || "-", Email: m.email || "-", Subject: m.subject || "-", Message: m.body })),
    ]);
  });
  return { ok: true, message: "Thanks for your message. We'll get back to you soon." };
}

async function subscribeNewsletterUnsafe(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("company")) return { ok: true, message: "You're on the list!" }; // honeypot
  const email = String(fd.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Please enter a valid email address." };
  if (!(await rateLimit("contact"))) return { ok: false, message: "Too many requests. Please try again later." };
  // one welcome email per address: repeat signups are accepted quietly
  const already = await prisma.message.findFirst({ where: { email, subject: "Newsletter signup" }, select: { id: true } });
  if (!already) {
    await prisma.message.create({ data: { name: "Newsletter subscriber", email, subject: "Newsletter signup", body: "Subscribed from the homepage." } });
    after(async () => void (await sendEmail(await newsletterWelcomeEmail(email))));
  }
  return { ok: true, message: emailConfigured() ? "You're on the list. Check your inbox for a welcome email." : "You're on the list. See you soon." };
}

/* ---------- exported actions ----------
 * Each form action runs through guard(), so an unexpected failure shows a friendly message
 * in the form (and keeps what was typed) instead of the error page.
 */
export async function submitReservation(prev: FormState, fd: FormData): Promise<FormState> {
  return guard("submitReservation", () => submitReservationUnsafe(prev, fd), { ok: false, message: "Sorry, we couldn't save your booking just now. Please try again in a minute, or call or WhatsApp us to book.", values: toObj(fd) });
}

export async function submitMessage(prev: FormState, fd: FormData): Promise<FormState> {
  return guard("submitMessage", () => submitMessageUnsafe(prev, fd), { ok: false, message: "Sorry, your message didn't send. Please try again in a minute, or reach us on WhatsApp.", values: toObj(fd) });
}

export async function subscribeNewsletter(prev: FormState, fd: FormData): Promise<FormState> {
  return guard("subscribeNewsletter", () => subscribeNewsletterUnsafe(prev, fd), { ok: false, message: "Couldn't sign you up just now. Please try again in a minute." });
}
