import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  HeartHandshake,
  QrCode,
  Repeat,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { HelpTip } from '../components/common/HelpTip';
import { WordAudio } from '../components/audio/WordAudio';
import { QrCodeBox } from '../components/flashcards/QrCodeBox';
import { CardIllustration } from '../components/common/CardIllustration';
import { useApp } from '../contexts/AppContext';

export const HomePage: React.FC = () => {
  const { user } = useApp();

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section style={{ padding: '40px 0 36px' }}>
        <div className="container">
          <div
            className="grid-2"
            style={{ alignItems: 'center', gap: 36 }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <Logo size="lg" showTagline />
              <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.75rem)', fontWeight: 900 }}>
                Học tiếng Anh &amp; tiếng Trung qua tình huống thật — ba mẹ dễ dàng đồng hành mỗi ngày
              </h1>
              <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', lineHeight: 1.7 }}>
                <strong>Học hỏi, trưởng thành, nở hoa.</strong> ROSE kết hợp bộ thẻ vật lý{' '}
                <strong>ROSE Cards</strong> (có mã QR) và nền tảng tương tác <strong>ROSE App</strong>{' '}
                giúp trẻ tiểu học 6–11 tuổi nghe phát âm chuẩn ngôn ngữ, luyện trí nhớ chủ động và ôn
                tập đúng thời điểm — ngay cả khi ba mẹ không biết ngoại ngữ.
              </p>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
                <Link to="/dashboard" className="btn btn-primary btn-lg" id="home-start-btn">
                  <span>Bắt đầu học ngay</span>
                  <ArrowRight size={19} />
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg" id="home-login-btn">
                  <span>{user ? 'Quản lý tài khoản' : 'Đăng nhập phụ huynh'}</span>
                </Link>
                <Link to="/cards" className="btn btn-secondary btn-lg">
                  <QrCode size={18} />
                  <span>Xem bộ thẻ &amp; QR</span>
                </Link>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 16,
                  flexWrap: 'wrap',
                  fontSize: '0.86rem',
                  color: 'var(--color-text-muted)',
                  marginTop: 6,
                }}
              >
                <span>✓ 30 thẻ học hoàn chỉnh • 10 chủ đề đời sống</span>
                <span>✓ 2 giao diện Pastel Pink &amp; Sky Blue</span>
                <span>✓ Parent Guide tiếng Việt trong từng bài</span>
              </div>
            </div>

            <div
              className="card"
              style={{
                padding: 14,
                borderRadius: 'var(--radius-xl)',
                backgroundColor: 'var(--color-surface)',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <img
                src="/images/hero-learning.jpg"
                alt="Phụ huynh và trẻ tiểu học cùng học ngoại ngữ với bộ thẻ ROSE Cards có mã QR và máy tính bảng"
                style={{
                  width: '100%',
                  height: 'auto',
                  borderRadius: 'var(--radius-lg)',
                  objectFit: 'cover',
                }}
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  padding: '12px 6px 4px',
                }}
              >
                <span style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                  Thử nghe phát âm ngay (thẻ Quả táo):
                </span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <WordAudio word="Apple" lang="en" compact />
                  <WordAudio word="苹果" lang="zh" compact />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Inline Parent Quick Guide */}
      <section style={{ padding: '0 0 24px' }}>
        <div className="container">
          <HelpTip title="Ba mẹ mới dùng ROSE lần đầu? Xem hướng dẫn 30 giây tại đây" defaultOpen={false}>
            <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>
                <strong>Không cần biết tiếng Anh hay tiếng Trung:</strong> Mỗi bài học đều có phần{' '}
                <em>Dành cho ba mẹ – Parent Guide</em> bằng tiếng Việt và nút loa phát âm từng từ, câu,
                hội thoại.
              </li>
              <li>
                <strong>Chọn giao diện con thích:</strong> Góc trên có nút đổi giữa{' '}
                <em>Pastel Pink</em> và <em>Pastel Sky Blue</em> (hoàn toàn là sở thích màu sắc, không
                gắn giới tính).
              </li>
              <li>
                <strong>Quét mã QR hoặc chọn chủ đề:</strong> Quét QR trên thẻ ROSE Cards sẽ mở thẳng
                đúng bài học trên điện thoại mà không cần tìm kiếm.
              </li>
            </ol>
          </HelpTip>
        </div>
      </section>

      {/* ROSE Cards + ROSE App */}
      <section style={{ padding: '24px 0' }}>
        <div className="container">
          <div className="grid-2" style={{ gap: 24 }}>
            <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="badge">Thành phần 1</span>
                <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                  Học bằng tay &amp; mắt
                </span>
              </div>
              <h2 style={{ fontSize: '1.45rem' }}>ROSE Cards – Bộ thẻ học vật lý có mã QR</h2>
              <p style={{ color: 'var(--color-text-muted)' }}>
                Mỗi tấm thẻ là một tình huống giao tiếp gần gũi: hình minh họa trực quan, từ tiếng Anh
                – tiếng Trung giản thể, Pinyin đầy đủ dấu thanh, câu ví dụ, hướng dẫn ba mẹ và{' '}
                <strong>mã QR riêng dẫn thẳng tới đúng bài học</strong>.
              </p>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: 14,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '1.5px solid var(--color-border)',
                  flexWrap: 'wrap',
                }}
              >
                <CardIllustration illustrationKey="fruits-apple" size={96} label="Quả táo" />
                <div style={{ flex: 1, minWidth: 130 }}>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Apple • 苹果</div>
                  <div className="pinyin-text" style={{ fontSize: '0.9rem' }}>
                    píngguǒ
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                    Nghĩa: Quả táo
                  </div>
                  <Link
                    to="/lesson/fruits-apple"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 8 }}
                  >
                    Mở bài mẫu này
                  </Link>
                </div>
                <QrCodeBox cardId="fruits-apple" size={84} showCaption={false} />
              </div>
            </article>

            <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="badge">Thành phần 2</span>
                <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                  Nghe – Luyện – Ôn tập
                </span>
              </div>
              <h2 style={{ fontSize: '1.45rem' }}>ROSE App – Nền tảng học tập tương tác</h2>
              <p style={{ color: 'var(--color-text-muted)' }}>
                Bổ sung những điều thẻ giấy không thể làm một mình: phát âm tách biệt từng ngôn ngữ, 8
                dạng bài tập truy hồi chủ động, lịch ôn tập giãn cách theo từng hồ sơ trẻ và trang theo
                dõi tiến độ đơn giản cho phụ huynh.
              </p>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  fontSize: '0.94rem',
                }}
              >
                <li>
                  <Volume2 size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                  Phát âm từng từ, câu ví dụ và từng lượt hội thoại (không đọc chồng).
                </li>
                <li>
                  <Brain size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                  Active Recall: trẻ nhớ lại trước khi xem đáp án, kèm gợi ý và giải thích tiếng Việt.
                </li>
                <li>
                  <Repeat size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                  Spaced Repetition: 4 nút Again – Hard – Good – Easy tự tính ngày ôn tiếp theo.
                </li>
                <li>
                  <ShieldCheck size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                  Hồ sơ trẻ riêng biệt dưới tài khoản phụ huynh, hỗ trợ đồng bộ Cloud Firestore.
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* Two Languages */}
      <section style={{ padding: '24px 0' }}>
        <div className="container">
          <div style={{ marginBottom: 18 }}>
            <h2 style={{ fontSize: '1.6rem' }}>Hai ngôn ngữ trong cùng một tình huống sống</h2>
            <p style={{ color: 'var(--color-text-muted)', marginTop: 4 }}>
              Trẻ học từ vựng đặt trong câu nói và hội thoại ngắn quen thuộc thay vì học thuộc danh sách
              từ rời rạc.
            </p>
          </div>

          <div className="grid-2">
            <div className="card card-interactive">
              <div className="badge" style={{ marginBottom: 12 }}>
                English – Tiếng Anh
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>
                Tự nhiên, ngắn gọn, gần gũi bậc tiểu học
              </h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem', marginBottom: 14 }}>
                Tham khảo định hướng chủ đề giao tiếp tiểu học (gia đình, trường học, ăn uống, mua sắm,
                nhà hàng, giao thông). Biên soạn mới 100% cho ROSE, không sao chép sách có bản quyền.
              </p>
              <Link to="/topics?lang=en" className="btn btn-secondary btn-sm">
                <BookOpen size={15} />
                <span>Khám phá bài học Tiếng Anh</span>
              </Link>
            </div>

            <div className="card card-interactive">
              <div className="badge" style={{ marginBottom: 12 }}>
                中文 – Tiếng Trung giản thể
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>
                Chữ Hán giản thể, Pinyin đủ dấu thanh &amp; phát âm tách biệt
              </h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem', marginBottom: 14 }}>
                Nút loa tiếng Trung chỉ đọc chữ Hán chuẩn giọng <code>zh-CN</code> (không đọc kèm Pinyin
                hay tiếng Việt), giúp trẻ làm quen thanh điệu nhẹ nhàng.
              </p>
              <Link to="/topics?lang=zh" className="btn btn-secondary btn-sm">
                <BookOpen size={15} />
                <span>Khám phá bài học Tiếng Trung</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Methodology & Parent Benefits */}
      <section style={{ padding: '24px 0' }}>
        <div className="container">
          <div className="grid-3">
            <div className="card">
              <div className="badge" style={{ marginBottom: 12 }}>
                <Brain size={14} /> Active Recall
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 8 }}>Truy hồi chủ động</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                Thay vì chỉ nhìn lại mặt chữ, trẻ được thử nhớ từ qua hình ảnh, nghe chọn, điền từ, sắp
                xếp câu và chọn câu theo tình huống. Luôn có gợi ý và giải thích tiếng Việt.
              </p>
            </div>

            <div className="card">
              <div className="badge" style={{ marginBottom: 12 }}>
                <Repeat size={14} /> Spaced Repetition
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 8 }}>Ôn tập ngắt quãng (thử nghiệm)</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                Hệ thống tự tính lần ôn kế tiếp từ 1 phút đến tối đa 30 ngày theo 4 mức tự đánh giá. Đây
                là tham số thử nghiệm MVP cần tiếp tục kiểm chứng với trẻ tiểu học.
              </p>
            </div>

            <div className="card">
              <div className="badge" style={{ marginBottom: 12 }}>
                <HeartHandshake size={14} /> Dành cho phụ huynh
              </div>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 8 }}>
                Đồng hành nhẹ nhàng không cần giỏi ngoại ngữ
              </h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                Ba mẹ chỉ cần đọc Parent Guide tiếng Việt, bấm nút loa mẫu cho con nghe và xem báo cáo
                từ nào con đã nhớ, từ nào cần ôn thêm — không gây áp lực điểm số.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Guide */}
      <section style={{ padding: '24px 0' }}>
        <div className="container">
          <div className="card-soft">
            <h2 style={{ fontSize: '1.45rem', marginBottom: 16 }}>
              Hướng dẫn sử dụng ROSE chỉ với 4 bước đơn giản
            </h2>
            <div className="grid-4">
              {[
                {
                  step: 'Bước 1',
                  title: 'Tạo hồ sơ cho con',
                  desc: 'Nhập biệt danh, chọn nhóm tuổi và màu pastel con yêu thích.',
                },
                {
                  step: 'Bước 2',
                  title: 'Quét QR hoặc chọn chủ đề',
                  desc: 'Mở đúng bài học tương ứng với thẻ ROSE Card trên tay.',
                },
                {
                  step: 'Bước 3',
                  title: 'Nghe loa & luyện tập',
                  desc: 'Làm theo Parent Guide, bấm loa nghe phát âm và làm 1 bài luyện ngắn.',
                },
                {
                  step: 'Bước 4',
                  title: 'Tự đánh giá & theo dõi',
                  desc: 'Chọn Again / Hard / Good / Easy để hệ thống hẹn ngày ôn tiếp theo.',
                },
              ].map((item) => (
                <div key={item.step} className="card" style={{ padding: 18 }}>
                  <span className="badge" style={{ marginBottom: 10 }}>
                    {item.step}
                  </span>
                  <h3 style={{ fontSize: '1rem', marginBottom: 6 }}>{item.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Honest Product Status Matrix */}
      <section style={{ padding: '24px 0 40px' }}>
        <div className="container">
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Sparkles size={20} />
              <h2 style={{ fontSize: '1.3rem' }}>Minh bạch trạng thái phiên bản MVP hiện tại</h2>
            </div>
            <div className="grid-3" style={{ gap: 16 }}>
              <div>
                <span className="badge badge-success" style={{ marginBottom: 8 }}>
                  Đã triển khai hoạt động
                </span>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', lineHeight: 1.7 }}>
                  <li>30 thẻ song ngữ Anh–Trung (10 chủ đề) + SVG minh họa</li>
                  <li>Phát âm Web Speech API (từ, câu, hội thoại)</li>
                  <li>Parent Guide tiếng Việt trong mọi bài học</li>
                  <li>8 dạng bài tập Active Recall + giải thích</li>
                  <li>Thuật toán Spaced Repetition + 2 giao diện pastel</li>
                  <li>Mã QR riêng cho từng thẻ + mẫu in ROSE Cards</li>
                  <li>Mã tích hợp Firebase Auth (Google &amp; OTP) &amp; Firestore</li>
                </ul>
              </div>
              <div>
                <span className="badge badge-warning" style={{ marginBottom: 8 }}>
                  Đang thử nghiệm / Cần cấu hình
                </span>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', lineHeight: 1.7 }}>
                  <li>Đồng bộ đám mây thật cần biến môi trường dự án Firebase (.env)</li>
                  <li>Lịch ôn SRS là bộ tham số thử nghiệm, cần đo với trẻ 6–11 tuổi</li>
                  <li>Âm thanh đang dùng Web Speech API (chưa có thu âm bản ngữ)</li>
                  <li>Gợi ý ôn tập ở trang phụ huynh dựa trên quy tắc dữ liệu</li>
                </ul>
              </div>
              <div>
                <span className="badge badge-info" style={{ marginBottom: 8 }}>
                  Dự kiến giai đoạn sau
                </span>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', lineHeight: 1.7 }}>
                  <li>Bản thu âm người bản ngữ được giáo viên thẩm định</li>
                  <li>Phân tích dữ liệu học tập sâu và đề xuất lộ trình nâng cao</li>
                  <li>AI tạo bài tập &amp; nhận xét câu đặt (chỉ khi đã kiểm chứng MVP)</li>
                  <li>Cổng dành cho giáo viên và trung tâm ngoại ngữ</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
