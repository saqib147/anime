import { NextResponse } from 'next/server';
import { ANIME } from "@consumet/extensions";

const zoro = new ANIME.Zoro();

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
    
    // Use consumet to fetch episode sources
    const data = await zoro.fetchEpisodeSources(cleanId, server);
    
    // Map consumet response to expected format
    const responseData = {
      sources: data.sources,
      tracks: data.subtitles,
      intro: data.intro,
      outro: data.outro,
      title: "Episode" 
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("Failed to get episode sources:", error);
    return NextResponse.json({ error: "Failed to fetch episode sources" }, { status: 500 });
  }
}
