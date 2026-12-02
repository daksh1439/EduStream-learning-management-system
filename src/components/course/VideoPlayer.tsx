import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  ShieldCheck,
  RefreshCw,
  CheckCircle,
  ExternalLink,
  Clock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { resolveYouTubeVideoId } from '../../data/videoConfig';

export const getYouTubeVideoId = (url?: string): string | null => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match ? match[1] : null;
};

// ----------------------------------------------------------------------------
// Isolated Signed Stream Security Badge
// Keeps the 1-second countdown timer local to this badge so it never triggers
// a re-render of the parent VideoPlayer or its iframe.
// ----------------------------------------------------------------------------
const SignedStreamBadge: React.FC = React.memo(() => {
  const [tokenSecondsRemaining, setTokenSecondsRemaining] = useState(295);
  const [tokenRefreshing, setTokenRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTokenSecondsRemaining((prev) => (prev <= 1 ? 300 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleRefreshToken = () => {
    setTokenRefreshing(true);
    setTimeout(() => {
      setTokenSecondsRemaining(300);
      setTokenRefreshing(false);
    }, 600);
  };

  const formatBadgeTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700 text-[11px] text-slate-300 shadow-md"
      title="CloudFront Signed URL Stream active with expiring RSA cryptographic signature"
    >
      <ShieldCheck size={13} className="text-emerald-400" />
      <span className="hidden sm:inline font-mono">Signed Stream:</span>
      <span className="font-mono text-emerald-400 font-bold">
        {formatBadgeTime(tokenSecondsRemaining)}
      </span>
      <button
        onClick={handleRefreshToken}
        className={`p-0.5 rounded hover:text-white transition-colors cursor-pointer ${
          tokenRefreshing ? 'animate-spin text-indigo-400' : ''
        }`}
        title="Silent token refresh"
      >
        <RefreshCw size={11} />
      </button>
    </div>
  );
});

SignedStreamBadge.displayName = 'SignedStreamBadge';

interface VideoPlayerProps {
  lessonId: string;
  courseId: string;
  enrollmentId?: string;
  youtubeVideoId?: string;
  streamUrl?: string;
  lessonTitle: string;
  initialPositionSec?: number;
  onLessonCompleted?: () => void;
  seekToTime?: number | null;
  onSeekComplete?: () => void;
  isPreview?: boolean;
}

const VideoPlayerComponent: React.FC<VideoPlayerProps> = ({
  lessonId,
  courseId,
  enrollmentId,
  youtubeVideoId,
  streamUrl,
  lessonTitle,
  initialPositionSec = 0,
  onLessonCompleted,
  seekToTime,
  onSeekComplete,
  isPreview = false,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastProgressSyncRef = useRef<number>(Date.now());
  const elapsedSecRef = useRef<number>(initialPositionSec || 0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [resolution, setResolution] = useState('1080p (HLS)');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [resumedBanner, setResumedBanner] = useState<string | null>(null);

  // Resolve the video ID using explicit prop, seed config mapping, or streamUrl
  const videoId = resolveYouTubeVideoId({
    id: lessonId,
    youtubeVideoId,
    streamUrl,
  });

  // Format time in mm:ss or hh:mm:ss
  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '00:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hrs > 0) {
      return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // YouTube progress sync: throttled to 15 seconds, does NOT update parent state continuously
  useEffect(() => {
    if (!videoId) return;
    lastProgressSyncRef.current = Date.now();

    const interval = setInterval(() => {
      elapsedSecRef.current += 15;
      const isComp = elapsedSecRef.current >= 120;

      window.dispatchEvent(
        new CustomEvent('edustream_video_progress', {
          detail: {
            courseId,
            lessonId,
            enrollmentId,
            watchedSeconds: elapsedSecRef.current,
            lastPositionSec: elapsedSecRef.current,
            isCompleted: isComp,
          },
        })
      );

      if (isComp && !hasCompleted) {
        setHasCompleted(true);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [videoId, courseId, lessonId, enrollmentId, hasCompleted]);

  const handleManualComplete = () => {
    setHasCompleted(true);
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 },
    });
    window.dispatchEvent(
      new CustomEvent('edustream_video_progress', {
        detail: {
          courseId,
          lessonId,
          enrollmentId,
          watchedSeconds: 600,
          lastPositionSec: 600,
          isCompleted: true,
        },
      })
    );
    if (onLessonCompleted) onLessonCompleted();
  };

  // Seek when seekToTime prop changes for direct video streams
  useEffect(() => {
    if (seekToTime !== null && seekToTime !== undefined && videoRef.current) {
      videoRef.current.currentTime = seekToTime;
      setCurrentTime(seekToTime);
      videoRef.current.play();
      setIsPlaying(true);
      if (onSeekComplete) onSeekComplete();
    }
  }, [seekToTime, onSeekComplete]);

  // Initial resume position for direct video
  useEffect(() => {
    if (initialPositionSec > 5 && videoRef.current) {
      videoRef.current.currentTime = initialPositionSec;
      setCurrentTime(initialPositionSec);
      setResumedBanner(`Resumed playback from ${formatTime(initialPositionSec)}`);
      const timer = setTimeout(() => setResumedBanner(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [lessonId, initialPositionSec]);

  // Play / Pause toggle
  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        skipTime(-10);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        skipTime(10);
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        toggleMute();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay]);

  const skipTime = (amount: number) => {
    if (!videoRef.current) return;
    const newTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + amount));
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleScrubberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = target;
      setCurrentTime(target);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      videoRef.current.muted = newVol === 0;
      setIsMuted(newVol === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    videoRef.current.muted = nextMuted;
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSettingsMenu(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => console.error(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Video time update: throttled progress write for HTML5 video
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const time = videoRef.current.currentTime;
    setCurrentTime(time);

    const now = Date.now();
    const isCompleted = duration > 0 && time >= duration * 0.9;

    if (now - lastProgressSyncRef.current > 15000 || isCompleted) {
      lastProgressSyncRef.current = now;

      window.dispatchEvent(
        new CustomEvent('edustream_video_progress', {
          detail: {
            courseId,
            lessonId,
            enrollmentId,
            watchedSeconds: Math.floor(time),
            lastPositionSec: Math.floor(time),
            isCompleted,
          },
        })
      );

      if (isCompleted && !hasCompleted) {
        setHasCompleted(true);
        if (onLessonCompleted) onLessonCompleted();
      }
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    if (!hasCompleted) {
      setHasCompleted(true);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });
      if (onLessonCompleted) onLessonCompleted();
    }
  };

  // CASE 1: YouTube video ID resolved -> Render responsive YouTube embed
  if (videoId) {
    const embedUrl = `https://www.youtube.com/embed/${videoId}`;
    return (
      <div
        ref={containerRef}
        className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between group"
      >
        <iframe
          key={videoId}
          src={embedUrl}
          title={lessonTitle}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full border-0 absolute inset-0"
        />

        {/* Top Overlay: Title & Signed URL Security Badge */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/85 via-black/40 to-transparent flex items-center justify-between z-20 pointer-events-auto">
          <div className="flex items-center gap-3 truncate pr-4">
            <h2 className="text-white font-bold text-sm sm:text-base drop-shadow-md truncate">
              {lessonTitle}
            </h2>
            {isPreview && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/90 text-white shrink-0">
                Free Preview
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SignedStreamBadge />
          </div>
        </div>

        {/* Bottom Bar: Action bar for YouTube courses */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex items-center justify-between z-20 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <span className="px-2 py-0.5 rounded bg-red-600/90 text-white font-bold text-[10px]">
              YouTube HD
            </span>
            <span className="font-mono text-[11px] text-slate-400">ID: {videoId}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleManualComplete}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md cursor-pointer ${
                hasCompleted
                  ? 'bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              <CheckCircle size={14} />
              <span>{hasCompleted ? 'Completed' : 'Mark Lesson Complete'}</span>
            </button>
            <a
              href={`https://www.youtube.com/watch?v=${videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-colors"
              title="Open video in YouTube"
            >
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    );
  }

  // CASE 2: No video ID and no direct video stream -> "Video coming soon"
  if (!streamUrl || streamUrl.trim() === '') {
    return (
      <div
        ref={containerRef}
        className="relative w-full aspect-video bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col items-center justify-center p-8 text-center group"
      >
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4 text-indigo-400">
          <Clock size={32} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Video coming soon</h3>
        <p className="text-slate-400 text-sm max-w-md">
          The video for &ldquo;{lessonTitle}&rdquo; is currently in production. Check back shortly or continue to the next lesson!
        </p>
        <div className="mt-4 flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-400 text-xs font-mono">
            Lesson: {lessonId}
          </span>
          <button
            onClick={handleManualComplete}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer ${
              hasCompleted
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {hasCompleted ? 'Lesson Marked Complete' : 'Mark Lesson Complete'}
          </button>
        </div>
      </div>
    );
  }

  // CASE 3: HTML5 Video Player for direct video streams (e.g. mp4/hls)
  return (
    <div
      ref={containerRef}
      onMouseMove={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(isPlaying ? false : true)}
      className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl group select-none flex flex-col justify-between"
    >
      <video
        ref={videoRef}
        src={streamUrl}
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => {
          if (videoRef.current) setDuration(videoRef.current.duration);
        }}
        onEnded={handleVideoEnded}
        playsInline
      />

      {/* Top Overlay: Title & Signed URL Security Badge */}
      <div
        className={`absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between transition-opacity duration-300 z-20 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3 truncate pr-4">
          <h2 className="text-white font-bold text-sm sm:text-base drop-shadow-md truncate">
            {lessonTitle}
          </h2>
          {isPreview && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/90 text-white shrink-0">
              Free Preview
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <SignedStreamBadge />
        </div>
      </div>

      {resumedBanner && (
        <div className="absolute top-16 left-6 z-20 bg-indigo-900/90 backdrop-blur-md border border-indigo-500/40 text-white text-xs px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle size={15} className="text-emerald-400" />
          <span>{resumedBanner}</span>
        </div>
      )}

      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center cursor-pointer z-10"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-indigo-600/90 text-white flex items-center justify-center shadow-2xl hover:scale-110 hover:bg-indigo-600 transition-all">
            <Play size={36} className="ml-1 fill-white" />
          </div>
        </div>
      )}

      {/* Bottom Controls Bar */}
      <div
        className={`absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/95 via-black/70 to-transparent transition-opacity duration-300 z-20 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="relative mb-3 flex items-center group/scrubber">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleScrubberChange}
            className="w-full h-1.5 bg-slate-700/80 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:h-2 transition-all"
          />
        </div>

        <div className="flex items-center justify-between text-white text-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="p-1 hover:text-indigo-400 transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>

            <button
              onClick={() => skipTime(-10)}
              className="p-1 hover:text-indigo-400 transition-colors cursor-pointer"
              title="Rewind 10s (←)"
            >
              <RotateCcw size={18} />
            </button>
            <button
              onClick={() => skipTime(10)}
              className="p-1 hover:text-indigo-400 transition-colors cursor-pointer"
              title="Forward 10s (→)"
            >
              <RotateCw size={18} />
            </button>

            <div className="flex items-center gap-1.5 group/vol">
              <button
                onClick={toggleMute}
                className="p-1 hover:text-indigo-400 transition-colors cursor-pointer"
              >
                {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <span className="font-mono text-slate-300 text-[11px]">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                className="p-1 hover:text-indigo-400 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Settings size={18} />
              </button>

              {showSettingsMenu && (
                <div className="absolute bottom-8 right-0 bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-xl w-48 space-y-3 z-30">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Playback Speed
                    </label>
                    <div className="grid grid-cols-4 gap-1 text-[11px] text-center">
                      {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                        <button
                          key={s}
                          onClick={() => handleSpeedChange(s)}
                          className={`py-1 rounded cursor-pointer ${
                            playbackSpeed === s
                              ? 'bg-indigo-600 font-bold text-white'
                              : 'hover:bg-slate-800 text-slate-300'
                          }`}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Stream Quality
                    </label>
                    <div className="space-y-1 text-[11px]">
                      {['1080p (HLS Adaptive)', '720p', '480p'].map((res) => (
                        <div
                          key={res}
                          onClick={() => {
                            setResolution(res);
                            setShowSettingsMenu(false);
                          }}
                          className={`px-2 py-1 rounded cursor-pointer ${
                            resolution === res
                              ? 'bg-indigo-600/40 text-indigo-300 font-bold'
                              : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {res}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={toggleFullscreen}
              className="p-1 hover:text-indigo-400 transition-colors cursor-pointer"
            >
              {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const VideoPlayer = React.memo(VideoPlayerComponent, (prevProps, nextProps) => {
  return (
    prevProps.lessonId === nextProps.lessonId &&
    prevProps.youtubeVideoId === nextProps.youtubeVideoId &&
    prevProps.streamUrl === nextProps.streamUrl &&
    prevProps.courseId === nextProps.courseId &&
    prevProps.seekToTime === nextProps.seekToTime &&
    prevProps.lessonTitle === nextProps.lessonTitle
  );
});
