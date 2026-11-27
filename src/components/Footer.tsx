export function Footer({ label }: { label: string }) {
  return (
    <footer className="foot">
      Freedom to Fail · {label}
      <nav aria-label="Footer">
        <a href="/">Founder wall</a>
        <a href="/explore">Explore</a>
        <a href="/quiz">Find your founder</a>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
      </nav>
    </footer>
  );
}
