"use client";
import { useRef, useEffect, useState } from "react";
import Cropper from "react-easy-crop";
import {
  PEOPLE,
  PAIRS_BEFORE_LETTERS,
  blank,
  boxes,
  fit,
  printable,
  makePDF,
  readImage,
  openPDF,
  pdfPage,
  raster,
  original,
  presets,
  rotate,
  W,
  H,
  head,
  margin,
  title,
} from "../../lib/print";
import "./print.css";
const dropURL = (x) => {
  if (x?.url) URL.revokeObjectURL(x.url);
};
const each = (pages, fn) =>
  pages.forEach((page) =>
    page.forEach((row) => Object.values(row).forEach(fn)),
  );
function Editor({ file, side, save, cancel }) {
  const [image, setImage] = useState(null),
    [busy, B] = useState(true),
    [error, E] = useState(""),
    [locked, L] = useState(false),
    [page, N] = useState(1),
    [ratio, A] = useState(0),
    [crop, C] = useState({ x: 0, y: 0 }),
    [settings, adjust] = useState(original),
    [magnify, resize] = useState(1),
    [proof, setProof] = useState(null),
    [zoom, Z] = useState(1);
  const pdf = useRef(),
    canvas = useRef(),
    password = useRef(),
    area = useRef(),
    alive = useRef(true),
    dialog = useRef();
  function fitAll() {
    C({ x: 0, y: 0 });
    Z(1);
    A(0);
    area.current = null;
  }
  useEffect(() => {
    if (!image || settings === original) {
      setProof(null);
      return;
    }
    let stopped = false,
      preview;
    const timer = setTimeout(async () => {
      try {
        preview = await raster(canvas.current, null, 1250, settings);
        if (stopped) dropURL(preview);
        else setProof({ image, preview });
      } catch {
        if (!stopped)
          E("Could not preview. Choose Original or use a smaller image.");
      }
    }, 100);
    return () => {
      stopped = true;
      clearTimeout(timer);
      dropURL(preview);
    };
  }, [settings, image]);
  const view = proof?.image === image ? proof.preview.url : image?.url;
  async function show(c) {
    if (!alive.current) return;
    const img = await raster(c, null, 1250);
    if (!alive.current) {
      dropURL(img);
      return;
    }
    canvas.current = c;
    C({ x: 0, y: 0 });
    Z(1);
    A(0);
    area.current = null;
    setImage(img);
  }
  async function work(fn) {
    B(true);
    E("");
    try {
      await fn();
    } catch (e) {
      if (e.name === "PasswordException") {
        L(true);
        E(
          e.code === 2
            ? "Incorrect PDF password. Try again."
            : "Enter the PDF password to unlock this file locally.",
        );
      } else
        E(
          "Cannot read this file. Try a smaller, valid JPEG, PNG, WebP or PDF.",
        );
    } finally {
      B(false);
    }
  }
  async function load(pwd) {
    await work(async () => {
      if (!file.size || file.size > 16 * 1024 * 1024) {
        E("Choose a file between 1 byte and 16 MB.");
        return;
      }
      const sig = new Uint8Array(await file.slice(0, 12).arrayBuffer()),
        tag = String.fromCharCode(...sig);
      if (tag.startsWith("%PDF-")) {
        const doc = await openPDF(file, pwd);
        if (!alive.current) {
          await doc.loadingTask.destroy();
          return;
        }
        pdf.current = doc;
        L(false);
        await show(await pdfPage(doc, 1));
      } else if (
        tag.slice(1, 4) === "PNG" ||
        (sig[0] === 255 && sig[1] === 216) ||
        tag.slice(8) === "WEBP"
      )
        await show(await readImage(file));
      else E("Unsupported file. Use a JPG, PNG, WebP or PDF.");
    });
  }
  useEffect(() => {
    alive.current = true;
    dialog.current.showModal();
    const timer = setTimeout(() => load(), 0);
    return () => {
      alive.current = false;
      clearTimeout(timer);
      pdf.current?.loadingTask.destroy().catch(() => {});
      canvas.current = null;
    };
  }, []);
  useEffect(() => () => dropURL(image), [image]);
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
      className="scanDialog"
    >
      <div className="bar">
        <h3>{side} · Adjust scan</h3>
        <button onClick={cancel}>Cancel</button>
      </div>
      {busy && <p role="status">Processing on this device…</p>}
      {error && <p role="alert">{error}</p>}
      {locked && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const pwd = password.current.value;
            password.current.value = "";
            load(pwd);
          }}
        >
          <label>
            PDF password
            <input type="password" autoComplete="off" ref={password} required />
          </label>
          <button disabled={busy} className="primary">
            Unlock PDF
          </button>
        </form>
      )}
      {image && (
        <>
          {pdf.current?.numPages > 1 && (
            <div className="bar">
              <button
                disabled={busy || page === 1}
                onClick={() =>
                  work(async () => {
                    await show(await pdfPage(pdf.current, page - 1));
                    N(page - 1);
                  })
                }
              >
                Previous
              </button>
              Page {page} of {pdf.current.numPages}
              <button
                disabled={busy || page === pdf.current.numPages}
                onClick={() =>
                  work(async () => {
                    await show(await pdfPage(pdf.current, page + 1));
                    N(page + 1);
                  })
                }
              >
                Next
              </button>
            </div>
          )}
          <div className="scanControls">
            {Object.entries(presets).map(([key, values]) => (
              <button
                key={key}
                aria-pressed={settings === values}
                onClick={() => adjust(values)}
              >
                {key}
              </button>
            ))}
            <button onClick={fitAll}>Fit full image</button>
          </div>
          <div className="cropStage">
            {ratio ? (
              <Cropper
                key={ratio}
                image={view}
                crop={crop}
                zoom={zoom}
                aspect={ratio}
                onCropChange={C}
                onZoomChange={Z}
                onCropComplete={(_, rect) => {
                  area.current = rect;
                }}
                maxZoom={6}
              />
            ) : (
              <img src={view} alt="Full scan" />
            )}
          </div>
          <div className="bar">
            <button
              disabled={busy}
              onClick={() => work(() => show(rotate(canvas.current)))}
            >
              Rotate 90°
            </button>
            <select
              aria-label="Crop mode"
              value={ratio}
              onChange={(e) => {
                Z(1);
                C({ x: 0, y: 0 });
                area.current = null;
                A(+e.target.value);
              }}
            >
              <option value={0}>Keep entire image</option>
              <option value={1.586}>Crop to card</option>
              <option value={0.56}>Crop to letter</option>
              <option value={0.707}>Crop to A4</option>
            </select>
          </div>
          {ratio > 0 && (
            <label>
              Zoom · drag to reposition
              <input
                type="range"
                min="1"
                max="6"
                step=".02"
                value={zoom}
                onChange={(e) => Z(+e.target.value)}
              />
            </label>
          )}
          <div className="scanSettings">
            {[
              ["light", "Brightness", -30, 30],
              ["contrast", "Contrast", -40, 60],
              ["sharp", "Sharpness", 0, 100],
            ].map(([key, label, min, max]) => (
              <label key={key}>
                {label} · {settings[key]}
                <input
                  aria-label={label}
                  type="range"
                  min={min}
                  max={max}
                  value={settings[key]}
                  onChange={(e) =>
                    adjust({ ...settings, [key]: +e.target.value })
                  }
                />
              </label>
            ))}
          </div>
          <div className="bar">
            <label>
              Resolution
              <select
                aria-label="Resolution"
                value={magnify}
                onChange={(e) => resize(+e.target.value)}
              >
                <option value={1}>1× · Standard</option>
                <option value={2}>2× · Upscale</option>
              </select>
            </label>
            <button
              onClick={() => {
                fitAll();
                adjust(original);
                resize(1);
              }}
            >
              Reset settings
            </button>
          </div>
          <p>Up to 3200 px. Upscaling cannot recover missing detail.</p>
          <p>
            Check that the edges, text and QR code are visible. Each side must
            belong to the same person.
          </p>
          <button
            className="primary w-full"
            disabled={busy}
            onClick={() =>
              work(async () => {
                if (ratio && !area.current) {
                  E("Wait for the crop to load.");
                  return;
                }
                const scaleX = canvas.current.width / image.width,
                  scaleY = canvas.current.height / image.height;
                const rect = ratio
                  ? Object.fromEntries(
                      Object.entries(area.current).map(([k, v]) => [
                        k,
                        v * (k === "x" || k === "width" ? scaleX : scaleY),
                      ]),
                    )
                  : null;
                const img = await raster(
                  canvas.current,
                  rect,
                  3200,
                  settings,
                  magnify,
                );
                if (magnify > 1)
                  img.sourceWidth = rect?.width || canvas.current.width;
                if (alive.current) save(img);
                else dropURL(img);
              })
            }
          >
            Use scan
          </button>
        </>
      )}
    </dialog>
  );
}
const pc = (n, d) => (100 * n) / d + "%";
function Sheet({ items, index, count }) {
  return (
    <div className="legalPaper">
      <div
        className="sheetHeading"
        style={{
          top: pc(margin, H),
          height: pc(head, H),
          left: pc(margin, W),
          right: pc(margin, W),
        }}
      >
        {title} {index + 1} / {count}
      </div>
      {items.map(({ x, y, width, height, img }, i) => (
        <div
          key={i}
          className="paperSlot"
          style={{
            top: pc(y, H),
            left: pc(x, W),
            width: pc(width, W),
            height: pc(height, H),
          }}
        >
          {img ? <img alt="" src={img.url} /> : null}
        </div>
      ))}
    </div>
  );
}
export default function Studio({ expires }) {
  const [pages, P] = useState([blank()]),
    [mixed, M] = useState(false),
    [editor, D] = useState(),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    [proof, R] = useState(false);
  const current = useRef(pages),
    alive = useRef(true);
  const sheets = printable(pages, mixed),
    slots = boxes(mixed),
    has = sheets.length > 0;
  const incomplete = sheets.some((items) =>
    items.some(
      (b) =>
        b.side !== "Letter" &&
        !!b.img !== !!items.find((z) => z.i === b.i && z.side !== b.side)?.img,
    ),
  );
  function change(next) {
    current.current = next;
    P(next);
    E("");
    R(false);
  }
  function clear() {
    each(current.current, dropURL);
    change([blank()]);
    D(null);
  }
  function exit() {
    clear();
    window.location.replace("/");
  }
  useEffect(() => {
    alive.current = true;
    const channel = window.BroadcastChannel
      ? new BroadcastChannel("lekhan-session")
      : null;
    if (channel) channel.onmessage = exit;
    const timeout = setTimeout(exit, Math.max(0, expires - Date.now()));
    const hide = () => {
      alive.current = false;
      each(current.current, dropURL);
      current.current = [blank()];
      P(current.current);
      D(null);
    };
    const restore = (e) => {
      if (e.persisted) window.location.reload();
    };
    addEventListener("pagehide", hide);
    addEventListener("pageshow", restore);
    return () => {
      channel?.close();
      clearTimeout(timeout);
      removeEventListener("pagehide", hide);
      removeEventListener("pageshow", restore);
      alive.current = false;
      each(current.current, dropURL);
    };
  }, []);
  function swap(a, b) {
    const rows = pages.flat();
    [rows[a], rows[b]] = [rows[b], rows[a]];
    change(pages.map((_, j) => rows.slice(j * PEOPLE, (j + 1) * PEOPLE)));
  }
  function update(j, i, side, img) {
    const old = pages[j][i][side],
      next = pages.map((p) => p.map((r) => ({ ...r })));
    if (img) next[j][i][side] = img;
    else delete next[j][i][side];
    let bytes = 0;
    each(next, (x) => (bytes += x.blob.size));
    if (bytes > 64 * 1024 * 1024) {
      dropURL(img);
      D(null);
      E("Memory limit reached. Export this batch and start another.");
      return;
    }
    if (
      next.length < 10 &&
      j === next.length - 1 &&
      slots.every((b) => next[j][b.i][b.side])
    )
      next.push(blank());
    dropURL(old);
    change(next);
    D(null);
  }
  function open(file, j, i, side) {
    if (file) D({ file, j, i, side });
  }
  async function output(print) {
    B(true);
    E("");
    try {
      if (!has || incomplete) throw Error();
      if (print) {
        await Promise.all(
          [...document.querySelectorAll(".legalPaper img")].map((x) =>
            x.decode(),
          ),
        );
        if (alive.current && current.current === pages) window.print();
      } else {
        const pdf = await makePDF(sheets);
        if (!alive.current || current.current !== pages) return;
        const url = URL.createObjectURL(pdf),
          a = document.createElement("a");
        a.href = url;
        a.download = "Lekhan-Legal.pdf";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      }
    } catch {
      E(
        "Could not prepare the sheet. Check your scans or try a smaller batch.",
      );
    } finally {
      B(false);
    }
  }
  return (
    <div className={"studio" + (proof ? " reviewed" : "")}>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <span>ल</span> Lekhan
          </div>
          <button
            onClick={() => {
              if (!has || confirm("Leave and clear all scans?")) exit();
            }}
          >
            ← Workspace
          </button>
          <button
            onClick={async () => {
              if (has && !confirm("Clear all scans and sign out?")) return;
              clear();
              try {
                const res = await fetch("/api", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "logout" }),
                });
                if (!res.ok) throw Error();
                const ch = window.BroadcastChannel
                  ? new BroadcastChannel("lekhan-session")
                  : null;
                ch?.postMessage("logout");
                ch?.close();
                exit();
              } catch {
                E("Scans cleared. Sign out failed. Please retry.");
              }
            }}
          >
            Sign out
          </button>
        </div>
      </header>
      <main className="wrap">
        <small>WORKSPACE / PRIVATE PRINTING</small>
        <h1>Aadhaar Print Studio</h1>
        <p>
          Custom paper · 215 × 360 mm · up to five people per page. Scans stay
          in this tab. Leaving clears them.
        </p>
        <div className="bar tools">
          <div>
            {["Five front / back pairs", "Three pairs + two letters"].map(
              (x, i) => (
                <button
                  key={x}
                  aria-pressed={mixed === !!i}
                  className={mixed === !!i ? "primary" : ""}
                  onClick={() => {
                    if (mixed === !!i) return;
                    if (
                      pages.some((p) =>
                        p
                          .slice(PAIRS_BEFORE_LETTERS)
                          .some((r) => Object.keys(r).length),
                      ) &&
                      !confirm(
                        "Changing layout removes positions 4 and 5 on each page. Continue?",
                      )
                    )
                      return;
                    pages.forEach((p) =>
                      each([p.slice(PAIRS_BEFORE_LETTERS)], dropURL),
                    );
                    change(
                      pages.map((p) => [
                        ...p.slice(0, PAIRS_BEFORE_LETTERS),
                        {},
                        {},
                      ]),
                    );
                    M(!!i);
                  }}
                >
                  {x}
                </button>
              ),
            )}
          </div>
          <button
            onClick={() => {
              if (!has || confirm("Clear all scans from this tab?")) clear();
            }}
          >
            Clear all
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="printer">
          <div className="inputs">
            {pages.map((page, j) => (
              <section key={j}>
                <div className="bar">
                  <h3>Page {j + 1}</h3>
                  {pages.length > 1 && (
                    <button
                      onClick={() => {
                        if (confirm("Remove this page and its scans?")) {
                          each([page], dropURL);
                          change(pages.filter((_, n) => n !== j));
                        }
                      }}
                    >
                      Remove page
                    </button>
                  )}
                </div>
                {page.map((r, i) => {
                  const pos = j * PEOPLE + i,
                    order = pages
                      .flat()
                      .map((_, n) => n)
                      .filter(
                        (n) =>
                          !mixed ||
                          n % PEOPLE < PAIRS_BEFORE_LETTERS ===
                            i < PAIRS_BEFORE_LETTERS,
                      ),
                    idx = order.indexOf(pos);
                  return (
                    <div className="personRow" key={i}>
                      <div className="bar">
                        <b>Person {pos + 1}</b>
                        <div>
                          <button
                            aria-label={"Move person " + (pos + 1) + " up"}
                            disabled={idx === 0}
                            onClick={() => swap(pos, order[idx - 1])}
                          >
                            ↑
                          </button>
                          <button
                            aria-label={"Move person " + (pos + 1) + " down"}
                            disabled={idx === order.length - 1}
                            onClick={() => swap(pos, order[idx + 1])}
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                      <div className="scanSlots">
                        {slots
                          .filter((b) => b.i === i)
                          .map((b) => {
                            const side = b.side,
                              img = r[side];
                            return (
                              <div
                                key={side}
                                className="scanBox"
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  open(e.dataTransfer.files[0], j, i, side);
                                }}
                              >
                                <label>
                                  {img ? (
                                    <img alt={side + " scan"} src={img.url} />
                                  ) : null}
                                  {img ? "Replace " : "＋ "}
                                  {side}
                                  <input
                                    aria-label={
                                      "Person " + (pos + 1) + " " + side
                                    }
                                    className="sr-only"
                                    type="file"
                                    accept="image/jpeg,image/webp,image/png,application/pdf"
                                    onChange={(e) => {
                                      open(e.target.files[0], j, i, side);
                                      e.target.value = "";
                                    }}
                                  />
                                </label>
                                {img && (
                                  <>
                                    <button
                                      onClick={() => open(img.blob, j, i, side)}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() => update(j, i, side, null)}
                                    >
                                      Remove
                                    </button>
                                    {(fit(b, img).dpi *
                                      (img.sourceWidth || img.width)) /
                                      img.width <
                                      200 && (
                                      <p className="warn">
                                        Low resolution ·{" "}
                                        {Math.floor(
                                          (fit(b, img).dpi *
                                            (img.sourceWidth || img.width)) /
                                            img.width,
                                        )}{" "}
                                        dpi
                                      </p>
                                    )}
                                  </>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  );
                })}
              </section>
            ))}
            <button
              disabled={pages.length >= 10}
              onClick={() => change([...pages, blank()])}
            >
              ＋ Add page
            </button>
            <p>
              Drop a JPG, PNG, WebP or PDF into a slot. Up to 16 MB per file and
              10 pages per batch. Empty pages are omitted.
            </p>
          </div>
          <aside className="proofPanel">
            <div className="bar">
              <h3>Print preview</h3>
              <small>
                {sheets.length} {sheets.length === 1 ? "SHEET" : "SHEETS"}
              </small>
            </div>
            <div className="previewScroll">
              {(has ? sheets : [slots]).map((items, i) => (
                <Sheet
                  key={i}
                  items={items}
                  index={i}
                  count={sheets.length || 1}
                />
              ))}
            </div>
            {incomplete ? (
              <p role="alert">Add the missing front or back for each person.</p>
            ) : (
              <p>
                Choose custom 215 × 360 mm, portrait, 100% scale, no margins or
                browser headers. Check QR readability before sharing.
              </p>
            )}
            <label className="approval">
              <input
                type="checkbox"
                checked={proof}
                disabled={!has || incomplete}
                onChange={(e) => R(e.target.checked)}
              />
              I have permission and checked the pairs.
            </label>
            <div className="bar">
              <button
                className="primary"
                disabled={!proof || busy}
                onClick={() => output(false)}
              >
                Download PDF
              </button>
              <button disabled={!proof || busy} onClick={() => output(true)}>
                Print
              </button>
            </div>
          </aside>
        </div>
      </main>
      {editor && (
        <Editor
          {...editor}
          cancel={() => D(null)}
          save={(img) => update(editor.j, editor.i, editor.side, img)}
        />
      )}
    </div>
  );
}
