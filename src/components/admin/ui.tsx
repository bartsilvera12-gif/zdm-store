import Link from "next/link";

export function PageHead({ title, hint, action }: { title: string; hint?: string; action?: string }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-5xl md:text-6xl">{title}</h1>
        {hint && <p className="mt-2 max-w-2xl text-[14px] text-mute">{hint}</p>}
      </div>
      {action && (
        <button type="button" disabled title="No disponible en la vista de muestra" className="btn min-h-[46px] px-5">
          {action}
        </button>
      )}
    </header>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[14px] bg-white p-5 md:p-6 ${className}`}>{children}</div>;
}

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-[14px] bg-white">
      <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} className="label border-b border-line px-4 py-3.5 text-mute">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={head.length} className="px-4 py-8 text-center text-mute">
                Sin registros.
              </td>
            </tr>
          )}
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {r.map((c, j) => (
                <td key={j} className="px-4 py-3 align-middle tabular-nums">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pill({ children, tone = "soft" }: { children: React.ReactNode; tone?: "soft" | "solid" | "outline" }) {
  const cls = tone === "solid" ? "bg-ink text-white" : tone === "outline" ? "border border-line text-mute" : "bg-bone text-ink";
  return <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${cls}`}>{children}</span>;
}

export const yesNo = (v: boolean, yes = "Sí", no = "No") => <Pill tone={v ? "solid" : "outline"}>{v ? yes : no}</Pill>;

export function Thumb({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src.replace(/w=\d+/, "w=120")} alt="" className="h-14 w-11 rounded-md object-cover" /> : <span className="block h-14 w-11 rounded-md bg-bone" />;
}

export function Field({ label, value, area, wide }: { label: string; value: string | number; area?: boolean; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "md:col-span-2" : ""}`}>
      <span className="label mb-1.5 block text-mute">{label}</span>
      {area ? <textarea className="field" rows={3} defaultValue={String(value)} /> : <input className="field" defaultValue={String(value)} />}
    </label>
  );
}

export function Toggle({ label, on }: { label: string; on: boolean }) {
  return (
    <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[14px]">
      <input type="checkbox" defaultChecked={on} className="h-5 w-5 accent-[#080808]" />
      {label}
    </label>
  );
}

export function SaveBar({ back }: { back?: string }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button type="button" disabled className="btn">
        Guardar cambios
      </button>
      {back && (
        <Link href={back} className="btn btn-outline">
          Volver
        </Link>
      )}
      <p className="text-[13px] text-mute">Vista de muestra: el guardado todavía no está conectado.</p>
    </div>
  );
}
