import type { PageBlock } from "@azogues/domain";
import { formatPrice } from "@/lib/format";

/**
 * «Cómo llegar» sin incrustar un mapa: un iframe de mapas pesa cientos de KB
 * y carga cookies de terceros (requisitos: peso de página y LOPDP). Se enlaza
 * a OpenStreetMap y a Google Maps, que el visitante abre si lo necesita.
 */
function MapLinks({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const osm = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const link = "inline-flex min-h-11 items-center bg-ink px-4 font-display text-sm font-bold uppercase text-white no-underline hover:bg-brand";
  return (
    <div className="my-6 border-l-4 border-accent bg-white p-4">
      <p className="font-display text-lg font-bold uppercase">{label}</p>
      <p className="mt-3 flex flex-wrap gap-3">
        <a href={directions} target="_blank" rel="noopener noreferrer" className={link}>
          Cómo llegar<span className="sr-only"> a {label} (se abre en una ventana nueva)</span>
        </a>
        <a href={osm} target="_blank" rel="noopener noreferrer" className={link}>
          Ver mapa<span className="sr-only"> de {label} (se abre en una ventana nueva)</span>
        </a>
      </p>
    </div>
  );
}

/** Pinta los bloques de una página editable (cms.pages). Un tipo nuevo se añade aquí y en PageBlock. */
export function PageBlocks({ blocks }: { blocks: PageBlock[] }) {
  return (
    <div className="prose-club max-w-3xl">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "text":
            return <p key={i}>{block.text}</p>;
          case "heading":
            return (
              <h2 key={i} className="mt-8 font-display text-2xl font-bold uppercase leading-tight">
                {block.text}
              </h2>
            );
          case "list":
            return (
              <ul key={i} className="list-disc pl-6">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          case "map":
            return <MapLinks key={i} lat={block.lat} lng={block.lng} label={block.label || "Ubicación"} />;
          case "prices":
            return (
              <table key={i} className="my-6 w-full max-w-md bg-white text-left">
                <caption className="sr-only">Precios de entradas</caption>
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="px-4 py-2 font-display uppercase">
                      Localidad
                    </th>
                    <th scope="col" className="px-4 py-2 text-right font-display uppercase">
                      Precio
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {block.items.map((item) => (
                    <tr key={item.localidad} className="border-b border-line">
                      <th scope="row" className="px-4 py-3 font-semibold">
                        {item.localidad}
                      </th>
                      <td className="px-4 py-3 text-right tabular-nums">{formatPrice(Number(item.precio))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
        }
      })}
    </div>
  );
}
