import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  throw new Error("Missing Supabase env vars for seeding.");
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const seededUsers = [
  { email: "user1@example.com", password: "password123" },
  { email: "user2@example.com", password: "password123" },
];

for (const user of seededUsers) {
  const { data, error } = await supabase.auth.admin.createUser({
    email: user.email,
    password: user.password,
    email_confirm: true,
  });

  if (error && !error.message.toLowerCase().includes("already")) {
    throw error;
  }

  if (data?.user) {
    const { error: profileError } = await supabase.from("profiles").upsert({
      id: data.user.id,
      email: user.email,
    });
    if (profileError) throw profileError;
  }
}

const { data: usersResult, error: usersError } = await supabase.auth.admin.listUsers();
if (usersError) throw usersError;

const profileRows = (usersResult.users ?? [])
  .filter((user) => Boolean(user.email))
  .map((user) => ({ id: user.id, email: user.email }));

if (profileRows.length) {
  const { error: backfillError } = await supabase.from("profiles").upsert(profileRows);
  if (backfillError) throw backfillError;
}

console.log("Seeded users:", seededUsers.map((u) => u.email).join(", "));
