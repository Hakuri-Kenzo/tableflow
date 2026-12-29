"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { menu } from "@/lib/data";
import { useForm, type Errors } from "@/lib/form";
import { price } from "@/lib/menu";
import { photoUrl } from "@/lib/photo-url";
import { SECTIONS, TAGS, type MenuItem, type Section, type Tag } from "@/lib/types";
import { newId } from "@/lib/utils";
import { Button } from "../ui/button";
import { Confirm, Dialog } from "../ui/dialog";
import { Field, FormFailure, inputClass } from "../ui/field";
import { toast, withToast } from "../ui/toast";

export function MenuManager({ rows }: { rows: MenuItem[] }) {
  const [editing, setEditing] = useState<MenuItem | "new" | null>(null);
  const [removing, setRemoving] = useState<MenuItem | null>(null);
  return (
    <>
      <Button className="mb-4" onClick={() => setEditing("new")}><Plus className="size-4" aria-hidden /> Add dish</Button>
      {SECTIONS.map((s) => {
        const items = rows.filter((m) => m.section === s).sort((a, b) => a.position - b.position);
        return items.length > 0 && (
          <section key={s} className="mt-8">
            <h2 className="text-2xl">{s}</h2>
            <ul className="mt-3">
              {items.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line py-3">
                  <div className="min-w-40 flex-1"><p className="font-semibold">{m.name}</p><p className="text-sm text-muted">{price(m.price)}</p></div>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-accent" checked={m.available} aria-label={`${m.name} is on today`} onChange={(e) => withToast(() => menu.update(m.id, { available: e.target.checked }), `${m.name} is ${e.target.checked ? "on" : "off"} today`)} /> On today</label>
                  <div className="flex"><Button look="quiet" small aria-label={`Edit ${m.name}`} onClick={() => setEditing(m)}><Pencil className="size-4" aria-hidden /> Edit</Button><Button look="quiet" small aria-label={`Delete ${m.name}`} onClick={() => setRemoving(m)}><Trash2 className="size-4" aria-hidden /> Delete</Button></div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? "Add dish" : `Edit ${editing?.name ?? ""}`}>
        {editing && <DishForm dish={editing === "new" ? null : editing} last={Math.max(0, ...rows.map((m) => m.position))} onDone={() => setEditing(null)} />}
      </Dialog>
      <Confirm open={Boolean(removing)} title={`Delete ${removing?.name}?`} body="It leaves the menu for good. To take it off for one day, untick “On today” instead." action="Delete dish" onClose={() => setRemoving(null)} onConfirm={() => removing && withToast(() => menu.remove(removing.id), `${removing.name} deleted`)} />
    </>
  );
}

interface Values { name: string; section: Section; price: string; description: string; image: string; tags: Tag[] }

function validate(v: Values): Errors<Values> {
  const e: Errors<Values> = {};
  if (v.name.trim().length < 2) e.name = "Enter the name of the dish.";
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(v.price.trim()) || Number(v.price) <= 0) e.price = "Enter an amount such as 14 or 14.50.";
  if (v.description.trim().length < 5) e.description = "Say what is in it.";
  if (v.image && !/^https:\/\/\S+$/.test(v.image.trim())) e.image = "Enter a full link starting with https://, or leave it blank.";
  return e;
}

function DishForm({ dish: m, last, onDone }: { dish: MenuItem | null; last: number; onDone: () => void }) {
  const form = useForm<Values>({ name: m?.name ?? "", section: m?.section ?? "Small plates", price: m ? String(m.price / 100) : "", description: m?.description ?? "", image: m?.image ? photoUrl(m.image, 1100) : "", tags: m?.tags ?? [] }, validate);
  const v = form.values;
  return (
    <form noValidate className="space-y-5" onSubmit={form.submit(async (x) => {
      const record = { name: x.name.trim(), section: x.section, price: Math.round(Number(x.price) * 100), description: x.description.trim(), image: x.image.trim() || null, tags: x.tags };
      if (m) await menu.update(m.id, record);
      else await menu.insert({ id: newId("dish"), ...record, available: true, position: last + 1 });
      toast(m ? `${record.name} updated` : `${record.name} added to the menu`);
      onDone();
    })}>
      <Field {...form.field("name")} label="Dish"><input {...form.field("name").control} className={inputClass} value={v.name} onChange={(e) => form.set("name", e.target.value)} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field {...form.field("section")} label="Section"><select {...form.field("section").control} className={inputClass} value={v.section} onChange={(e) => form.set("section", e.target.value as Section)}>{SECTIONS.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field {...form.field("price")} label="Price in USD"><input {...form.field("price").control} inputMode="decimal" className={inputClass} value={v.price} onChange={(e) => form.set("price", e.target.value)} /></Field>
      </div>
      <Field {...form.field("description")} label="Description"><textarea {...form.field("description").control} rows={2} className={inputClass} value={v.description} onChange={(e) => form.set("description", e.target.value)} /></Field>
      <Field {...form.field("image")} label="Photo link (optional)"><input {...form.field("image").control} className={inputClass} value={v.image} onChange={(e) => form.set("image", e.target.value)} /></Field>
      <fieldset><legend className="text-sm font-medium">Dietary notes</legend><div className="grid grid-cols-2">
        {TAGS.map((t) => <label key={t} className="flex min-h-11 cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-accent" checked={v.tags.includes(t)} onChange={(e) => form.set("tags", e.target.checked ? [...v.tags, t] : v.tags.filter((x) => x !== t))} />{t}</label>)}
      </div></fieldset>
      <FormFailure message={form.failure} />
      <div className="flex justify-end gap-3"><Button look="outline" onClick={onDone}>Cancel</Button><Button type="submit" busy={form.busy}>{m ? "Save changes" : "Add dish"}</Button></div>
    </form>
  );
}
