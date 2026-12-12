"use client";

import useStore, { Portfolio } from "../../store/useStore";
import { useState, useMemo, useRef, useEffect } from "react";
import {
  User,
  GraduationCap,
  BookOpen,
  MapPin,
  Phone,
  Sparkles,
  ClipboardList,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  FolderOpen,
} from "lucide-react";

type SortKeys = "gpa" | "major" | "firstName";
type SortDirection = "asc" | "desc";

export default function TeacherPage() {
  const portfolios = useStore((s) => s.portfolios);
  const [selected, setSelected] = useState<Portfolio | null>(null);
  const detailDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (selected && !detailDialog.current?.open) detailDialog.current?.showModal(); }, [selected]);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [major, setMajor] = useState("");
  const [minimumGpa, setMinimumGpa] = useState("");
  const [sort, setSort] = useState<SortKeys>("gpa");
  const [direction, setDirection] = useState<SortDirection>("desc");

  const majors = useMemo(() => [...new Set(portfolios.map((p) => p.major))]
    .sort((a, b) => a.localeCompare(b, "th")), [portfolios]);

  const results = useMemo(() => {
    const name = query.trim().toLocaleLowerCase();
    return portfolios.filter((p) =>
      `${p.firstName} ${p.lastName}`.toLocaleLowerCase().includes(name)
      && (!major || p.major === major)
      && (!minimumGpa || p.gpa >= Number(minimumGpa))
    ).sort((a, b) => {
      const order = sort === "gpa" ? a.gpa - b.gpa : a[sort].localeCompare(b[sort], "th");
      return direction === "asc" ? order : -order;
    });
  }, [portfolios, query, major, minimumGpa, sort, direction]);

  function viewPortfolio(portfolio: Portfolio) {
    setSelected(portfolio);
    setPhotoIndex(0);
  }

  function detailsButton(portfolio: Portfolio) {
    return (
      <button type="button" className="action-button" onClick={() => viewPortfolio(portfolio)}>
        <Eye size={17} aria-hidden="true" /> ดูรายละเอียด
      </button>
    );
  }
  const handleNextPhoto = () => {
    if (selected && selected.photos) {
      setPhotoIndex((prevIndex) =>
        prevIndex === selected.photos.length - 1 ? 0 : prevIndex + 1
      );
    }
  };

  const handlePrevPhoto = () => {
    if (selected && selected.photos) {
      setPhotoIndex((prevIndex) =>
        prevIndex === 0 ? selected.photos.length - 1 : prevIndex - 1
      );
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="space-y-5">
        <header className="page-heading">
          <h1>รายชื่อแฟ้มสะสมผลงาน</h1>
          <p>เลือกนักเรียนเพื่อดูข้อมูลและรูปภาพผลงาน</p>
        </header>

        <section className="form-section space-y-4" aria-label="ค้นหาและกรองแฟ้มสะสมผลงาน">
          <div className="dashboard-filters">
            <label>ค้นหานักเรียน
              <span className="search-field"><Search size={17} aria-hidden="true" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ชื่อหรือนามสกุล" />
              </span>
            </label>
            <label>สาขาที่เลือก
              <select value={major} onChange={(e) => setMajor(e.target.value)}>
                <option value="">ทุกสาขา</option>
                {majors.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
            <label>GPA ขั้นต่ำ
              <select value={minimumGpa} onChange={(e) => setMinimumGpa(e.target.value)}>
                <option value="">ทุกระดับ</option>
                <option value="2">2.00</option><option value="2.5">2.50</option>
                <option value="3">3.00</option><option value="3.5">3.50</option>
              </select>
            </label>
            <label>เรียงตาม
              <select value={`${sort}:${direction}`} onChange={(e) => {
                const [key, order] = e.target.value.split(":") as [SortKeys, SortDirection];
                setSort(key);
                setDirection(order);
              }}>
                <option value="gpa:desc">GPA สูงไปต่ำ</option>
                <option value="gpa:asc">GPA ต่ำไปสูง</option>
                <option value="firstName:asc">ชื่อ ก–ฮ</option>
                <option value="firstName:desc">ชื่อ ฮ–ก</option>
                <option value="major:asc">สาขา ก–ฮ</option>
                <option value="major:desc">สาขา ฮ–ก</option>
              </select>
            </label>
          </div>
          <div className="results-summary">
            <p role="status">แสดง {results.length} จาก {portfolios.length} แฟ้ม</p>
            {(query || major || minimumGpa) && (
              <button type="button" onClick={() => { setQuery(""); setMajor(""); setMinimumGpa(""); }}>ล้างตัวกรอง</button>
            )}
          </div>
        </section>

        {results.length === 0 ? (
          <div className="form-section grid justify-items-center gap-2 py-10 text-center">
            <span className="role-icon"><FolderOpen size={25} aria-hidden="true" /></span>
            <h2 className="font-bold">{portfolios.length ? "ไม่พบแฟ้มที่ตรงกับตัวกรอง" : "ยังไม่มีข้อมูล Portfolio"}</h2>
            <p className="text-sm text-slate-600">{portfolios.length ? "ลองเปลี่ยนคำค้นหาหรือตัวกรอง" : "เมื่อมีนักเรียนส่งแฟ้มสะสมผลงาน ข้อมูลจะแสดงที่นี่"}</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white md:block">
              <table className="portfolio-table">
                <thead><tr>
                  {["นักเรียน", "GPA", "สาขาที่เลือก", "การดำเนินการ"].map((label) => <th key={label} scope="col">{label}</th>)}
                </tr></thead>
                <tbody>{results.map((p) => (
                  <tr key={p.id}>
                    <th scope="row"><span className="student-name">{p.firstName} {p.lastName}</span><small>{p.school}</small></th>
                    <td><span className="gpa-badge">{p.gpa.toFixed(2)}</span></td>
                    <td>{p.major}</td>
                    <td>{detailsButton(p)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <ul className="grid gap-3 md:hidden">
              {results.map((p) => (
                <li key={p.id} className="form-section grid min-w-0 gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-w-0 break-words font-bold">{p.firstName} {p.lastName}</h2>
                    <span className="gpa-badge shrink-0">GPA {p.gpa.toFixed(2)}</span>
                  </div>
                  <p className="break-words text-sm text-slate-600">{p.school} · {p.major}</p>
                  {detailsButton(p)}
                </li>
              ))}
            </ul>
          </>
        )}
        {/* Modal for Details */}
        {selected && (
          <dialog ref={detailDialog} aria-labelledby="portfolio-detail-title" onClose={() => setSelected(null)} className="m-auto w-[calc(100%-24px)] max-w-2xl rounded-xl backdrop:bg-slate-900/70">
            <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-full overflow-y-auto p-5 pr-10 sm:p-8 sm:pr-12 space-y-6">
              <button
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
                aria-label="ปิดรายละเอียด" onClick={() => detailDialog.current?.close()}
              >
                <X className="h-6 w-6" />
              </button>
              <div className="flex items-center space-x-4 mb-4">
                <User className="h-10 w-10 text-emerald-600" />
                <div>
                  <h3 id="portfolio-detail-title" className="break-words text-2xl font-bold text-emerald-800">
                    {selected.firstName} {selected.lastName}
                  </h3>
                  <p className="text-gray-500">{selected.school}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 text-sm">
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2 text-emerald-500" />
                  <strong>ที่อยู่:</strong> {selected.address}
                </div>
                <div className="flex items-center">
                  <Phone className="h-5 w-5 mr-2 text-emerald-500" />
                  <strong>เบอร์:</strong> {selected.phone}
                </div>
                <div className="flex items-center">
                  <GraduationCap className="h-5 w-5 mr-2 text-emerald-500" />
                  <strong>สาขา:</strong> {selected.major}
                </div>
                <div className="flex items-center">
                  <BookOpen className="h-5 w-5 mr-2 text-emerald-500" />
                  <strong>มหาลัย:</strong> {selected.university}
                </div>
                <div className="flex items-center">
                  <Sparkles className="h-5 w-5 mr-2 text-emerald-500" />
                  <strong>ความสามารถพิเศษ:</strong> {selected.skills || "ไม่มี"}
                </div>
                <div className="flex items-center md:col-span-2">
                  <ClipboardList className="h-5 w-5 mr-2 text-emerald-500" />
                  <strong>เหตุผล:</strong> {selected.reason || "ไม่มี"}
                </div>
              </div>

              {selected.photos?.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold text-emerald-700 mb-2 flex items-center">
                    <Eye className="h-5 w-5 mr-2" /> รูปภาพและผลงาน
                  </h4>
                  <div className="relative overflow-hidden rounded-xl shadow-md">
                    <img
                      src={selected.photos[photoIndex]}
                      alt={`รูปผลงาน ${photoIndex + 1}`} decoding="async"
                      className="w-full max-h-80 object-contain bg-slate-100 rounded-xl"
                      style={{ height: "400px" }}
                    />
                    <div className="absolute top-1/2 left-0 right-0 flex justify-between transform -translate-y-1/2 p-2">
                      <button
                        type="button"
                        className="bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
                        onClick={handlePrevPhoto}
                        aria-label="Previous photo"
                      >
                        <ChevronLeft />
                      </button>
                      <button
                        type="button"
                        className="bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all"
                        onClick={handleNextPhoto}
                        aria-label="Next photo"
                      >
                        <ChevronRight />
                      </button>
                    </div>
                  </div>
                  <div className="text-center text-sm text-gray-500 mt-2">
                    รูปที่ {photoIndex + 1} จาก {selected.photos.length}
                  </div>
                </div>
              )}
            </div>
          </dialog>
        )}
      </div>
    </div>
  );
}
