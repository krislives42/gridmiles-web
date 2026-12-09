// src/app/api/indexnow/route.ts
import { NextResponse } from 'next/server';

const SITE_HOST = 'www.gridmiles.co.uk';
const BASE_URL = `https://${SITE_HOST}`;

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const key = process.env.INDEXNOW_KEY;
  if (!key) {
    return NextResponse.json({ error: 'Missing INDEXNOW_KEY' }, { status: 500 });
  }

  // Optional: accept specific URLs in JSON body, otherwise pull all from sitemap.xml
  let urlList: string[] = [];
  try {
    const body = await request.json();
    if (Array.isArray(body?.urls) && body.urls.length > 0) {
      urlList = body.urls;
    }
  } catch {
    // No JSON body provided; fall back to sitemap
  }

  if (urlList.length === 0) {
    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    const xml = await sitemapRes.text();
    const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)];
    urlList = matches.map((m) => m[1]);
  }

  const indexNowRes = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: SITE_HOST,
      key,
      keyLocation: `${BASE_URL}/${key}.txt`,
      urlList,
    }),
  });

  if (!indexNowRes.ok) {
    const errorText = await indexNowRes.text();
    return NextResponse.json(
      { error: 'IndexNow submission failed', details: errorText },
      { status: indexNowRes.status }
    );
  }

  return NextResponse.json({
    submitted: urlList.length,
    status: indexNowRes.status, // 200 or 202 = accepted
  });
}
