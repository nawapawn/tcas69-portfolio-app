import Link from "next/link";
import NextImage from "next/image";
import { ArrowRight, BookOpen, ClipboardCheck, FileText, GraduationCap, Image, Users } from "lucide-react";

const steps = [
  { title: "กรอกข้อมูลส่วนตัว", description: "ประวัติการศึกษาและช่องทางติดต่อ", icon: FileText },
  { title: "เพิ่มรูปภาพผลงาน", description: "รวมกิจกรรมและความสามารถที่อยากนำเสนอ", icon: Image },
  { title: "ตรวจและบันทึก", description: "ตรวจข้อมูลก่อนบันทึกแฟ้มสะสมผลงาน", icon: ClipboardCheck },
];

export default function HomePage() {
  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-kicker"><GraduationCap size={20} aria-hidden="true" /> TCAS69 Portfolio</p>
          <h1 id="hero-title">แฟ้มสะสมผลงาน<br /><span>เพื่อเข้ามหาวิทยาลัย</span></h1>
          <p className="hero-description">รวมข้อมูลการเรียน กิจกรรม และผลงานของคุณไว้ในที่เดียว พร้อมให้อาจารย์เปิดดูและตรวจสอบ</p>
          <div className="hero-actions"><Link href="/student" className="hero-action">เริ่มสร้าง Portfolio <ArrowRight size={19} aria-hidden="true" /></Link><Link href="/teacher" className="hero-secondary">ดูรายชื่อแฟ้ม</Link></div>
        </div>
        <div className="portfolio-art" aria-hidden="true">
          <NextImage src="/images/portfolio-hero.webp" alt="" width={1774} height={887} priority className="hero-illustration" />
        </div>
      </section>
      <section className="workflow" aria-labelledby="workflow-title">
          <h2 id="workflow-title">ขั้นตอนการสร้าง Portfolio</h2>
          <ol>
            {steps.map(({ title, description, icon: Icon }) => (
              <li key={title}>
                <span className="step-icon"><Icon size={21} aria-hidden="true" /></span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </li>
            ))}
          </ol>
      </section>

      <section className="role-section" aria-labelledby="role-title">
        <h2 id="role-title">พื้นที่ใช้งาน</h2>
        <div className="role-grid">
          <Link href="/student" className="role-card">
            <span className="role-icon"><GraduationCap size={27} aria-hidden="true" /></span>
            <div><h3>สำหรับนักเรียน</h3><p>กรอกประวัติและเพิ่มรูปภาพผลงาน</p></div>
            <ArrowRight className="role-arrow" size={21} aria-hidden="true" />
          </Link>
          <Link href="/teacher" className="role-card teacher-card">
            <span className="role-icon"><Users size={25} aria-hidden="true" /></span>
            <div><h3>สำหรับอาจารย์</h3><p>ดูรายชื่อและตรวจสอบแฟ้มสะสมผลงาน</p></div>
            <ArrowRight className="role-arrow" size={21} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <footer className="site-footer">
        <span><BookOpen size={17} aria-hidden="true" /> © TCAS69 Portfolio</span>
        <nav aria-label="ลิงก์ท้ายหน้า"><Link href="/student">นักเรียน</Link><Link href="/teacher">อาจารย์</Link></nav>
      </footer>
    </div>
  );
}
