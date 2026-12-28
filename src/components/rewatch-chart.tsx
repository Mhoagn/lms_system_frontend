import styles from "./rewatch-chart.module.css";

/** A made-up example of how often a class replays each part of one lecture video. */
export function RewatchChart() {
  return (
    <figure className={styles.figure}>
      <svg
        viewBox="36 20 508 256"
        role="img"
        aria-label="Ví dụ biểu đồ số lần tua lại của một video 12 phút. Số lần tăng vọt quanh phút thứ 6."
      >
        <g className={styles.grid}>
          <path d="M40 60h500M40 120h500M40 180h500M40 240h500" />
          <path className={styles.axis} d="M40 240h500" />
        </g>
        <path
          className={styles.line}
          d="M40 226C70 222 84 212 110 214S150 224 176 216 214 196 234 168 258 72 284 70 316 150 338 190 380 214 408 206 446 212 470 220 516 228 540 230"
        />
        <path
          className={styles.circle}
          d="M296 38C262 28 238 46 240 74c2 27 26 38 52 34 28-4 42-22 38-44-4-20-24-30-52-24"
        />
        <g className={styles.labels}>
          <text x="40" y="266">
            0 phút
          </text>
          <text x="290" y="266" textAnchor="middle">
            6 phút
          </text>
          <text x="540" y="266" textAnchor="end">
            12 phút
          </text>
        </g>
        <text className={styles.remark} x="348" y="62">
          Cả lớp tua lại
        </text>
        <text className={styles.remark} x="348" y="90">
          đoạn này
        </text>
      </svg>
      <figcaption>Số lần tua lại theo từng phút, số liệu minh họa</figcaption>
    </figure>
  );
}
