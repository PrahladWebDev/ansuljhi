import MapTable from "@/components/MapTable";
import { listCases } from "@/lib/cases";
export const dynamic = "force-dynamic";
export const metadata = { title: "Map of every file", description: "See where each mystery happened, on a map of the world and a map of India.", alternates: { canonical: "/map" } };
export default async function MapPage({ searchParams }) {
  const { file } = await searchParams;
  const files = (await listCases()).filter((c) => c.map).map(({ slug, title, category, status, place, country, map, images }) => ({
    slug, title, category, status, country, map, where: place.includes(country) ? place : `${place}, ${country}`, photo: images?.find((i) => i.file)?.file || "",
  }));
  return (
    <div className="map-page">
      <div className="map-head"><h1 className="title">Where it happened</h1><p>Each pin marks the place most closely tied to a file. The maps show coastlines only, without borders.</p></div>
      <MapTable files={files} first={typeof file === "string" ? file : ""} />
    </div>
  );
}
