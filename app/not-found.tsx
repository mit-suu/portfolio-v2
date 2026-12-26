export default function NotFound() {
  return (
    <main style={{ minHeight: "100svh", display: "grid", placeContent: "center", justifyItems: "center", gap: 20, padding: 24, textAlign: "center", color: "#15171c", background: "#fff", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ margin: 0, fontSize: "clamp(2rem, 6vw, 4rem)", letterSpacing: "-.04em" }}>This page does not exist.</h1>
      {/* A full page load: the site at "/" is a static file, not an app route. */}
      <a href="/" style={{ color: "#1f5d3d", fontSize: 18 }}>See the films</a>
    </main>
  );
}
