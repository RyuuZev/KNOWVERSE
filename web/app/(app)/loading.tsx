export default function AppLoading() {
  return (
    <div className="empty" aria-busy="true" aria-live="polite" style={{ minHeight: "40vh" }}>
      <span className="spinner" aria-hidden="true" />
    </div>
  );
}
