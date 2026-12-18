import React, { useEffect } from "react";
import { track } from "../../../utils/activityTracker";
import { ExternalLink, PlayCircle } from "lucide-react";

const VIDEOS = [
  {
    id: "tUQsdFQYvII",
    title: "ফ্রিতে Landing Page তৈরি ও Facebook Marketplace থেকে ৩ দিনে Organic Sale! 🚀",
  },
  {
    id: "S63xlvLsWMA",
    title: "START YOUR DROPSHIPPING JOURNEY TODAY!",
  },
  {
    id: "8go-kq79TO0",
    title: "How to Start Dropshipping in Bangladesh with Zero Investment",
  },
];

const CHANNEL_URL = "https://www.youtube.com/@ResellerBrain";

/** Counts the first click into each YouTube player (the player itself is another site). */
const useTrackVideoPlays = () => {
  useEffect(() => {
    const played = new Set();
    const onBlur = () => {
      setTimeout(() => {
        const id = document.activeElement?.dataset?.videoId;
        if (id && !played.has(id)) {
          played.add(id);
          track("learning.video_play", { value: id });
        }
      }, 0);
    };
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, []);
};

const LearningVideo = () => {
  useTrackVideoPlays();
  return (
  <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
    <header className="mb-6 flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">লার্নিং ভিডিও</h1>
        <p className="mt-1 text-sm text-gray-600">
          ড্রপশিপিং, পণ্য প্রচার এবং অনলাইন বিক্রি সম্পর্কে শিখুন।
        </p>
      </div>
      <a
        href={CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-fit items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
      >
        <PlayCircle className="h-4 w-4" />
        ResellerBrain YouTube চ্যানেল
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </header>

    <section aria-label="Learning videos" className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {VIDEOS.map((video) => (
        <article key={video.id} className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="aspect-video bg-gray-100">
            <iframe
              className="h-full w-full"
              data-video-id={video.id}
              src={`https://www.youtube-nocookie.com/embed/${video.id}`}
              title={video.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <div className="p-4">
            <h2 className="text-sm font-semibold leading-6 text-gray-900">{video.title}</h2>
            <a
              href={`https://www.youtube.com/watch?v=${video.id}`}
              onClick={() => track("learning.video_play", { value: `${video.id} (YouTube)` })}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
            >
              YouTube-এ দেখুন <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </article>
      ))}
    </section>
  </main>
  );
};

export default LearningVideo;
