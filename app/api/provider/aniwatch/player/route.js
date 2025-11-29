import { NextResponse } from 'next/server';
import { HiAnime } from 'aniwatch';

const hianime = new HiAnime.Scraper();

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  const server = searchParams.get('server');
  const category = searchParams.get('category'); // This will be passed as "type" to aniwatch

  if (!id || !server || !category) {
    return NextResponse.json({ error: 'Missing query parameters' }, { status: 400 });
  }

  let cleanId = id;
  if (id.startsWith('http')) {
    try {
      const urlObj = new URL(id);
      // Extract "tower-of-god-866" from "/watch/tower-of-god-866"
      const pathParts = urlObj.pathname.split('/');
      const slug = pathParts[pathParts.length - 1];
      const ep = urlObj.searchParams.get('ep');
      if (slug && ep) {
        cleanId = `${slug}?ep=${ep}`;
      }
    } catch (e) {
      console.error("Failed to parse ID URL:", e);
    }
  }

  try {
    console.log(`Fetching episode sources for ID: ${cleanId} (original: ${id}), Server: ${server}, Category: ${category}`);
    const data = await hianime.getEpisodeSources(cleanId, server, category); // category = type
    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to get episode sources:", error);
    return NextResponse.json({ error: "Failed to fetch episode sources" }, { status: 500 });
  }
}
