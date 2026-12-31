"use client";
import { proposals, reviewed } from "../lib/script.js";
import { splitWitness } from "../lib/witness.js";
import { formats, resolve, companyText } from "../lib/company.js";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { keyOf, parts, groups, check, mapped, languages } from "../lib/forms";
async function call(action, params = {}) {
  const res = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...params, action }),
  });
  if (!res.ok) throw Error((await res.json()).error);
  return ["preview", "download"].includes(action) ? res.blob() : res.json();
}
function Brand() {
  return (
    <div className="brand">
      <span>ल</span> Lekhan
    </div>
  );
}
function Login({ home }) {
  const [created, success] = useState(false),
    [join, set] = useState(false),
    [error, msg] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm({ shouldUnregister: true });
  return (
    <main className="auth">
      <aside>
        <Brand />
        <div>
          <small>DOCUMENT STUDIO</small>
          <h1>
            Every detail
            <br />
            in its place.
          </h1>
          <p>Prepare editable Word drafts in Marathi, Hindi and English.</p>
        </div>
        <div className="stationery">
          <div>
            विक्रीपत्राचा करारनामा
            <hr />
            <b>मौजा</b> नागपूर
            <br />
            <b>भूखंड क्र.</b> १७
            <hr />
            लेखन
          </div>
        </div>
      </aside>
      <form
        className="login"
        onSubmit={handleSubmit(async (data) => {
          try {
            if (join && data.confirm !== data.password)
              throw Error("Passwords must match.");
            msg("");
            success(false);
            if (join) {
              await call("register", {
                email: data.email,
                password: data.password,
                name: data.name,
              });
              reset({ email: data.email, password: "", name: "", confirm: "" });
              set(false);
              success(true);
              return;
            }
            await call("login", { email: data.email, password: data.password });
            await home();
          } catch (e) {
            msg(e.message);
          }
        })}
      >
        <Brand />
        <h2>{join ? "Create account" : "Welcome back"}</h2>
        <p>
          {join
            ? "Set up your personal workspace."
            : "Sign in to your drafting workspace."}
        </p>
        {join && (
          <label>
            Full name
            <input required minLength={2} {...register("name")} />
          </label>
        )}
        <label>
          Email address
          <input
            type="email"
            required
            autoComplete="email"
            {...register("email")}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            minLength={10}
            placeholder="At least 10 characters"
            {...register("password")}
          />
        </label>
        {join && (
          <label>
            Confirm password
            <input type="password" required {...register("confirm")} />
          </label>
        )}
        {created && (
          <p role="status">Account created. Please sign in to continue.</p>
        )}
        <p role="alert">{error}</p>
        <button className="primary w-full" disabled={isSubmitting}>
          {join ? "Create account" : "Sign in"} →
        </button>
        <button
          type="button"
          className="link w-full"
          onClick={() => {
            success(false);
            set(!join);
            msg("");
          }}
        >
          {join ? "Already registered? Sign in" : "Create an account"}
        </button>
      </form>
    </main>
  );
}
function Field({ f, value, update }) {
  const k = keyOf(f.key),
    label = f.label + (f.required ? " *" : ""),
    rows = value || [];
  if (["witnesses", "witness_1", "witness_2"].includes(k)) {
    const multiple = k === "witnesses";
    const people = (
      multiple ? (value || "").split(/\r?\n/) : [value || ""]
    ).map(splitWitness);
    const commit = (rows) =>
      update(
        rows
          .map(([name, address]) =>
            name || address ? name + "|" + address : "",
          )
          .join("\n"),
      );
    return (
      <fieldset className="wide" data-group={k}>
        <legend>{label.split(" · ")[0]}</legend>
        {people.map((pair, i) => (
          <div key={i} className="person">
            {["Witness name", "Address"].map((lab, j) => (
              <label key={lab}>
                {multiple ? i + 1 + ". " : ""}
                {lab}
                <input
                  name={k + "." + i + "." + (j ? "address" : "name")}
                  value={pair[j]}
                  onChange={(e) => {
                    const next = people.map((a) => a.slice());
                    next[i][j] = e.target.value.replaceAll("|", " ");
                    commit(next);
                  }}
                />
              </label>
            ))}
            {multiple && people.length > 1 && (
              <button onClick={() => commit(people.filter((_, n) => i !== n))}>
                Remove witness
              </button>
            )}
          </div>
        ))}
        {multiple && (
          <button
            className="link"
            onClick={() => commit([...people, ["", ""]])}
          >
            ＋ Add witness
          </button>
        )}
      </fieldset>
    );
  }
  if (parts[f.type])
    return (
      <fieldset className="wide" data-group={k}>
        <legend>{label}</legend>
        {rows.map((r, i) => (
          <div className="person" key={i}>
            {parts[f.type].map((key) => (
              <label key={key}>
                {key === "ref"
                  ? "Reference (optional)"
                  : key === "name"
                    ? "Full name"
                    : ["mobile", "PAN", "aadhaar", "date"].includes(key)
                      ? key + " (optional)"
                      : key}
                <input
                  name={k + "." + i + "." + key}
                  type={
                    key === "date"
                      ? "date"
                      : ["amount", "age"].includes(key)
                        ? "number"
                        : "text"
                  }
                  value={r[key] || ""}
                  onChange={(e) =>
                    update(
                      rows.map((x, j) =>
                        j === i ? { ...x, [key]: e.target.value } : x,
                      ),
                    )
                  }
                />
              </label>
            ))}
            {(i > 0 || !f.required) && (
              <button onClick={() => update(rows.filter((_, j) => j !== i))}>
                Remove
              </button>
            )}
          </div>
        ))}
        <button className="link" onClick={() => update([...rows, {}])}>
          ＋ Add {f.type === "party" ? "person" : "payment"}
        </button>
      </fieldset>
    );
  const props = {
    name: k,
    value: value || "",
    onChange: (e) => update(e.target.value),
    readOnly: k === "office_due",
    maxLength: f.type === "long" ? 30000 : 3000,
  };
  return (
    <label className={f.type === "long" ? "wide" : ""}>
      {label}
      {f.type === "long" ? (
        <textarea rows={k === "office__powers" ? 12 : 3} {...props} />
      ) : f.type === "choice" ? (
        <select {...props}>
          <option value="">Choose</option>
          <option>Yes</option>
          <option>No</option>
        </select>
      ) : (
        <input type={f.type} {...props} />
      )}
    </label>
  );
}
export default function Page() {
  const [pdf, P] = useState("");
  useEffect(
    () => () => {
      if (pdf) URL.revokeObjectURL(pdf);
    },
    [pdf],
  );
  const [user, U] = useState(),
    [tab, T] = useState("Templates"),
    [query, Q] = useState(""),
    [lang, L] = useState(""),
    [t, A] = useState(),
    [v, V] = useState({}),
    [draft, D] = useState(),
    [name, N] = useState(""),
    [legacy, K] = useState(true),
    [changes, setChanges] = useState([]),
    [confirmed, confirmScript] = useState(false),
    [review, R] = useState(false),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [result, G] = useState(),
    [dirty, H] = useState(false);
  async function home() {
    U(await call("home"));
    A(null);
    E("");
    H(false);
  }
  useEffect(() => {
    home().catch((e) => {
      U(null);
      if (e.message !== "Please sign in.") E(e.message);
    });
  }, []);
  useEffect(() => {
    function warn(e) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function run(fn) {
    B(true);
    E("");
    try {
      await fn();
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  function start(base, r, profile = r?.values?.format) {
    const t = resolve(base, profile);
    if (!t) {
      E("Unknown format");
      return;
    }
    P("");

    const values = {};
    for (const f of t.fields)
      if (parts[f.type]) values[keyOf(f.key)] = f.required ? [{}] : [];
    A(
      formats[t.id] && !r && profile === undefined
        ? { ...t, choosing: true }
        : t,
    );
    V(r?.values || (profile ? { ...values, format: profile } : values));
    K(r?.legacy ?? true);
    N(r?.name || "");
    D(r?.draft ? r._id : null);
    R(false);
    G(null);
    E("");
    H(false);
    scrollTo(0, 0);
  }
  function update(k, x) {
    const next = { ...v, [k]: x };
    if (
      ["total_consideration", "earnest_advance"].includes(k) &&
      t.fields.some((f) => f.key === "office_due")
    )
      next.office_due = (
        Number(next.total_consideration || 0) -
        Number(next.earnest_advance || 0)
      ).toFixed(2);
    V(next);
    H(true);
    E("");
  }
  function submit(action) {
    if (t.choosing) {
      E("कार्यालयाचा नमुना निवडा");
      return;
    }
    const entries = action === "generate" ? reviewed(v, changes) : v;
    if (action === "generate" && changes.length && !confirmed) {
      E("Confirm the spellings before export.");
      return;
    }
    const error = check(t, entries, action === "save");
    if (error) {
      E(error);
      return;
    }
    if (action === "review") {
      setChanges(legacy && t.lang !== "en" ? proposals(t, v) : []);
      confirmScript(false);
      R(true);
      E("");
      scrollTo(0, 0);
      return;
    }
    run(async () => {
      const { id } = await call(action, {
        id: draft,
        template: t.id,
        values: entries,
        name,
        legacy,
      });
      H(false);
      if (action === "save") {
        D(id);
        E("Draft saved");
      } else {
        P("");
        G(id);
        scrollTo(0, 0);
      }
    });
  }
  async function download(id, template) {
    const blob = await call("download", { id }),
      a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = template + ".docx";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  if (user === undefined)
    return (
      <main className="p-12">
        <Brand />
      </main>
    );
  if (!user)
    return (
      <>
        <Login home={home} />
        {error && <div role="alert">{error}</div>}
      </>
    );
  const templates = user.catalog.filter(
    (x) =>
      (!lang || x.lang === lang) &&
      [x.name, x.title, x.id]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const records = user.records.filter((x) => x.draft === (tab === "Drafts"));
  const proofValues = review ? reviewed(v, changes) : v;
  const data = t && review ? mapped(t, proofValues) : {};
  const exit = () => !dirty || confirm("Discard unsaved edits?");
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between gap-3">
          <Brand />
          {!t && (
            <nav>
              {["Templates", "Drafts", "History"].map((x) => (
                <button
                  className={tab === x ? "active" : ""}
                  key={x}
                  onClick={() => {
                    T(x);
                    E("");
                  }}
                >
                  {x}
                </button>
              ))}
              <button onClick={() => window.location.assign("/aadhaar-print")}>
                Aadhaar Print Studio
              </button>
            </nav>
          )}
          <div className="flex items-center gap-3">
            <span className="hidden sm:block">{user.name}</span>
            <button
              onClick={() =>
                exit() &&
                run(async () => {
                  await call("logout");
                  if (window.BroadcastChannel) {
                    const ch = new BroadcastChannel("lekhan-session");
                    ch.postMessage("logout");
                    ch.close();
                  }
                  U(null);
                  A(null);
                  V({});
                  H(false);
                  T("Templates");
                })
              }
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      {error && (
        <div
          role="alert"
          className={error === "Draft saved" ? "notice ok" : "notice"}
        >
          {error}
        </div>
      )}
      <main className="wrap">
        {!t ? (
          <>
            <small>WORKSPACE / {tab.toUpperCase()}</small>
            {tab === "Templates" ? (
              <>
                <div className="intro">
                  <div>
                    <h1>New document</h1>
                    <p>Choose a template to start a Word draft.</p>
                  </div>
                  <input
                    aria-label="Search templates"
                    placeholder="Search by title or document type"
                    value={query}
                    onChange={(e) => Q(e.target.value)}
                  />
                </div>
                <div className="filters">
                  {["", "mr", "en", "hi"].map((x) => (
                    <button
                      key={x}
                      className={lang === x ? "selected" : ""}
                      onClick={() => L(x)}
                    >
                      {languages[x] || "All"}{" "}
                      <span>
                        {user.catalog.filter((a) => !x || a.lang === x).length}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="cards">
                  {templates.map((x) => (
                    <button key={x.id} data-id={x.id} onClick={() => start(x)}>
                      <div className="flex justify-between items-center">
                        <span className="sheet">≡</span>
                        <small>{languages[x.lang]}</small>
                      </div>
                      <strong>{x.name}</strong>
                      <p>
                        {x.lang === "en"
                          ? x.fields.length + " fields"
                          : x.title}
                      </p>
                      <span className="arrow">→</span>
                    </button>
                  ))}
                </div>
                {!templates.length && <p>No matching templates.</p>}
              </>
            ) : (
              <>
                <h1>{tab}</h1>
                {!records.length && <p>Nothing saved here yet.</p>}
                {records.map((r) => (
                  <div className="record" key={r._id}>
                    <div className="grow">
                      <strong>{r.name}</strong>
                      <p>
                        {languages[r.template.slice(-2)]} ·{" "}
                        {new Date(r.updated).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        run(async () =>
                          start(
                            user.catalog.find((x) => x.id === r.template),
                            await call("open", { id: r._id }),
                          ),
                        )
                      }
                    >
                      {r.draft ? "Resume" : "Edit copy"}
                    </button>
                    {!r.draft && (
                      <button
                        className="primary"
                        onClick={() => run(() => download(r._id, r.template))}
                      >
                        Download
                      </button>
                    )}
                    <button
                      onClick={() =>
                        confirm("Delete this record permanently?") &&
                        run(async () => {
                          await call("delete", { id: r._id });
                          await home();
                        })
                      }
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </>
            )}
          </>
        ) : (
          <div className="editor">
            <button className="link" onClick={() => exit() && run(home)}>
              ← Workspace
            </button>
            <div className="top">
              <small>
                {languages[t.lang]} ·{" "}
                {result ? "SAVED TO HISTORY" : review ? "REVIEW" : "DRAFT"}
              </small>
              <h2>{t.name}</h2>
              <p>{t.title}</p>
            </div>
            {result ? (
              <section>
                <h2>Word draft ready</h2>
                <p>
                  Check wording and page breaks in Word before signing.
                  {legacy && t.lang !== "en"
                    ? " Install Kruti Dev 010 before opening."
                    : ""}
                </p>
                <button
                  className="primary"
                  onClick={() => run(() => download(result, t.id))}
                >
                  Download DOCX ↓
                </button>{" "}
                <button
                  onClick={() => {
                    G(null);
                    R(false);
                  }}
                >
                  Edit copy
                </button>
                <button
                  disabled={busy}
                  onClick={() =>
                    run(async () =>
                      P(
                        URL.createObjectURL(
                          await call("preview", { id: result }),
                        ),
                      ),
                    )
                  }
                >
                  {busy ? "Working…" : "Preview PDF"}
                </button>
                {pdf && (
                  <>
                    <p>LibreOffice preview · Word pagination may differ.</p>
                    <a
                      href={pdf}
                      target="_blank"
                      rel="noopener"
                      className="underline"
                    >
                      Open PDF
                    </a>
                    <iframe
                      title="PDF preview"
                      className="w-full h-[75vh]"
                      src={pdf}
                    />
                  </>
                )}
              </section>
            ) : review ? (
              <>
                <section>
                  {changes.length > 0 && (
                    <section className="scriptReview">
                      <h3>देवनागरी · Check spelling</h3>
                      <p>
                        Review the phonetic suggestions before Kruti Dev 010
                        export. Check names and addresses carefully. Use the
                        original for codes or official English text. This does
                        not translate English sentences. Confirm to keep these
                        changes when returning to the form.
                      </p>
                      {changes.map(({ path, label, original, text }, i) => {
                        const replace = (x) => {
                          setChanges(
                            changes.map((a, j) =>
                              j === i ? { ...a, text: x } : a,
                            ),
                          );
                          confirmScript(false);
                          E("");
                        };
                        return (
                          <div key={path.join(".")} className="scriptRow">
                            <label>
                              {label}
                              <span>{original}</span>
                              <textarea
                                name={"convert." + path.join(".")}
                                rows={text.length > 100 ? 4 : 2}
                                value={text}
                                onChange={(e) => replace(e.target.value)}
                              />
                            </label>
                            <button
                              className="link"
                              onClick={() => replace(original)}
                            >
                              Keep original
                            </button>
                            <button
                              className="link"
                              onClick={() => replace(proposals(t, v)[i].text)}
                            >
                              Use suggestion
                            </button>
                          </div>
                        );
                      })}
                      <label>
                        <input
                          type="checkbox"
                          checked={confirmed}
                          onChange={(e) => confirmScript(e.target.checked)}
                        />{" "}
                        I checked the spellings
                      </label>
                    </section>
                  )}
                  <small>PARTIES & TRANSACTION · REVIEW</small>
                  <h2 className="text-center">{t.title}</h2>
                  {t.summary.map(([label, k]) => (
                    <div className="pair" key={k}>
                      <b>{label}</b>
                      <span>{data[keyOf(k)] || "—"}</span>
                    </div>
                  ))}
                </section>
                <section>
                  {t.profile && <CompanyReview v={proofValues} />}
                  <h3>Review entries</h3>
                  <p>Page layout is available in the downloaded Word file.</p>
                  {t.fields.map((f) => (
                    <div className="pair" key={f.key}>
                      <b>{f.label}</b>
                      <span>
                        {f.type === "payments"
                          ? proofValues.payment_rows
                              .map((r) => Object.values(r).join(" · "))
                              .join("\n")
                          : f.key === "format"
                            ? formats[t.id][t.profile]
                            : data[keyOf(f.key)] || "—"}
                      </span>
                    </div>
                  ))}
                </section>
              </>
            ) : (
              <>
                <section>
                  {formats[t.id] && (
                    <label>
                      कार्यालयाचा नमुना
                      <select
                        aria-label="Company format"
                        value={t.choosing ? "choose" : t.profile || ""}
                        onChange={(e) => {
                          const id = e.target.value;
                          if (
                            (dirty || draft || name) &&
                            !confirm(
                              "Start a fresh form? Save edits first. Existing saved drafts will stay unchanged.",
                            )
                          )
                            return;
                          start(
                            user.catalog.find((x) => x.id === t.id),
                            null,
                            id,
                          );
                        }}
                      >
                        <option value="choose" disabled>
                          नमुना निवडा
                        </option>
                        {Object.entries(formats[t.id]).map(([key, val]) => (
                          <option key={key} value={key}>
                            {val}
                          </option>
                        ))}
                        <option value="">स्वतंत्र मजकूर · V3</option>
                      </select>
                    </label>
                  )}
                  {formats[t.id] && !t.profile && (
                    <p>
                      कंपनीच्या मजकुरासाठी वरील नमुना निवडा. स्वतंत्र मजकुरात कंपनीच्या
                      अटी लागू होत नाहीत.
                    </p>
                  )}
                  {!t.choosing && !t.profile && !dirty && !draft && !name && (
                    <button
                      className="link"
                      onClick={async () => {
                        const { sample } = await import("../lib/examples.js");
                        V(
                          sample(
                            t,
                            user.catalog.findIndex((x) => x.id === t.id),
                          ),
                        );
                        N("DEMO · " + t.name);
                        H(true);
                        E("");
                      }}
                    >
                      Load fictional example
                    </button>
                  )}
                  {name.startsWith("DEMO ·") && (
                    <p>
                      Example only. Contains fictional people and illustrative
                      terms. Do not sign.
                    </p>
                  )}
                  <label>
                    Draft name
                    <input
                      name="draftName"
                      value={name}
                      placeholder={t.name}
                      onChange={(e) => {
                        N(e.target.value);
                        H(true);
                      }}
                    />
                  </label>
                  {t.lang !== "en" && (
                    <label>
                      Word font
                      <select
                        value={legacy ? "legacy" : "unicode"}
                        onChange={(e) => {
                          K(e.target.value === "legacy");
                          H(true);
                        }}
                      >
                        <option value="legacy">
                          Kruti Dev 010 · review Roman spellings before export
                        </option>
                        <option value="unicode">
                          Unicode · compatibility copy
                        </option>
                      </select>
                    </label>
                  )}
                  <p>
                    * Required. Use the document language for names and details.
                    Use one paragraph per line for clauses. Confirm all
                    statements before signing. Only enter identification details
                    when needed.
                  </p>
                </section>
                {!t.choosing &&
                  groups.map((group) => {
                    const fields = t.fields.filter((f) => f.group === group);
                    return fields.length ? (
                      <section key={group} id={group}>
                        <h3>{group}</h3>
                        <div className="fields">
                          {fields.map((f) => (
                            <Field
                              key={f.key}
                              f={f}
                              value={v[keyOf(f.key)]}
                              update={(x) => update(keyOf(f.key), x)}
                            />
                          ))}
                        </div>
                      </section>
                    ) : null;
                  })}
              </>
            )}
            {!result && (
              <footer>
                {review ? (
                  <button
                    onClick={() => {
                      if (changes.length && confirmed) {
                        V(proofValues);
                        H(true);
                      }
                      R(false);
                      scrollTo(0, 0);
                    }}
                  >
                    Edit entries
                  </button>
                ) : (
                  <button disabled={busy} onClick={() => submit("save")}>
                    Save draft
                  </button>
                )}
                <button
                  disabled={
                    busy || (review && changes.length > 0 && !confirmed)
                  }
                  className="primary"
                  onClick={() => submit(review ? "generate" : "review")}
                >
                  {review ? "Generate DOCX" : "Review entries"} →
                </button>
              </footer>
            )}
          </div>
        )}
      </main>
    </>
  );
}

function CompanyReview({ v }) {
  const c = companyText(v);
  return (
    <>
      <h3>कार्यालयाचा मजकूर</h3>
      {[
        c.opening,
        c.receipt,
        c.description,
        v.share,
        c.edge,
        ...["पूर्वेस", "पश्चिमेस", "उत्तरेस", "दक्षिणेस"].map(
          (label, i) =>
            label + " :– " + v[["east", "west", "north", "south"][i]],
        ),
        ...c.tail,
        c.closing,
      ]
        .filter(Boolean)
        .map((x, i) => (
          <p
            key={i}
            style={{
              whiteSpace: "pre-line",
              fontSize: "1rem",
              color: "inherit",
            }}
          >
            {x}
          </p>
        ))}
    </>
  );
}
