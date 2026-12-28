import { AdminContact } from "@/components/admin-contact";
import { RewatchChart } from "@/components/rewatch-chart";
import { SiteHeader } from "@/components/site-header";
import { StartLink } from "@/components/start-link";
import { WeekBook } from "@/components/week-book";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className={`wrap ${styles.hero}`}>
          <div className={styles.intro}>
            <h1>
              <span>Học theo từng tuần,</span> <span>biết rõ mình đang ở đâu.</span>
            </h1>
            <div className={styles.lead}>
              <p>Bài học và video mở dần theo lịch của lớp. Học xong bài nào, đánh dấu bài đó.</p>
              <StartLink />
            </div>
          </div>
          <WeekBook />
        </section>

        <section className={`wrap ${styles.sides}`}>
          <h2>Một khóa học, nhìn từ hai phía</h2>
          <div className={styles.spread}>
            <div>
              <h3>Sinh viên</h3>
              <ul>
                <li>
                  <strong>Vào lớp bằng mã.</strong> Giảng viên đưa mã, bạn nhập một lần là xong.
                </li>
                <li>
                  <strong>Biết tuần này học gì.</strong> Tuần chưa tới vẫn thấy tên bài, đến ngày thì mở.
                </li>
                <li>
                  <strong>Xem video ngay trong bài.</strong> Tua lại đoạn khó bao nhiêu lần cũng được.
                </li>
              </ul>
            </div>
            <div>
              <h3>Giảng viên</h3>
              <ul>
                <li>
                  <strong>Soạn trước, mở sau.</strong> Khóa học ở dạng nháp cho tới khi bạn sẵn sàng.
                </li>
                <li>
                  <strong>Đặt lịch một lần.</strong> Chọn ngày bắt đầu và số tuần, các tuần tự mở theo lịch.
                </li>
                <li>
                  <strong>Thấy tiến độ từng người.</strong> Ai đã học mấy bài, xem ngay trong danh sách lớp.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.next}>
          <div className={`wrap ${styles.nextInner}`}>
            <div>
              <h2>Sắp tới: nhận ra sớm bạn nào đang cần giúp</h2>
              <p>
                Đoạn video nào cả lớp phải tua lại, và ai xem rồi mà quiz vẫn sai? Ghép hai dữ liệu này, giảng viên biết
                nên giảng lại phần nào và hỏi thăm ai, trước khi tới kỳ thi.
              </p>
              <p className={styles.status}>Phần này đang được phát triển.</p>
            </div>
            <RewatchChart />
          </div>
        </section>
      </main>
      <footer className={`wrap ${styles.footer}`}>
        <p>
          <strong>Bạn là giảng viên?</strong> <AdminContact />
        </p>
      </footer>
    </>
  );
}
