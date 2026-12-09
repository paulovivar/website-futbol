import type { RichText as RichTextValue } from "@azogues/domain";

/**
 * Renderizador mínimo del texto enriquecido del CMS. Hoy solo hay párrafos;
 * cuando Payload entregue su formato (Lexical) se amplía aquí y en ningún otro sitio.
 */
export function RichText({ value, className }: { value: RichTextValue; className?: string }) {
  return (
    <div className={className}>
      {value.root.children.map((node, i) =>
        node.type === "paragraph" && node.text ? <p key={i}>{node.text}</p> : null,
      )}
    </div>
  );
}
