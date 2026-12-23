"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState, useTransition } from "react";
import { removeItem, save } from "@/app/studio/actions";
import { shrink } from "@/lib/shrink";
import { KINDS, type Data, type Errors, type Field } from "@/lib/studio/fields";

type Props = { type: string; item: { id: string; data: Data; version: number } | null; onSaved?: () => void; done?: string };

const DONE: Record<string, string> = { publish: "Published. It's on the site now.", draft: "Saved as a draft. The site hasn't changed." };

/** The form for anything in the Studio, drawn from its field list in lib/studio/fields.ts. */
export function ItemForm({ type, item, onSaved, done }: Props) {
  const router = useRouter();
  const kind = KINDS[type];
  const [data, setData] = useState<Data>(item?.data ?? {});
  const [version, setVersion] = useState(item?.version ?? 0);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState(DONE[done ?? ""] ?? "");
  const [edited, setEdited] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [busy, start] = useTransition();

  useEffect(() => {
    if (!edited) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [edited]);

  const submit = (action: "publish" | "draft") =>
    start(async () => {
      setMessage("");
      const result = await save(type, item?.id ?? null, version, data, action).catch(() => ({ ok: false as const, error: "That didn't save. Check your connection and try again.", errors: undefined }));
      if (!result.ok) {
        setErrors(result.errors ?? {});
        setMessage(result.error ?? "Some fields need fixing.");
        return;
      }
      setErrors({});
      setEdited(false);
      setVersion(result.version);
      setMessage(DONE[action]);
      if (onSaved) onSaved();
      else if (!item) router.replace(`/studio/edit?type=${type}&item=${encodeURIComponent(result.item)}&done=${action}`);
    });

  return (
    <form
      className="studio-form"
      onSubmit={(e) => {
        e.preventDefault();
        submit("publish");
      }}
    >
      <Fields
        fields={kind.fields}
        data={data}
        errors={errors}
        path=""
        onChange={(next) => {
          setData(next);
          setEdited(true);
        }}
      />
      <footer>
        {message && <p role="status" className={Object.keys(errors).length || message.includes("didn't save") || message.startsWith("Someone") ? "studio-error" : undefined}>{message}</p>}
        <button className="studio-main" disabled={busy}>Publish</button>
        {type !== "text" && <button type="button" disabled={busy} onClick={() => submit("draft")}>Save as draft</button>}
        {item && !kind.single && (type !== "text" || version > 0) && (
          <button type="button" className="studio-remove" disabled={busy} onClick={() => (removing ? start(() => removeItem(type, item.id)) : setRemoving(true))}>
            {removing ? (type === "text" ? "Yes, use the original words" : "Yes, take it off the site") : type === "text" ? "Use the original words" : "Remove"}
          </button>
        )}
      </footer>
    </form>
  );
}

type FieldsProps = { fields: Field[]; data: Data; errors: Errors; path: string; onChange: (data: Data) => void };

function Fields({ fields, data, errors, path, onChange }: FieldsProps) {
  return fields.map((field) => (
    <OneField key={field.name} field={field} value={data[field.name]} errors={errors} path={path + field.name} onChange={(v) => onChange({ ...data, [field.name]: v })} />
  ));
}

function OneField({ field, value, errors, path, onChange }: { field: Field; value: unknown; errors: Errors; path: string; onChange: (v: unknown) => void }) {
  const id = useId();
  const error = errors[path];
  const common = { id, "aria-invalid": !!error, "aria-describedby": `${id}-note` };
  const text = typeof value === "string" || typeof value === "number" ? String(value) : "";
  const type = (e: { target: { value: string } }) => onChange(e.target.value);

  let input: React.ReactNode;
  switch (field.kind) {
    case "group":
      return (
        <fieldset>
          <legend>{field.label}</legend>
          <Fields fields={field.fields!} data={(value as Data) ?? {}} errors={errors} path={`${path}.`} onChange={onChange} />
        </fieldset>
      );
    case "list":
      return <ListField field={field} rows={(value as Data[]) ?? []} errors={errors} path={path} onChange={onChange} />;
    case "order":
      return <OrderField field={field} chosen={(value as string[]) ?? []} onChange={onChange} />;
    case "yesno":
      return (
        <label className="studio-tick">
          <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} /> {field.label}
        </label>
      );
    case "long":
      input = <textarea {...common} rows={text.length > 300 ? 10 : 4} value={text} onChange={type} />;
      break;
    case "lines":
      input = <textarea {...common} rows={Math.max(3, Math.min(12, (value as string[])?.length ?? 0))} value={((value as string[]) ?? []).join("\n")} onChange={(e) => onChange(e.target.value ? e.target.value.split("\n") : [])} />;
      break;
    case "choice":
      input = (
        <select {...common} value={text} onChange={type}>
          <option value="">Choose</option>
          {field.options!.map(([v, label]) => (
            <option key={v} value={v}>{label}</option>
          ))}
        </select>
      );
      break;
    case "image":
      input = <ImageField id={id} src={text} onChange={onChange} optional={!field.required} />;
      break;
    default:
      input = <input {...common} type={{ date: "date", number: "number", colour: "color" }[field.kind as "date"] ?? "text"} step="any" value={text} onChange={type} />;
  }
  return (
    <div className="studio-field">
      <label htmlFor={id}>{field.label}{!field.required && field.kind !== "image" && <span> (optional)</span>}</label>
      {input}
      <small id={`${id}-note`} className={error ? "studio-error" : undefined}>{error ?? field.help ?? (field.kind === "lines" ? "One per line." : "")}</small>
    </div>
  );
}

