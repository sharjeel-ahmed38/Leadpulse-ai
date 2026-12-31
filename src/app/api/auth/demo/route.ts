import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { ACTIVE_WORKSPACE_COOKIE } from "@/lib/workspaces/server";

const DEMO_WORKSPACE_SLUG = "apex-dental-aesthetics";
const DEMO_BOT_SLUG = "apex-dental";

export async function POST() {
  try {
    const demoEmail = process.env.DEMO_USER_EMAIL;
    const demoPassword = process.env.DEMO_USER_PASSWORD;

    if (!demoEmail || !demoPassword) {
      return NextResponse.json(
        {
          error:
            "Demo credentials are not configured. Set DEMO_USER_EMAIL and DEMO_USER_PASSWORD in .env.local.",
        },
        { status: 500 }
      );
    }

    const admin = createAdminClient();

    // 1. Ensure demo user exists and is email-confirmed
    let demoUserId: string | null = null;
    const { data: usersPage, error: listErr } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });

    if (listErr) {
      return NextResponse.json(
        { error: `Unable to inspect auth users: ${listErr.message}` },
        { status: 500 }
      );
    }

    const existingUser = usersPage.users.find(
      (u: { email?: string }) =>
        u.email?.toLowerCase() === demoEmail.toLowerCase()
    );

    if (existingUser) {
      demoUserId = existingUser.id;
      await admin.auth.admin.updateUserById(existingUser.id, {
        password: demoPassword,
        email_confirm: true,
        user_metadata: {
          ...existingUser.user_metadata,
          full_name: "Dr. Elena Vance",
        },
      });
    } else {
      const { data: createdUser, error: createUserErr } =
        await admin.auth.admin.createUser({
          email: demoEmail,
          password: demoPassword,
          email_confirm: true,
          user_metadata: {
            full_name: "Dr. Elena Vance",
            workspace_name: "Apex Dental & Aesthetics",
          },
        });

      if (createUserErr || !createdUser.user) {
        return NextResponse.json(
          {
            error: `Failed to create demo user: ${createUserErr?.message ?? "Unknown error"}`,
          },
          { status: 500 }
        );
      }
      demoUserId = createdUser.user.id;
    }

    // 2. Idempotently seed Apex Dental & Aesthetics workspace
    let { data: workspace } = await admin
      .from("workspaces")
      .select("*")
      .eq("slug", DEMO_WORKSPACE_SLUG)
      .maybeSingle();

    if (!workspace) {
      const { data: insertedWorkspace, error: wsErr } = await admin
        .from("workspaces")
        .insert({
          name: "Apex Dental & Aesthetics",
          slug: DEMO_WORKSPACE_SLUG,
          plan: "pro",
          created_by: demoUserId,
        })
        .select("*")
        .single();

      if (wsErr || !insertedWorkspace) {
        return NextResponse.json(
          {
            error: `Failed to seed demo workspace (ensure supabase/schema.sql has been applied): ${wsErr?.message ?? "Unknown error"}`,
          },
          { status: 500 }
        );
      }
      workspace = insertedWorkspace;
    }

    // 3. Ensure owner membership
    await admin.from("workspace_members").upsert(
      {
        workspace_id: workspace.id,
        user_id: demoUserId,
        role: "owner",
      },
      { onConflict: "workspace_id,user_id" }
    );

    // 4. Idempotently seed primary bot (apex-dental)
    let { data: bot } = await admin
      .from("bots")
      .select("*")
      .eq("slug", DEMO_BOT_SLUG)
      .maybeSingle();

    if (!bot) {
      const { data: insertedBot, error: botErr } = await admin
        .from("bots")
        .insert({
          workspace_id: workspace.id,
          name: "Apex Dental Concierge",
          slug: DEMO_BOT_SLUG,
          website_url: "https://apexdental.example.com",
          status: "active",
          brand_color: "#0F172A",
          welcome_message:
            "Welcome to Apex Dental & Aesthetics. Ask about porcelain veneers, Invisalign pricing, or book a consultation.",
          system_prompt:
            "You are the AI patient concierge for Apex Dental & Aesthetics. Answer clinical service, insurance, and pricing questions using verified practice documentation. Qualify new patients politely and offer consultation slots Monday through Friday between 09:00 and 17:00.",
          lead_capture_enabled: true,
          booking_enabled: true,
          handoff_enabled: true,
          widget_position: "bottom-right",
        })
        .select("*")
        .single();

      if (botErr || !insertedBot) {
        return NextResponse.json(
          { error: `Failed to seed demo bot: ${botErr?.message ?? "Unknown error"}` },
          { status: 500 }
        );
      }
      bot = insertedBot;
    }

    // 5. Idempotently seed Mon-Fri 09:00-17:00 availability rules
    const weekdayRules = [1, 2, 3, 4, 5].map((dayOfWeek) => ({
      workspace_id: workspace.id,
      day_of_week: dayOfWeek,
      start_time: "09:00:00",
      end_time: "17:00:00",
      timezone: "America/New_York",
      slot_duration_minutes: 30,
      is_active: true,
    }));

    await admin
      .from("availability_rules")
      .upsert(weekdayRules, { onConflict: "workspace_id,day_of_week" });

    // 6. Seed realistic sample overview records if empty
    const { count: existingLeadCount } = await admin
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", workspace.id);

    if ((existingLeadCount ?? 0) === 0) {
      const now = Date.now();
      const { data: convRows } = await admin
        .from("conversations")
        .insert([
          {
            workspace_id: workspace.id,
            bot_id: bot.id,
            visitor_id: "vis_claire_901",
            visitor_name: "Claire Bennett",
            visitor_email: "claire.bennett@example.com",
            status: "resolved",
            last_message_at: new Date(now - 22 * 60 * 1000).toISOString(),
          },
          {
            workspace_id: workspace.id,
            bot_id: bot.id,
            visitor_id: "vis_marcus_442",
            visitor_name: "Marcus Chen",
            visitor_email: "m.chen@northstarhealth.io",
            status: "human_requested",
            last_message_at: new Date(now - 8 * 60 * 1000).toISOString(),
          },
          {
            workspace_id: workspace.id,
            bot_id: bot.id,
            visitor_id: "vis_sofia_719",
            visitor_name: "Sofia Alvarez",
            visitor_email: "sofia.alvarez@example.com",
            status: "bot",
            last_message_at: new Date(now - 3 * 60 * 1000).toISOString(),
          },
        ])
        .select("*");

      const conv1 = convRows?.[0];
      const conv2 = convRows?.[1];
      const conv3 = convRows?.[2];

      if (conv1 && conv2) {
        await admin.from("messages").insert([
          {
            workspace_id: workspace.id,
            conversation_id: conv1.id,
            sender_type: "visitor",
            content: "Do you offer Invisalign consultations and accept Delta Dental PPO?",
            citations: [],
          },
          {
            workspace_id: workspace.id,
            conversation_id: conv1.id,
            sender_type: "bot",
            content:
              "Yes, we offer complimentary 3D iTero Invisalign scans and accept Delta Dental PPO. Would you like to reserve a 30-minute consultation this week?",
            citations: [{ title: "Insurance & Invisalign Guide", url: "https://apexdental.example.com/invisalign" }],
          },
          {
            workspace_id: workspace.id,
            conversation_id: conv2.id,
            sender_type: "visitor",
            content: "Looking to schedule porcelain veneer treatment for 6 upper teeth before May.",
            citations: [],
          },
        ]);
      }

      const { data: leadRows } = await admin
        .from("leads")
        .insert([
          {
            workspace_id: workspace.id,
            bot_id: bot.id,
            conversation_id: conv1?.id ?? null,
            name: "Claire Bennett",
            email: "claire.bennett@example.com",
            company: "Self-Pay / Delta PPO",
            intent: "Invisalign Consultation",
            score: 94,
            stage: "booked",
          },
          {
            workspace_id: workspace.id,
            bot_id: bot.id,
            conversation_id: conv2?.id ?? null,
            name: "Marcus Chen",
            email: "m.chen@northstarhealth.io",
            company: "Northstar Health",
            intent: "Porcelain Veneers (6 units)",
            score: 88,
            stage: "qualified",
          },
          {
            workspace_id: workspace.id,
            bot_id: bot.id,
            conversation_id: conv3?.id ?? null,
            name: "Sofia Alvarez",
            email: "sofia.alvarez@example.com",
            company: "Individual",
            intent: "Teeth Whitening & Hygiene",
            score: 72,
            stage: "contacted",
          },
        ])
        .select("*");

      const tomorrow = new Date(now + 24 * 60 * 60 * 1000);
      tomorrow.setUTCHours(14, 0, 0, 0);
      const tomorrowEnd = new Date(tomorrow.getTime() + 30 * 60 * 1000);

      const dayAfter = new Date(now + 48 * 60 * 60 * 1000);
      dayAfter.setUTCHours(15, 30, 0, 0);
      const dayAfterEnd = new Date(dayAfter.getTime() + 30 * 60 * 1000);

      await admin.from("bookings").insert([
        {
          workspace_id: workspace.id,
          bot_id: bot.id,
          lead_id: leadRows?.[0]?.id ?? null,
          conversation_id: conv1?.id ?? null,
          attendee_name: "Claire Bennett",
          attendee_email: "claire.bennett@example.com",
          attendee_notes: "3D iTero Invisalign scan + Delta Dental PPO verification",
          scheduled_start: tomorrow.toISOString(),
          scheduled_end: tomorrowEnd.toISOString(),
          status: "confirmed",
        },
        {
          workspace_id: workspace.id,
          bot_id: bot.id,
          lead_id: leadRows?.[1]?.id ?? null,
          conversation_id: conv2?.id ?? null,
          attendee_name: "Marcus Chen",
          attendee_email: "m.chen@northstarhealth.io",
          attendee_notes: "Cosmetic veneer shade & timeline review",
          scheduled_start: dayAfter.toISOString(),
          scheduled_end: dayAfterEnd.toISOString(),
          status: "confirmed",
        },
      ]);

      await admin.from("documents").insert([
        {
          workspace_id: workspace.id,
          bot_id: bot.id,
          title: "Services, Pricing & Insurance Guide",
          source_type: "url",
          source_url: "https://apexdental.example.com/services",
          status: "ready",
          metadata: { chunks: 18 },
        },
      ]);
    }

    // 7. Sign in with SSR client so auth session cookies are attached
    const supabase = await createClient();
    const { error: signInErr } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword,
    });

    if (signInErr) {
      return NextResponse.json(
        { error: `Demo sign-in failed: ${signInErr.message}` },
        { status: 500 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      workspaceId: workspace.id,
      redirectTo: "/dashboard",
    });

    response.cookies.set(ACTIVE_WORKSPACE_COOKIE, workspace.id, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to initialize demo session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
