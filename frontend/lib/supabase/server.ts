import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
          cookiesToSet: Array<{
            name: string;
            value: string;
            options?: Record<string, unknown>;
          }>,
        ) {
          try {
            for (const { name, value, options } of cookiesToSet as Array<{
              name: string;
              value: string;
              options?: Parameters<typeof cookieStore.set>[2];
            }>) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server components cannot always mutate cookies.
          }
        },
      },
    },
  );
}
