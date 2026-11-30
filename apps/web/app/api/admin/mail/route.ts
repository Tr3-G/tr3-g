import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { sendCustomEmail } from "@/lib/brevo"
import { getSystemConfig, setSystemConfig, logAudit } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  try {
    const senderName = await getSystemConfig(
      "mail_sender_name",
      process.env.BREVO_SENDER_NAME || "TR3-G Innovations Limited"
    )
    const senderEmail = await getSystemConfig(
      "mail_sender_email",
      process.env.BREVO_SENDER_EMAIL || "careers@tr3-g.com.ng"
    )

    return NextResponse.json({
      senderName,
      senderEmail,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to load sender configuration" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const isAdmin = user.role === "admin" || (user.role as string) === "superadmin"
  if (!isAdmin && !user.permissions?.update) {
    return NextResponse.json(
      { error: "Access denied. Admin update permissions required." },
      { status: 403 }
    )
  }

  try {
    const body = await request.json()
    const { senderName, senderEmail } = body || {}

    if (senderName && typeof senderName === "string" && senderName.trim()) {
      await setSystemConfig("mail_sender_name", senderName.trim(), "Default outgoing email sender display name", user.full_name || user.username)
    }

    if (senderEmail && typeof senderEmail === "string" && senderEmail.trim()) {
      await setSystemConfig("mail_sender_email", senderEmail.trim(), "Default outgoing email sender address", user.full_name || user.username)
    }

    try {
      await logAudit({
        actor_id: user.id || user.username,
        actor_name: user.full_name || user.username,
        actor_role: user.role,
        action: "UPDATE",
        resource: "mail_sender_config",
        details: `Updated outgoing sender details: "${senderName}" <${senderEmail}>`,
        status: "success",
      })
    } catch {}

    return NextResponse.json({
      success: true,
      senderName: senderName?.trim(),
      senderEmail: senderEmail?.trim(),
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update sender details" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { toEmail, toName, subject, message, category, senderName, senderEmail, saveAsDefault } = body || {}

    if (!toEmail || typeof toEmail !== "string" || !toEmail.includes("@")) {
      return NextResponse.json({ error: "A valid recipient email is required" }, { status: 400 })
    }

    if (!subject || typeof subject !== "string" || !subject.trim()) {
      return NextResponse.json({ error: "Email subject is required" }, { status: 400 })
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "Email message body is required" }, { status: 400 })
    }

    // Resolve sender details with fallback to DB / env
    const effectiveSenderName =
      (senderName && senderName.trim()) ||
      (await getSystemConfig("mail_sender_name", process.env.BREVO_SENDER_NAME || "TR3-G Innovations Limited"))
    const effectiveSenderEmail =
      (senderEmail && senderEmail.trim()) ||
      (await getSystemConfig("mail_sender_email", process.env.BREVO_SENDER_EMAIL || "careers@tr3-g.com.ng"))

    if (saveAsDefault && effectiveSenderName && effectiveSenderEmail) {
      await setSystemConfig("mail_sender_name", effectiveSenderName, "Default outgoing sender name", user.full_name || user.username)
      await setSystemConfig("mail_sender_email", effectiveSenderEmail, "Default outgoing sender email", user.full_name || user.username)
    }

    const result = await sendCustomEmail({
      toEmail: toEmail.trim(),
      toName: toName ? String(toName).trim() : undefined,
      subject: subject.trim(),
      message: message.trim(),
      category,
      senderName: effectiveSenderName,
      senderEmail: effectiveSenderEmail,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to dispatch email" },
        { status: 500 }
      )
    }

    try {
      await logAudit({
        actor_id: user.id || user.username,
        actor_name: user.full_name || user.username,
        actor_role: user.role,
        action: "SEND_EMAIL",
        resource: "mail",
        resource_id: result.messageId || toEmail.trim(),
        details: `Dispatched email to ${toEmail.trim()} from "${effectiveSenderName}" <${effectiveSenderEmail}> (Subject: ${subject.trim()})`,
        status: "success",
      })
    } catch {}

    return NextResponse.json({
      success: true,
      messageId: result.messageId,
      dispatchedTo: toEmail.trim(),
      senderName: effectiveSenderName,
      senderEmail: effectiveSenderEmail,
    })
  } catch (error: any) {
    console.error("Email dispatch error:", error)
    return NextResponse.json({ error: error.message || "Email dispatch failed" }, { status: 500 })
  }
}
