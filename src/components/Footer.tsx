import { Logo } from './Logo';

const lastUpdated = new Date(__LAST_UPDATED__).toLocaleDateString(undefined, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export function Footer() {
  return (
    <footer className="app-footer">
      <Logo />
      <div className="app-footer__text">
        <p className="app-footer__credit">
          This timer was created by{' '}
          <a href="https://mfgonz.com" target="_blank" rel="noopener noreferrer">
            @mfgonz
          </a>{' '}
          con amor desde Panamá 🇵🇦
        </p>
        <p className="app-footer__updated ac-label">Last updated {lastUpdated}</p>
      </div>
    </footer>
  );
}
