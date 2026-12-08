"use client";
import { PICS } from "@/lib/generated/tetris";
import { useSite } from "./Providers";

/* Rij foto's in pilvorm. Een klik opent de foto groot. */
export function Pills({ ids }: { ids: string[] }) {
  const { openPic } = useSite();
  return (
    <div className="pills">
      {ids.map((id) => {
        const alt = PICS.find((p) => p[0] === id)?.[1] ?? "";
        return (
          <button key={id} type="button" aria-label={`Vergroot: ${alt}`} onClick={() => openPic(id)}>
            <img src={`/media/${id}.jpg`} alt={alt} loading="lazy" />
          </button>
        );
      })}
    </div>
  );
}
