
const clean = (v: string | undefined) => {
  if (!v?.trim()) {
    throw new Error('Missing required environment variable');
  }

  return v.trim().replace(/\/+$/, '');
};

export const env = {
  apiUrl: clean(process.env.NEXT_PUBLIC_API_URL),

  socketUrl: clean(process.env.NEXT_PUBLIC_SOCKET_URL),

  serverApiUrl: clean(process.env.NEXT_PUBLIC_API_URL),
};

export const docsUrl = `${env.socketUrl}/api-docs`;
