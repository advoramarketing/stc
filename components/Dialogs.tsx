"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { fullVideo, poster, vid } from "@/lib/data";
import { PERSONS, cakeName, euro } from "@/lib/settings";
import { PICS } from "@/lib/generated/tetris";
import { Icon } from "./Icon";
import { cartCount, split, useSite } from "./Providers";

function Modal({ open, onClose, children, ...rest }: { open: boolean; onClose: () => void } & React.DialogHTMLAttributes<HTMLDialogElement>) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} {...rest}>
      <button className="x" type="button" aria-label="Sluiten" onClick={onClose}>
        <Icon name="close" />
      </button>
      {children}
    </dialog>
  );
}

/* Video die zeker stopt en niets meer laadt als het venster dichtgaat. */
function Clip({ play, src, ...rest }: { play: boolean; src: string } & React.VideoHTMLAttributes<HTMLVideoElement>) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    v.src = src;
    if (play) v.play().catch(() => {});
    return () => {
      v.pause();
      v.removeAttribute("src");
      v.load();
    };
  }, [play, src]);
  return <video ref={ref} playsInline {...rest} />;
}

/* De regels van het mandje, in het zijvenster en op de bestelpagina. */
export function CartLines() {
  const { cart, change, settings } = useSite();
  return (
    <div className="lines">
      {Object.entries(cart).map(([k, q]) => {
        const [id, p] = split(k),
          n = cakeName(settings, id);
        return (
          <div className="ln" key={k}>
            <img src={`/media/h-${id}.jpg`} alt="" />
            <span>
              <strong>{n}</strong>
              <small>{p} personen</small>
            </span>
            <span className="e">{euro(q * settings.taartPrijzen[+p])}</span>
            <span className="qty">
              <button type="button" aria-label={`${n}, één minder`} onClick={() => change(k, -1)}>
                <Icon name="min" />
              </button>
              <span>{q}</span>
              <button type="button" aria-label={`${n}, één meer`} onClick={() => change(k, 1)}>
                <Icon name="plus" />
              </button>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Pick() {
  const { cake, openCake, add, openMand, calm, settings } = useSite();
  const prijs = settings.taartPrijzen;
  const [size, setSize] = useState(6);
  const [qty, setQty] = useState(1);
  useEffect(() => {
    if (cake) {
      setSize(cake.size);
      setQty(1);
    }
  }, [cake]);
  const id = cake?.id;
  return (
    <Modal id="pick" aria-labelledby="pk-n" open={!!cake} onClose={() => openCake(null)}>
      {id && (
        <div className="g">
          <Clip key={id} play={!calm} muted loop aria-hidden="true" poster={`/media/g-${id}.jpg`} src={`/media/taart-${id}.mp4`} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              openCake(null);
              add(id, size, qty);
              openMand(`${cakeName(settings, id)} voor ${size} personen zit in je mandje.`);
            }}
          >
            <h2 id="pk-n">{cakeName(settings, id)}</h2>
            <fieldset>
              <legend>Voor hoeveel personen?</legend>
              <div style={{ display: "grid", gap: 8 }}>
                {PERSONS.map((p) => (
                  <label className="opt" key={p}>
                    <input type="radio" name="size" value={p} checked={size === p} onChange={() => setSize(p)} />
                    <span>{p} personen</span>
                    <span>{euro(prijs[p])}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="q">
              <span>Aantal taarten</span>
              <span className="qty">
                <button type="button" aria-label="Eén minder" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  <Icon name="min" />
                </button>
                <span aria-live="polite">{qty}</span>
                <button type="button" aria-label="Eén meer" onClick={() => setQty((q) => Math.min(20, q + 1))}>
                  <Icon name="plus" />
                </button>
              </span>
            </div>
            <button className="btn">In mandje, {euro(prijs[size] * qty)}</button>
          </form>
        </div>
      )}
    </Modal>
  );
}

function Player() {
  const { video, openVid } = useSite();
  return (
    <Modal id="player" className="full" aria-label={video ? `Video: ${vid(video).titel}` : "Video"} open={!!video} onClose={() => openVid(null)}>
      {video && <Clip key={video} play controls poster={poster(video)} src={fullVideo(video)} />}
    </Modal>
  );
}

function Box() {
  const { pic, openPic } = useSite();
  const i = PICS.findIndex((p) => p[0] === pic);
  const go = (d: number) => openPic(PICS[(i + d + PICS.length) % PICS.length][0]);
  return (
    <Modal
      id="box"
      className="full"
      aria-label="Foto vergroot"
      open={i >= 0}
      onClose={() => openPic(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      {i >= 0 && <img id="boximg" src={`/media/${PICS[i][0]}.jpg`} alt={PICS[i][1]} />}
      <div className="nav">
        <button className="rb" type="button" aria-label="Vorige foto" onClick={() => go(-1)}>
          <Icon name="prev" />
        </button>
        <button className="rb" type="button" aria-label="Volgende foto" onClick={() => go(1)}>
          <Icon name="next" />
        </button>
      </div>
    </Modal>
  );
}

function Mand() {
  const { cart, mand, closeAll, total } = useSite();
  const n = cartCount(cart);
  return (
    <Modal id="mand" aria-labelledby="mand-t" open={mand.open} onClose={closeAll}>
      <h2 id="mand-t">Je mandje</h2>
      <p className="added" role="status" hidden={!mand.added}>
        {mand.added}
      </p>
      <p className="leeg muted" hidden={!!n}>
        Je hebt nog geen taart gekozen.
      </p>
      <CartLines />
      <div className="foot" hidden={!n}>
        <div className="total">
          <span>Totaal</span>
          <span className="tot">{euro(total)}</span>
        </div>
        <Link className="btn" href="/bestelling" onClick={closeAll}>
          Bestellen
        </Link>
        <button className="btn soft" type="button" onClick={closeAll}>
          Verder kijken
        </button>
      </div>
    </Modal>
  );
}

export function Dialogs() {
  return (
    <>
      <Pick />
      <Player />
      <Box />
      <Mand />
    </>
  );
}
