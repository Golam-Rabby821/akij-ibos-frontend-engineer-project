type QueryValue = string | number | boolean | undefined;

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error("Supabase environment variables are missing.");
  }

  return {
    restUrl: `${url.replace(/\/$/, "")}/rest/v1`,
    serviceRoleKey,
  };
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const { restUrl } = getSupabaseConfig();
  const url = new URL(`${restUrl}/${path}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  const payload = text ? (JSON.parse(text) as T | { message?: string; error?: string }) : null;

  if (!response.ok) {
    const message =
      payload && typeof payload === "object"
        ? ("message" in payload && payload.message) ||
          ("error" in payload && payload.error) ||
          "Supabase request failed."
        : "Supabase request failed.";

    if (
      typeof message === "string" &&
      (message.includes("relation") || message.includes("schema cache"))
    ) {
      throw new Error(
        "Supabase schema is not initialized. Run the SQL in supabase/schema.sql first.",
      );
    }

    throw new Error(typeof message === "string" ? message : "Supabase request failed.");
  }

  return payload as T;
}

async function supabaseRequest<T>(
  path: string,
  init: RequestInit & {
    query?: Record<string, QueryValue>;
    prefer?: string[];
  } = {},
) {
  const { serviceRoleKey } = getSupabaseConfig();
  const url = buildUrl(path, init.query);
  const headers = new Headers(init.headers);

  headers.set("apikey", serviceRoleKey);
  headers.set("Authorization", `Bearer ${serviceRoleKey}`);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (init.prefer?.length) {
    headers.set("Prefer", init.prefer.join(","));
  }

  const response = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  });

  return parseResponse<T>(response);
}

export function buildInFilter(values: string[]) {
  return `in.(${values.map((value) => `"${value.replace(/"/g, '\\"')}"`).join(",")})`;
}

export async function selectRows<T>(
  table: string,
  query: Record<string, QueryValue> = {},
): Promise<T[]> {
  return supabaseRequest<T[]>(table, {
    method: "GET",
    query,
  });
}

export async function insertRows<T>(
  table: string,
  rows: object[],
  options: {
    onConflict?: string;
    upsert?: boolean;
    returning?: "representation" | "minimal";
  } = {},
): Promise<T[]> {
  return supabaseRequest<T[]>(table, {
    method: "POST",
    body: JSON.stringify(rows),
    query: options.onConflict ? { on_conflict: options.onConflict } : undefined,
    prefer: [
      options.upsert ? "resolution=merge-duplicates" : undefined,
      `return=${options.returning ?? "representation"}`,
    ].filter(Boolean) as string[],
  });
}

export async function updateRows<T>(
  table: string,
  patch: object,
  query: Record<string, QueryValue>,
  returning: "representation" | "minimal" = "representation",
): Promise<T[]> {
  return supabaseRequest<T[]>(table, {
    method: "PATCH",
    body: JSON.stringify(patch),
    query,
    prefer: [`return=${returning}`],
  });
}

export async function deleteRows<T>(
  table: string,
  query: Record<string, QueryValue>,
  returning: "representation" | "minimal" = "representation",
): Promise<T[]> {
  return supabaseRequest<T[]>(table, {
    method: "DELETE",
    query,
    prefer: [`return=${returning}`],
  });
}