function ListField({ field, rows, errors, path, onChange }: { field: Field; rows: Data[]; errors: Errors; path: string; onChange: (v: Data[]) => void }) {
  const move = (i: number, by: number) => {
    const next = [...rows];
    next.splice(i + by, 0, ...next.splice(i, 1));
    onChange(next);
  };
  return (
    <fieldset>
      <legend>{field.label}</legend>
      {field.help && <small>{field.help}</small>}
      {errors[path] && <small className="studio-error">{errors[path]}</small>}
      {rows.map((row, i) => (
        <div key={i} className="studio-row">
          <Fields fields={field.fields!} data={row} errors={errors} path={`${path}.${i}.`} onChange={(next) => onChange(rows.map((r, n) => (n === i ? next : r)))} />
          <div>
            <button type="button" disabled={!i} onClick={() => move(i, -1)}>Move up</button>
            <button type="button" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>Move down</button>
            <button type="button" className="studio-remove" onClick={() => onChange(rows.filter((_, n) => n !== i))}>Remove</button>
          </div>
        </div>
      ))}
      {rows.length < (field.max ?? 30) && <button type="button" onClick={() => onChange([...rows, {}])}>Add one</button>}
    </fieldset>
  );
}

function OrderField({ field, chosen, onChange }: { field: Field; chosen: string[]; onChange: (v: string[]) => void }) {
  const move = (i: number, by: number) => {
    const next = [...chosen];
    next.splice(i + by, 0, ...next.splice(i, 1));
    onChange(next);
  };
  const name = (v: string) => field.options!.find(([o]) => o === v)?.[1] ?? v;
  return (
    <fieldset>
      <legend>{field.label}</legend>
      <ul className="studio-list">
        {chosen.map((v, i) => (
          <li key={v}>
            <span>{name(v)}</span>
            <button type="button" aria-label={`Move ${name(v)} up`} disabled={!i} onClick={() => move(i, -1)}>↑</button>
            <button type="button" aria-label={`Move ${name(v)} down`} disabled={i === chosen.length - 1} onClick={() => move(i, 1)}>↓</button>
            <button type="button" onClick={() => onChange(chosen.filter((o) => o !== v))}>Hide</button>
          </li>
        ))}
        {field.options!.filter(([v]) => !chosen.includes(v)).map(([v, label]) => (
          <li key={v} className="studio-hidden">
            <span>{label}, hidden</span>
            <button type="button" onClick={() => onChange([...chosen, v])}>Show</button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

function ImageField({ id, src, optional, onChange }: { id: string; src: string; optional: boolean; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const upload = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/studio/upload", { method: "POST", body: await shrink(file, 2000, 600 * 1024) });
      const result = await res.json();
      if (res.ok) onChange(result.src);
      else setError(result.error);
    } catch {
      setError("That photo didn't upload. Try another one.");
    }
    setBusy(false);
  };
  return (
    <div className="studio-image">
      {src && <img src={src} alt="" />}
      <input id={id} type="file" accept="image/*" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
      {busy && <small>Uploading…</small>}
      {error && <small role="alert" className="studio-error">{error}</small>}
      {src && optional && <button type="button" onClick={() => onChange("")}>Remove picture</button>}
    </div>
  );
}
