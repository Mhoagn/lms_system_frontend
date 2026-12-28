import styles from "./auth-page.module.css";
import { Brand } from "./site-header";

/** The sheet of paper that holds the login and register forms. */
export function AuthPage({
  title,
  intro,
  children,
  footer,
}: {
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className={`paper ${styles.page}`}>
      <header className={styles.top}>
        <Brand />
      </header>
      <main className={styles.sheet}>
        <h1>{title}</h1>
        {intro && <p className={styles.intro}>{intro}</p>}
        {children}
        {footer && <div className={styles.footer}>{footer}</div>}
      </main>
    </div>
  );
}
