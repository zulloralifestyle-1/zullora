import { handler, limit, ok, requireAdmin } from "@/lib/api";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { audit } from "@/lib/audit";
import { getSettings } from "@/lib/settings";
import { sendTestEmail } from "@/lib/email/mailer";

/** POST /api/admin/settings/test-email — sends one test email to the admin notification address and reports the real result. */
export const POST = handler(async (req) => {
  const admin = await requireAdmin(PERMISSIONS.SETTINGS_WRITE);
  limit(req, "test-email", 5, 60_000);
  const to = process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || (await getSettings()).contactEmail;
  const { result, error } = await sendTestEmail(to);
  await audit(admin.id, "settings.test_email", "settings", null, { result });
  return ok({ result, error, to });
});
