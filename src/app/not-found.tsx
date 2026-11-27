import { TopBar } from "@/components/TopBar";

export default function NotFound() {
  return (
    <>
      <TopBar />
      <main id="main" className="page">
        <div className="col">
          <p className="lab">Not found</p>
          <h1>This page isn&apos;t in the journal.</h1>
          <p className="lede">
            <a href="/">← Back to all case studies</a>
          </p>
        </div>
      </main>
    </>
  );
}
