import React, { useState } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  Clock,
  Layers,
  Cpu,
  ShieldCheck,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ProgressBar } from '../common/ProgressBar';

interface VideoUploaderProps {
  onUploadComplete?: (videoData: {
    videoKey: string;
    streamUrl: string;
    durationSec: number;
  }) => void;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({ onUploadComplete }) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<
    'idle' | 'presigned' | 'uploading' | 'queued' | 'transcoding' | 'completed'
  >('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [transcodeStep, setTranscodeStep] = useState('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleStartPipeline = () => {
    if (!file) return;

    // Step 1: Request Presigned URL
    setStatus('presigned');
    setTimeout(() => {
      // Step 2: Upload direct to S3
      setStatus('uploading');
      let progress = 0;
      const interval = setInterval(() => {
        progress += 15;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          // Step 3: BullMQ Worker Job Dispatched
          setStatus('queued');
          setTimeout(() => {
            // Step 4: Transcoding with FFmpeg
            setStatus('transcoding');
            setTranscodeStep('Generating 1080p Master HLS segments...');
            setTimeout(() => {
              setTranscodeStep('Generating 720p & 480p Adaptive Bitrate streams...');
              setTimeout(() => {
                setTranscodeStep('Uploading .m3u8 manifest & segment chunks to CDN...');
                setTimeout(() => {
                  setStatus('completed');
                  if (onUploadComplete) {
                    onUploadComplete({
                      videoKey: `videos/master_${Date.now()}/${file.name}`,
                      streamUrl:
                        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                      durationSec: 620,
                    });
                  }
                }, 1200);
              }, 1200);
            }, 1200);
          }, 1500);
        }
      }, 250);
    }, 1000);
  };

  const handleReset = () => {
    setFile(null);
    setStatus('idle');
    setUploadProgress(0);
    setTranscodeStep('');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <Cpu size={18} className="text-indigo-600" />
            <span>S3 Presigned Upload & BullMQ Transcoder</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Demonstrates direct browser-to-S3 upload and asynchronous FFmpeg HLS transcoding worker
          </p>
        </div>

        {status === 'completed' && (
          <button
            onClick={handleReset}
            className="flex items-center gap-1 text-xs text-slate-600 hover:text-indigo-600 font-semibold"
          >
            <RotateCcw size={13} />
            <span>Upload Another Video</span>
          </button>
        )}
      </div>

      {status === 'idle' && (
        <div className="space-y-4">
          <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-8 text-center cursor-pointer transition-colors relative">
            <input
              type="file"
              accept="video/*"
              onChange={handleFileSelect}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <UploadCloud size={38} className="mx-auto text-indigo-500 mb-3" />
            <p className="text-sm font-bold text-slate-800">
              {file ? file.name : 'Select or drag high-resolution video lesson (MP4, MOV, MKV)'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports up to 4K resolution. Will be transcoded into 1080p/720p/480p HLS.
            </p>
          </div>

          {file && (
            <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-xs font-bold text-slate-800">{file.name}</p>
                <p className="text-[11px] text-slate-400">
                  Size: {(file.size / (1024 * 1024)).toFixed(1)} MB
                </p>
              </div>
              <button
                onClick={handleStartPipeline}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5"
              >
                <Play size={14} />
                <span>Begin Ingestion Pipeline</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Real-Time Pipeline Visualizer */}
      {status !== 'idle' && (
        <div className="space-y-6 py-2">
          {/* Steps Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div
              className={`p-3 rounded-xl border transition-all ${
                status === 'presigned'
                  ? 'border-indigo-500 bg-indigo-50 font-bold text-indigo-950'
                  : ['uploading', 'queued', 'transcoding', 'completed'].includes(status)
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : 'border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                {['uploading', 'queued', 'transcoding', 'completed'].includes(status) ? (
                  <CheckCircle2 size={14} className="text-emerald-600" />
                ) : (
                  <Clock size={14} className="text-indigo-600 animate-spin" />
                )}
                <span className="font-semibold">Step 1: Presigned S3</span>
              </div>
              <p className="text-[11px] opacity-80">AWS STS temporary URL token issued</p>
            </div>

            <div
              className={`p-3 rounded-xl border transition-all ${
                status === 'uploading'
                  ? 'border-indigo-500 bg-indigo-50 font-bold text-indigo-950'
                  : ['queued', 'transcoding', 'completed'].includes(status)
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : 'border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                {['queued', 'transcoding', 'completed'].includes(status) ? (
                  <CheckCircle2 size={14} className="text-emerald-600" />
                ) : status === 'uploading' ? (
                  <UploadCloud size={14} className="text-indigo-600 animate-pulse" />
                ) : (
                  <Clock size={14} />
                )}
                <span className="font-semibold">Step 2: S3 Upload</span>
              </div>
              <p className="text-[11px] opacity-80">Direct multipart upload {uploadProgress}%</p>
            </div>

            <div
              className={`p-3 rounded-xl border transition-all ${
                status === 'queued' || status === 'transcoding'
                  ? 'border-indigo-500 bg-indigo-50 font-bold text-indigo-950'
                  : status === 'completed'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : 'border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                {status === 'completed' ? (
                  <CheckCircle2 size={14} className="text-emerald-600" />
                ) : status === 'queued' || status === 'transcoding' ? (
                  <Cpu size={14} className="text-indigo-600 animate-spin" />
                ) : (
                  <Clock size={14} />
                )}
                <span className="font-semibold">Step 3: Transcoding</span>
              </div>
              <p className="text-[11px] opacity-80">FFmpeg BullMQ worker job</p>
            </div>

            <div
              className={`p-3 rounded-xl border transition-all ${
                status === 'completed'
                  ? 'border-emerald-500 bg-emerald-50 font-bold text-emerald-950'
                  : 'border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                {status === 'completed' ? (
                  <CheckCircle2 size={14} className="text-emerald-600" />
                ) : (
                  <ShieldCheck size={14} />
                )}
                <span className="font-semibold">Step 4: CDN Ready</span>
              </div>
              <p className="text-[11px] opacity-80">Signed URL distribution ready</p>
            </div>
          </div>

          {/* Detailed Progress Indicator */}
          {status === 'uploading' && (
            <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Uploading to AWS S3 Staging Bucket...</span>
                <span>{uploadProgress}%</span>
              </div>
              <ProgressBar progress={uploadProgress} color="indigo" size="md" />
            </div>
          )}

          {status === 'transcoding' && (
            <div className="bg-indigo-50/70 p-4 rounded-xl border border-indigo-200 space-y-2 animate-pulse">
              <div className="flex items-center gap-2 text-indigo-900 text-xs font-bold">
                <Cpu size={16} className="text-indigo-600 animate-spin" />
                <span>FFmpeg Background Transcoding in Progress...</span>
              </div>
              <p className="text-xs font-mono text-indigo-700">{transcodeStep}</p>
            </div>
          )}

          {status === 'completed' && (
            <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-200 text-emerald-950 text-center space-y-2">
              <CheckCircle2 size={36} className="text-emerald-600 mx-auto" />
              <h4 className="font-bold text-base">Transcoding Complete & HLS Master Ready!</h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Video chunks (1080p, 720p, 480p) have been written to the secure CDN repository with signed token protection.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
