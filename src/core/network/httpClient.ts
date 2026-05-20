import { secureStorage } from '../security';

export interface HttpRequest {
  path: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export interface HttpResponse<T> {
  status: number;
  data: T;
}

export class HttpError extends Error {
  constructor(public status: number, message: string, public body?: unknown) {
    super(message);
    this.name = 'HttpError';
  }
}

const BASE_URL = 'https://api.aeonbank.example';
const DEFAULT_TIMEOUT_MS = 15000;

const SSL_PINS: string[] = [];

function assertHttps(url: string): void {
  if (!url.startsWith('https://')) {
    throw new HttpError(0, `Refusing non-HTTPS request: ${url}`);
  }
}

async function buildHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...extra,
  };
  try {
    const session = await secureStorage.getSession();
    if (session) {
      headers['Authorization'] = `Bearer ${session.token}`;
    }
  } catch {
  }
  return headers;
}

async function pinnedFetch(url: string, init: RequestInit): Promise<Response> {
  const mod = require('react-native-ssl-pinning') as {
    fetch: (
      url: string,
      options: {
        method?: string;
        headers?: Record<string, string>;
        body?: string;
        sslPinning: { certs?: string[]; pins?: string[] };
        timeoutInterval?: number;
      },
    ) => Promise<{ status: number; bodyString: string; headers: Record<string, string> }>;
  };

  const result = await mod.fetch(url, {
    method: init.method,
    headers: init.headers as Record<string, string>,
    body: init.body as string | undefined,
    sslPinning: { pins: SSL_PINS },
    timeoutInterval: DEFAULT_TIMEOUT_MS,
  });

  return new Response(result.bodyString, {
    status: result.status,
    headers: result.headers,
  });
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new HttpError(0, `Request timed out after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

export async function httpRequest<T>(req: HttpRequest): Promise<HttpResponse<T>> {
  const url = `${BASE_URL}${req.path}`;
  assertHttps(url);

  const headers = await buildHeaders(req.headers);
  const init: RequestInit = {
    method: req.method ?? 'GET',
    headers,
    body: req.body === undefined ? undefined : JSON.stringify(req.body),
  };

  const fetcher = SSL_PINS.length > 0 ? pinnedFetch(url, init) : fetch(url, init);
  const res = await withTimeout(fetcher, req.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  const text = await res.text();
  let parsed: unknown = null;
  if (text.length > 0) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!res.ok) {
    throw new HttpError(res.status, `HTTP ${res.status} for ${req.path}`, parsed);
  }

  return { status: res.status, data: parsed as T };
}
