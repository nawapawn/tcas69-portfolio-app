"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useStore, { Portfolio } from "../../store/useStore";
import { useRef, useState } from "react";
import { acceptedImageTypes, preparePortfolioImage } from "../../lib/portfolioImages";
import {
  User,
  Sparkles,
  Upload,
  CircleCheck,
  X,
} from "lucide-react";

// Schema Validation
const schema = z.object({
  firstName: z.string().min(1, "กรุณากรอกชื่อ"),
  lastName: z.string().min(1, "กรุณากรอกนามสกุล"),
  address: z.string().min(1, "กรุณากรอกที่อยู่"),
  phone: z.string().min(9, "กรุณากรอกเบอร์มือถือให้ครบ"),
  school: z.string().min(1, "กรุณากรอกโรงเรียน"),
  gpa: z.number().min(0, "GPA ต้องมากกว่า 0").max(4, "GPA ต้องไม่เกิน 4"),
  skills: z.string(), // Change to non-optional
  reason: z.string(), // Change to non-optional
  major: z.string().min(1, "กรุณากรอกสาขาที่เลือก"),
  university: z.string().min(1, "กรุณากรอกมหาวิทยาลัย"),
});

type FormData = z.infer<typeof schema>;

export default function StudentPage() {
  const addPortfolio = useStore((s) => s.addPortfolio);
  const [previewImages, setPreviewImages] = useState<{ id: string; url: string; name: string; size: number }[]>([]);
  const processingImages = useRef(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageError, setImageError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showToast, setShowToast] = useState(false); // New state for toast
  const [currentStep, setCurrentStep] = useState(0);
  const stepNames = ["ข้อมูลส่วนตัว", "ข้อมูลการสมัคร", "รูปภาพและผลงาน", "ตรวจสอบข้อมูล"];

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    trigger,
    getValues,
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const goToNextStep = async () => {
    const fieldsByStep: (keyof FormData)[][] = [
      ["firstName", "lastName", "address", "phone", "school", "gpa"],
      ["major", "university"],
      [],
    ];
    if (await trigger(fieldsByStep[currentStep] ?? [])) setCurrentStep((step) => Math.min(3, step + 1));
  };

  const onSubmit = (data: FormData) => {
    if (processingImages.current) return;
    const portfolio: Portfolio = {
      id: Date.now().toString(),
      ...data,
      photos: previewImages.map((image) => image.url),
    };
    addPortfolio(portfolio);
    
    setShowToast(true); // Show the toast notification
    setTimeout(() => {
      setShowToast(false);
    }, 3000); // Hide the toast after 3 seconds

    reset();
    setCurrentStep(0);
    setPreviewImages([]); setImageError("");
  };

  const handleFileChange = async (files: FileList | null) => {
    const selected = Array.from(files ?? []);
    if (selected.length === 0 || processingImages.current) return;

    processingImages.current = true;
    setIsProcessing(true);
    setImageError("");
    try {
      const images: typeof previewImages = [];
      let failed = 0;
      for (const file of selected) {
        try {
          images.push({ id: crypto.randomUUID(), url: await preparePortfolioImage(file), name: file.name, size: file.size });
        } catch {
          failed++;
        }
      }

      if (images.length) setPreviewImages((current) => [...current, ...images]);
      if (failed) {
        setImageError(`เปิดรูปภาพไม่ได้ ${failed} ไฟล์ กรุณาเลือกไฟล์ JPG, PNG, GIF หรือ WebP ที่เปิดได้`);
      }
    } finally {
      processingImages.current = false;
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  return (
    <div className="workspace student-workspace">
      <div className="space-y-5">
        <div className="page-heading">
          <h1>
            สร้างแฟ้มสะสมผลงาน
          </h1>
          <p>
            กรอกข้อมูลเพื่อสร้างแฟ้มสะสมผลงานของคุณ
          </p>
        </div>

        <div className="form-progress" aria-label={`ขั้นตอนที่ ${currentStep + 1} จาก 4`}>
          {stepNames.map((name, index) => <button type="button" key={name} className={`progress-step ${index === currentStep ? "active" : ""} ${index < currentStep ? "complete" : ""}`} onClick={() => index < currentStep && setCurrentStep(index)} aria-current={index === currentStep ? "step" : undefined}><span>{index + 1}</span><b>{name}</b></button>)}
        </div>
        <div className="student-layout">
        <form onSubmit={handleSubmit(onSubmit)} className="portfolio-form space-y-5" noValidate>
          {/* Section 1: ข้อมูลส่วนตัว */}
          {currentStep === 0 && <>
          <section id="personal" className="form-section">
            <h2 className="font-bold text-emerald-800 flex items-center mb-4">
              <User className="h-6 w-6 mr-2 text-emerald-600" /> ข้อมูลส่วนตัว
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <label htmlFor="firstName" className="block text-gray-700 font-medium mb-1">ชื่อ</label>
                <input
                  id="firstName" aria-required="true" aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? "firstName-error" : undefined} {...register("firstName")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                />
                {errors.firstName && (
                  <p id="firstName-error" className="text-red-700 text-sm mt-1">{errors.firstName.message}</p>
                )}
              </div>
              <div className="relative">
                <label htmlFor="lastName" className="block text-gray-700 font-medium mb-1">นามสกุล</label>
                <input
                  id="lastName" aria-required="true" aria-invalid={!!errors.lastName} aria-describedby={errors.lastName ? "lastName-error" : undefined} {...register("lastName")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                />
                {errors.lastName && (
                  <p id="lastName-error" className="text-red-700 text-sm mt-1">{errors.lastName.message}</p>
                )}
              </div>
              <div className="relative">
                <label htmlFor="address" className="block text-gray-700 font-medium mb-1">ที่อยู่</label>
                <input
                  id="address" aria-required="true" aria-invalid={!!errors.address} aria-describedby={errors.address ? "address-error" : undefined} {...register("address")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                />
                {errors.address && (
                  <p id="address-error" className="text-red-700 text-sm mt-1">{errors.address.message}</p>
                )}
              </div>
              <div className="relative">
                <label htmlFor="phone" className="block text-gray-700 font-medium mb-1">เบอร์โทรศัพท์</label>
                <input
                  id="phone" aria-required="true" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} {...register("phone")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                />
                {errors.phone && (
                  <p id="phone-error" className="text-red-700 text-sm mt-1">{errors.phone.message}</p>
                )}
              </div>
              <div className="relative">
                <label htmlFor="school" className="block text-gray-700 font-medium mb-1">โรงเรียน</label>
                <input
                  id="school" aria-required="true" aria-invalid={!!errors.school} aria-describedby={errors.school ? "school-error" : undefined} {...register("school")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                />
                {errors.school && (
                  <p id="school-error" className="text-red-700 text-sm mt-1">{errors.school.message}</p>
                )}
              </div>
              <div className="relative">
                <label htmlFor="gpa" className="block text-gray-700 font-medium mb-1">GPA</label>
                <input
                  type="number"
                  step="0.01"
                  id="gpa" aria-required="true" aria-invalid={!!errors.gpa} aria-describedby={errors.gpa ? "gpa-error" : undefined} {...register("gpa", { valueAsNumber: true })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                />
                {errors.gpa && (
                  <p id="gpa-error" className="text-red-700 text-sm mt-1">{errors.gpa.message}</p>
                )}
              </div>
            </div>
          </section>
          </>}

          {/* Section 2: ความสามารถและเหตุผล */}
          {currentStep === 1 && <>
          <section id="application" className="form-section">
            <h2 className="font-bold text-emerald-800 flex items-center mb-4">
              <Sparkles className="h-6 w-6 mr-2 text-emerald-600" />
              ความสามารถและเหตุผล
            </h2>
            <div className="grid grid-cols-1 gap-6">
              <div className="relative">
                <label htmlFor="skills" className="block text-gray-700 font-medium mb-1">ความสามารถพิเศษ</label>
                <input
                  id="skills" {...register("skills")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                />
              </div>
              <div className="relative">
                <label htmlFor="reason" className="block text-gray-700 font-medium mb-1">เหตุผลในการสมัคร</label>
                <textarea
                  id="reason" {...register("reason")}
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative">
                  <label htmlFor="major" className="block text-gray-700 font-medium mb-1">สาขาที่เลือก</label>
                  <input
                    id="major" aria-required="true" aria-invalid={!!errors.major} aria-describedby={errors.major ? "major-error" : undefined} {...register("major")}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                  />
                  {errors.major && (
                    <p id="major-error" className="text-red-700 text-sm mt-1">{errors.major.message}</p>
                  )}
                </div>
                <div className="relative">
                  <label htmlFor="university" className="block text-gray-700 font-medium mb-1">มหาวิทยาลัย</label>
                  <input
                    id="university" aria-required="true" aria-invalid={!!errors.university} aria-describedby={errors.university ? "university-error" : undefined} {...register("university")}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-colors"
                  />
                  {errors.university && (
                    <p id="university-error" className="text-red-700 text-sm mt-1">{errors.university.message}</p>
                  )}
                </div>
              </div>
            </div>
          </section>
          </>}

          {/* Section 3: Upload รูป */}
          {currentStep === 2 && <>
          <section id="work" className="form-section">
            <h2 className="font-bold text-emerald-800 flex items-center mb-4">
              <Upload className="h-6 w-6 mr-2 text-emerald-600" /> อัปโหลดรูปภาพ / ผลงาน
            </h2>
            <div
              className={`p-6 border-2 border-dashed rounded-xl transition-colors ${
                isDragging ? "border-emerald-500 bg-emerald-100" : "border-gray-300 bg-white"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <label
                htmlFor="file-upload"
                className="flex flex-col items-center justify-center cursor-pointer text-gray-500 hover:text-emerald-600 transition-colors"
              >
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  accept={acceptedImageTypes.join(",")}
                  disabled={isProcessing}
                  onChange={(e) => {
                    void handleFileChange(e.currentTarget.files);
                    e.currentTarget.value = "";
                  }}
                  className="peer sr-only"
                />
                <svg
                  className="w-12 h-12 mb-3 rounded peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a6 6 0 011 12V16m-7-4l-3 3m0 0l3 3m-3-3h8"
                  ></path>
                </svg>
                <span className="text-lg font-medium">
                  ลากและวางรูปภาพที่นี่ หรือ <span className="text-emerald-600 font-semibold">เลือกจากคอมพิวเตอร์</span>
                </span>
                <span className="text-sm mt-1">
                  รองรับ JPG, PNG, GIF และ WebP
                </span>
              </label>
              {isProcessing && <p role="status" className="mt-3 text-center text-sm">กำลังเตรียมรูปภาพ…</p>}
              {imageError && <p role="alert" className="mt-3 text-center text-sm text-red-600">{imageError}</p>}
              {previewImages.length > 0 && (
                <ul className="upload-files">
                  {previewImages.map(({ id, url, name, size }) => (
                    <li key={id}>
                      <img src={url} width={48} height={48} loading="lazy" decoding="async" alt="" />
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold">{name}</p>
                        <p className="text-xs text-slate-600">ต้นฉบับ {size >= 1048576 ? `${(size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`}</p>
                      </div>
                      <button type="button" aria-label={`ลบ ${name}`} onClick={() => setPreviewImages((current) => current.filter((image) => image.id !== id))}>
                        <X size={18} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
          </>}

          {currentStep === 3 && <section className="form-section review-card">
            <h2><CircleCheck size={22} /> ตรวจสอบข้อมูลก่อนบันทึก</h2>
            <p>ตรวจทานข้อมูลของคุณ หากต้องการแก้ไขให้ย้อนกลับไปยังขั้นตอนที่เกี่ยวข้อง</p>
            <dl>{[["ชื่อ-นามสกุล", `${getValues("firstName")} ${getValues("lastName")}`], ["โรงเรียน", getValues("school")], ["GPA", String(getValues("gpa") ?? "")], ["สาขาที่เลือก", getValues("major")], ["มหาวิทยาลัย", getValues("university")], ["รูปภาพผลงาน", `${previewImages.length} รูป`]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || "—"}</dd></div>)}</dl>
            <label className="review-note">ความสามารถพิเศษ <span>{getValues("skills") || "ไม่ได้ระบุ"}</span></label>
            <label className="review-note">เหตุผลในการสมัคร <span>{getValues("reason") || "ไม่ได้ระบุ"}</span></label>
          </section>}

          {currentStep === 3 && <p className="text-sm text-slate-600">กรุณาตรวจสอบข้อมูลให้ครบถ้วนก่อนบันทึก</p>}
          <div className="form-step-actions">
          {currentStep > 0 && <button type="button" className="step-back" onClick={() => setCurrentStep((step) => step - 1)}>ย้อนกลับ</button>}
          {currentStep < 3 ? <button type="button" className="step-next" disabled={isProcessing} onClick={() => void goToNextStep()}>{currentStep === 2 ? "ตรวจสอบข้อมูล" : "ถัดไป"}<CircleCheck size={19} /></button> : <button
            type="submit" disabled={isProcessing}
            className="step-next"
          >
            <CircleCheck className="h-6 w-6 mr-2" />
            บันทึก Portfolio
          </button>}
          </div>
        </form>
        </div>
      </div>
      
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 z-50" role="status">
          <div className="bg-green-600 text-white px-6 py-4 rounded-xl shadow-lg flex items-center space-x-3">
            <CircleCheck className="h-6 w-6" />
            <span className="font-medium">บันทึกข้อมูล Portfolio เรียบร้อย!</span>
          </div>
        </div>
      )}
    </div>
  );
}
