import { Ridge } from "./Mountain";

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <header className="pagehead">
      <div className="wrap">
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
        {children}
      </div>
      <Ridge />
    </header>
  );
}
