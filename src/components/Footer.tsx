const lastUpdated = new Date(__LAST_UPDATED__).toLocaleDateString(undefined, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export function Footer() {
  return (
    <footer className="app-footer">
      <p>
        This timer was created by <strong>@mfgonz</strong> con amor desde Panamá 🇵🇦
      </p>
      <p className="app-footer__updated">Last updated {lastUpdated}</p>
    </footer>
  );
}
