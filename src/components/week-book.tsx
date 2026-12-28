import styles from "./week-book.module.css";

/** Lessons per week in the sample course: true is done, false is not done yet. */
const WEEKS: { done: boolean[]; opens?: string }[] = [
  { done: [true, true, true] },
  { done: [true, true] },
  { done: [true, true, true] },
  { done: [true, false, false] },
  { done: [false, false], opens: "19/1" },
  { done: [false, false, false], opens: "26/1" },
];
const CURRENT = 3;

/** An example course drawn as a notebook page: weeks open one after another, finished lessons get a tick. */
export function WeekBook() {
  let tick = 0;
  return (
    <figure className={styles.book}>
      <div
        className={`paper ${styles.sheet}`}
        role="img"
        aria-label="Ví dụ một khóa học sáu tuần: ba tuần đầu đã học xong, tuần 4 đang học được một trên ba bài, tuần 5 mở ngày 19/1 và tuần 6 mở ngày 26/1."
      >
        <div className={styles.weeks} aria-hidden="true">
          {WEEKS.map((week, index) => (
            <div key={index} className={week.opens ? `${styles.week} ${styles.locked}` : styles.week}>
              <span className={styles.name}>
                <span className={styles.long}>Tuần </span>
                {index + 1}
                {index === CURRENT && (
                  <svg className={styles.circle} viewBox="0 0 100 48" preserveAspectRatio="none">
                    <path pathLength="1" d="M58 4C28 1 5 10 4 25c-1 14 22 20 48 19 27-1 45-9 44-22C95 9 70 3 40 7" />
                  </svg>
                )}
              </span>
              {week.done.map((done, lesson) => (
                <span key={lesson} className={styles.lesson}>
                  {done && (
                    <svg viewBox="0 0 24 24" style={{ "--order": tick++ } as React.CSSProperties}>
                      <path pathLength="1" d="m4 13 5.5 6L21 5" />
                    </svg>
                  )}
                </span>
              ))}
              {week.opens && <span className={styles.opens}>mở {week.opens}</span>}
              {index === CURRENT && <span className={styles.remark}>Còn 2 bài tuần này</span>}
            </div>
          ))}
        </div>
      </div>
      <figcaption>Ví dụ một khóa học sáu tuần</figcaption>
    </figure>
  );
}
