import React, { useRef } from 'react';
import { Modal } from '../common/Modal';
import { Award, Download, Share2, CheckCircle2, ShieldCheck } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  certificateId: string;
  completedDate?: string;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  studentName,
  courseTitle,
  instructorName,
  certificateId,
  completedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }),
}) => {
  const certificateRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: 'a4',
      });

      // Simple clean vector PDF generation
      doc.setFillColor(15, 23, 42); // slate-900 border
      doc.rect(20, 20, 802, 555, 'F');

      doc.setFillColor(255, 255, 255); // Inner white card
      doc.rect(28, 28, 786, 539, 'F');

      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(2);
      doc.rect(36, 36, 770, 523, 'S');

      // Header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(28);
      doc.setTextColor(30, 41, 59);
      doc.text('CERTIFICATE OF ACHIEVEMENT', 421, 110, { align: 'center' });

      doc.setFontSize(14);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('PROUDLY PRESENTED TO', 421, 145, { align: 'center' });

      // Student Name
      doc.setFontSize(32);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(79, 70, 229); // indigo-600
      doc.text(studentName, 421, 205, { align: 'center' });

      // Body text
      doc.setFontSize(14);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(
        'for successfully completing the rigorous curriculum, assessments, and projects in',
        421,
        250,
        { align: 'center' }
      );

      // Course Title
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(courseTitle, 421, 295, { align: 'center', maxWidth: 680 });

      // Date & Credential ID
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Issue Date: ${completedDate}`, 120, 460);
      doc.text(`Credential Verification ID: ${certificateId}`, 120, 480);

      // Instructor signature
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(instructorName, 680, 460, { align: 'right' });
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Lead Instructor & Platform Architect', 680, 478, { align: 'right' });

      doc.save(`EduStream_Certificate_${certificateId}.pdf`);
    } catch (err) {
      console.error('PDF generation error', err);
      window.print();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://edustream.io/verify/${certificateId}`);
    alert('Public certificate verification link copied to clipboard!');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="4xl">
      <div className="space-y-6">
        {/* Certificate Card View */}
        <div
          ref={certificateRef}
          className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-3 sm:p-5 rounded-3xl shadow-2xl text-center select-none"
        >
          <div className="bg-white rounded-2xl p-6 sm:p-10 border-4 border-amber-400/80 shadow-inner relative overflow-hidden">
            {/* Watermark Logo */}
            <div className="absolute right-4 top-4 text-slate-100 -rotate-12 pointer-events-none select-none">
              <Award size={220} className="stroke-[0.7]" />
            </div>

            {/* Top Brand & Ribbon */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div className="text-left">
                <span className="font-extrabold text-sm text-indigo-700 tracking-wider uppercase block">
                  EduStream Global Academy
                </span>
                <span className="text-[11px] text-slate-400">Accredited Engineering Capstone</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                <ShieldCheck size={14} />
                <span>Verified Credential</span>
              </div>
            </div>

            {/* Certificate Title */}
            <div className="space-y-2 mb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Certificate of Engineering Achievement
              </span>
              <p className="text-xs text-slate-500">This honor is awarded to</p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-indigo-950 tracking-tight">
                {studentName}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed mb-6">
              for successfully mastering large-scale architectural concepts, completing high-concurrency assignments, and passing the comprehensive capstone assessment for
            </p>

            <h3 className="text-lg sm:text-2xl font-black text-slate-900 max-w-2xl mx-auto mb-8 leading-snug">
              {courseTitle}
            </h3>

            {/* Footer with Instructor & Verification ID */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <div className="text-center sm:text-left space-y-1">
                <div className="font-mono text-[11px] text-slate-500">
                  Credential ID: <strong className="text-slate-800">{certificateId}</strong>
                </div>
                <div className="text-[11px] text-slate-400">Issued On: {completedDate}</div>
              </div>

              {/* Seal */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 text-amber-950 flex flex-col items-center justify-center font-bold text-[9px] shadow-lg border-2 border-white ring-2 ring-amber-400/50">
                <Award size={20} />
                <span>VERIFIED</span>
              </div>

              <div className="text-center sm:text-right space-y-0.5">
                <div className="font-serif italic font-bold text-base text-slate-800">
                  {instructorName}
                </div>
                <div className="text-[11px] text-slate-500">Lead Systems Architect</div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
            <CheckCircle2 size={16} />
            <span>Publicly verifiable with permanent credential hash</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              <Share2 size={14} />
              <span>Copy Public Link</span>
            </button>
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/25 transition-all"
            >
              <Download size={14} />
              <span>Download High-Res PDF</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
