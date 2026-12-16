import Link from "next/link";
export default function NotFound() {
  return (<section className="phero" data-scene="ambient"><div className="wrap">
    <p className="eyebrow">404</p><h1 className="phero__title">Page not found · الصفحة غير موجودة</h1>
    <p style={{ marginTop: 32, display: "flex", gap: 12 }}><Link className="btn btn--primary" href="/ar/">الرئيسية</Link><Link className="btn btn--ghost" href="/en/">Home</Link></p>
  </div></section>);
}
