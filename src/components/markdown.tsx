import ReactMarkdown from "react-markdown";
import styles from "./markdown.module.css";

/** Shows lesson content. HTML inside the text is not run, it is left out. Headings start at h2: the page has its own h1. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className={styles.content}>
      <ReactMarkdown skipHtml components={{ h1: "h2", h2: "h3", h3: "h4", h4: "h5", h5: "h6" }}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
