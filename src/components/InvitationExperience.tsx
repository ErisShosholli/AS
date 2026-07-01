"use client";

import Image from "next/image";
import { Heart, Pause, Play, SkipForward, Volume2, VolumeX } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants
} from "framer-motion";
import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode
} from "react";

type Stage = "envelope" | "opening" | "video" | "content";
type RsvpAnswer = "yes" | "no";

const EVENT_TARGET = new Date("2026-07-27T19:00:00+02:00").getTime();
const INTRO_VIDEO = "/media/engagement-intro.mp4";
const DEFAULT_WHATSAPP_RSVP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_RSVP_NUMBER ?? "";
const WHATSAPP_NUMBER_QUERY_KEYS = ["wa", "whatsapp", "phone", "rsvpPhone"];

const openingParticles = [
  { left: 12, top: 46, x: -42, y: -94, delay: 0.08, icon: "✦" },
  { left: 20, top: 34, x: -52, y: -120, delay: 0.18, icon: "♡" },
  { left: 31, top: 28, x: -28, y: -144, delay: 0.04, icon: "✧" },
  { left: 42, top: 22, x: -10, y: -132, delay: 0.16, icon: "♥" },
  { left: 54, top: 24, x: 22, y: -150, delay: 0.1, icon: "✦" },
  { left: 68, top: 33, x: 48, y: -126, delay: 0.2, icon: "♡" },
  { left: 80, top: 46, x: 54, y: -94, delay: 0.12, icon: "✧" },
  { left: 46, top: 56, x: 0, y: -178, delay: 0.24, icon: "♥" }
];

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
  }
};

function getRemainingTime() {
  const difference = Math.max(0, EVENT_TARGET - Date.now());

  return {
    total: difference,
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60)
  };
}

function cleanWhatsappNumber(value: string | null | undefined) {
  const digitsOnly = value?.replace(/[^\d]/g, "") ?? "";
  return digitsOnly.length >= 6 ? digitsOnly : "";
}

function getWhatsappReplyNumber() {
  if (typeof window === "undefined") {
    return cleanWhatsappNumber(DEFAULT_WHATSAPP_RSVP_NUMBER);
  }

  const params = new URLSearchParams(window.location.search);

  for (const key of WHATSAPP_NUMBER_QUERY_KEYS) {
    const number = cleanWhatsappNumber(params.get(key));
    if (number) {
      return number;
    }
  }

  return cleanWhatsappNumber(DEFAULT_WHATSAPP_RSVP_NUMBER);
}

function getWhatsappReply(answer: RsvpAnswer) {
  const phoneNumber = getWhatsappReplyNumber();
  const message =
    answer === "yes"
      ? "Përshëndetje, po, do të vij në fejesën e Arjanit & Sanije."
      : "Përshëndetje, më vjen keq, nuk mund të vij në fejesën e Arjanit & Sanije.";
  const encodedMessage = encodeURIComponent(message);

  return {
    hasPhoneNumber: Boolean(phoneNumber),
    url: phoneNumber
      ? `https://wa.me/${phoneNumber}?text=${encodedMessage}`
      : `https://wa.me/?text=${encodedMessage}`
  };
}

export function InvitationExperience() {
  const [stage, setStage] = useState<Stage>("envelope");
  const invitationRef = useRef<HTMLElement | null>(null);

  const openEnvelope = useCallback(() => {
    if (stage !== "envelope") {
      return;
    }

    setStage("opening");
    window.setTimeout(() => setStage("video"), 2100);
  }, [stage]);

  const showInvitation = useCallback(() => {
    setStage("content");
    window.setTimeout(() => {
      invitationRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f7f3f1] text-[#1c2431]">
      <AnimatePresence mode="wait">
        {stage !== "content" ? (
          <motion.div
            key={stage === "video" ? "video" : "envelope"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            className="fixed inset-0 z-50"
          >
            {stage === "video" ? (
              <CinematicIntro onComplete={showInvitation} />
            ) : (
              <EnvelopeGate isOpening={stage === "opening"} onOpen={openEnvelope} />
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {stage === "content" ? (
        <main className="relative z-10">
          <InvitationCard ref={invitationRef} />
        </main>
      ) : null}
    </div>
  );
}

function EnvelopeGate({
  isOpening,
  onOpen
}: {
  isOpening: boolean;
  onOpen: () => void;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <section className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-10">
      <Image
        src="/media/romantic-floral-backdrop.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-16"
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.88),rgba(247,243,241,0.96)_54%,#eef2f5_100%)]" />
      <div className="floral-corner -left-16 top-8 rotate-12" />
      <div className="floral-corner -right-20 bottom-8 rotate-[205deg]" />

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full max-w-md flex-col items-center"
      >
        <button
          type="button"
          aria-label="Hape zarfin e ftesës"
          disabled={isOpening}
          onClick={onOpen}
          className="relative grid place-items-center border-0 bg-transparent p-0 disabled:cursor-default"
        >
          <motion.div
            className="envelope-shell"
            animate={
              isOpening
                ? { scale: 1.02 }
                : reducedMotion
                  ? {}
                  : { y: [0, -7, 0], rotate: [0, -0.45, 0.35, 0] }
            }
            transition={
              isOpening
                ? { duration: 0.35 }
                : { duration: 4.4, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <motion.div
              className="letter-card paper-grain grid place-items-center px-8 text-center"
              initial={false}
              animate={
                isOpening
                  ? { y: -230, opacity: 1, rotate: -1.5 }
                  : { y: 126, opacity: 0.08, rotate: 0 }
              }
              transition={{ duration: 1.25, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <p className="font-script text-6xl italic text-[#1d2533]">S &amp; A</p>
                <div className="mx-auto mt-3 h-px w-24 bg-[#b8c8d8]" />
              </div>
            </motion.div>

            <div className="envelope-base paper-grain">
              <div className="envelope-pocket" />
            </div>

            <motion.div
              className="envelope-flap"
              initial={false}
              animate={isOpening ? { rotateX: -172, y: -3 } : { rotateX: 0, y: 0 }}
              transition={{ duration: 1.05, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />

            <motion.div
              className="pointer-events-none absolute inset-x-0 top-[29%] z-[7] text-center"
              initial={false}
              animate={isOpening ? { opacity: 0, y: -18 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <p className="font-script text-6xl italic leading-none text-[#1d2533]">
                S &amp; A
              </p>
            </motion.div>

            <motion.div
              className="wax-seal font-script text-3xl italic"
              initial={false}
              animate={
                isOpening
                  ? {
                      opacity: 0,
                      scale: 0.28,
                      rotate: -24,
                      x: "-78%",
                      y: "-72%"
                    }
                  : { opacity: 1, scale: 1, rotate: 0, x: "-50%", y: "-50%" }
              }
              transition={{ duration: 0.68, ease: [0.65, 0, 0.35, 1] }}
            >
              ✦
            </motion.div>

            {isOpening
              ? openingParticles.map((particle) => (
                  <motion.span
                    key={`${particle.left}-${particle.top}-${particle.icon}`}
                    className="pointer-events-none absolute z-20 font-script text-2xl text-[#b8c8d8]"
                    style={{ left: `${particle.left}%`, top: `${particle.top}%` }}
                    initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
                    animate={{
                      opacity: [0, 1, 0],
                      scale: [0.4, 1.25, 0.75],
                      x: particle.x,
                      y: particle.y
                    }}
                    transition={{
                      duration: 1.45,
                      delay: particle.delay,
                      ease: "easeOut"
                    }}
                  >
                    {particle.icon}
                  </motion.span>
                ))
              : null}
          </motion.div>
        </button>

        <motion.p
          className="mt-7 text-center font-script text-3xl italic text-[#27354a] sm:text-4xl"
          animate={reducedMotion ? {} : { opacity: [0.72, 1, 0.72] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          Prekni zarfin për ta hapur.
        </motion.p>
      </motion.div>
    </section>
  );
}

function CinematicIntro({ onComplete }: { onComplete: () => void }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    video.muted = false;
    const playAttempt = video.play();

    if (playAttempt) {
      playAttempt.catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => setIsPaused(true));
      });
    }
  }, []);

  useEffect(() => {
    if (!hasVideoError) {
      return;
    }

    const fallbackTimer = window.setTimeout(onComplete, 7600);
    return () => window.clearTimeout(fallbackTimer);
  }, [hasVideoError, onComplete]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    if (video.paused) {
      video.play().then(() => setIsPaused(false)).catch(() => setIsPaused(true));
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  return (
    <section className="relative grid min-h-dvh place-items-center overflow-hidden bg-[#111722] text-white">
      <Image
        src="/media/romantic-floral-backdrop.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-50"
      />

      {!hasVideoError ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover opacity-75"
          poster="/media/romantic-floral-backdrop.png"
          playsInline
          autoPlay
          controls
          onEnded={onComplete}
          onError={() => setHasVideoError(true)}
          onPlay={() => setIsPaused(false)}
          onPause={() => setIsPaused(true)}
          onTimeUpdate={(event) => {
            const video = event.currentTarget;
            if (video.duration) {
              setProgress((video.currentTime / video.duration) * 100);
            }
          }}
        >
          <source src={INTRO_VIDEO} type="video/mp4" />
        </video>
      ) : (
        <motion.div
          className="absolute inset-0 bg-[#27354a]"
          animate={{ scale: [1, 1.08], opacity: [0.65, 0.88, 0.65] }}
          transition={{ duration: 8, repeat: Infinity, repeatType: "mirror" }}
        />
      )}

      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,20,30,0.44),rgba(14,20,30,0.24)_44%,rgba(14,20,30,0.9))]" />
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#111722] to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.35 }}
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-4xl flex-col justify-end px-5 pb-40 text-center sm:px-8 sm:pb-32"
      >
        <p className="mb-3 inline-flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[0.28em] text-[#d8e2ec]">
          <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
          Një moment para ftesës
        </p>
        <h1 className="font-script text-6xl italic leading-tight text-white drop-shadow-[0_4px_22px_rgba(0,0,0,0.62)] sm:text-8xl">
          Arjanit &amp; Sanije
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-white/90 drop-shadow-[0_3px_16px_rgba(0,0,0,0.56)] sm:text-lg">
          Le të fillojë ky kujtim me një frymë dashurie.
        </p>
      </motion.div>

      <div className="absolute inset-x-5 bottom-6 z-20 mx-auto flex max-w-xl items-center gap-3 rounded-full border border-white/20 bg-black/28 px-3 py-2 backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlayback}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/92 text-[#111722] shadow-lg transition hover:bg-[#d8e2ec]"
          aria-label={isPaused ? "Luaj videon" : "Ndalo videon"}
        >
          {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
        </button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/24" aria-hidden="true">
          <motion.div
            className="h-full rounded-full bg-[#d8e2ec]"
            animate={{ width: hasVideoError ? "100%" : `${progress}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>
        <button
          type="button"
          onClick={toggleMute}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/16 text-white backdrop-blur transition hover:bg-white/28"
          aria-label={isMuted ? "Aktivizo zërin" : "Hesht zërin"}
        >
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <button
          type="button"
          onClick={onComplete}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#d8e2ec] text-[#111722] shadow-lg transition hover:bg-white"
          aria-label="Kalo videon"
        >
          <SkipForward className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}

const InvitationCard = forwardRef<HTMLElement>(function InvitationCard(_props, ref) {
  return (
    <section ref={ref} className="relative min-h-screen px-0 py-0">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_10%_6%,rgba(184,200,216,0.26),transparent_20rem),radial-gradient(circle_at_90%_40%,rgba(39,53,74,0.08),transparent_24rem)]" />

      <Reveal className="relative mx-auto grid w-full max-w-[430px] gap-0">
        <IntroPanel />
        <EventPanel />
        <CountdownPanel />
        <RsvpPanel />
      </Reveal>
    </section>
  );
});

function TemplatePage({
  src,
  children,
  priority = false,
  className = ""
}: {
  src: string;
  children: ReactNode;
  priority?: boolean;
  className?: string;
}) {
  return (
    <article
      className={`relative aspect-[9/16] w-full overflow-hidden bg-[#f7f3f1] ${className}`}
    >
      <Image
        src={src}
        alt=""
        fill
        priority={priority}
        sizes="(min-width: 640px) 430px, calc(100vw - 24px)"
        className="object-cover"
      />
      <div className="absolute inset-0">{children}</div>
    </article>
  );
}

function IntroPanel() {
  return (
    <TemplatePage src="/media/template-page-1.png" priority>
      <div className="absolute inset-x-[9%] top-[27.5%] text-center">
        <h1 className="figma-engraved-text font-script text-[4.6rem] italic leading-[0.9] text-[#243044] min-[390px]:text-[5.35rem] sm:text-[5.95rem]">
          <span className="block">Arjanit</span>
          <span className="block">&amp; Sanije</span>
        </h1>
      </div>

      <p className="absolute inset-x-[3%] top-[61.6%] text-center font-display text-[1rem] font-semibold leading-[1.2] text-[#b8c8d8] min-[390px]:text-[1.12rem] sm:text-[1.24rem]">
        <span className="whitespace-nowrap">Dashuria jonë na bashkoi, ndërsa prania</span>
        <br />
        <span className="whitespace-nowrap">juaj do ta plotësojë gëzimin tonë.</span>
      </p>

      <p className="absolute inset-x-[4%] top-[74.1%] whitespace-nowrap text-center font-script text-[1.26rem] italic leading-none text-[#27354a] min-[390px]:text-[1.42rem] sm:text-[1.58rem]">
        Ju ftojmë me zemër në ceremoninë e fejesës tonë.
      </p>
    </TemplatePage>
  );
}

type EventRowData = {
  id: string;
  label: string;
  value: string;
  topPct: number; // vertical position, % of card height (measured from template asset)
  labelIndentPct: number; // horizontal offset of label vs value, % of card width
  valueFont: "display" | "script";
  wrapValue?: boolean;
  wrapLabel?: boolean;
};

const EVENT_ROWS: EventRowData[] = [
  {
    id: "date",
    label: "E Hënë",
    value: "27 Korrik 2026",
    topPct: 35.1,
    labelIndentPct: 13,
    valueFont: "display",
    wrapValue: true
  },
  {
    id: "arrival",
    label: "Ardhja e Musafirëve",
    value: "18:00",
    topPct: 47.3,
    labelIndentPct: 13,
    valueFont: "display",
    wrapLabel: true
  },
  {
    id: "ceremony",
    label: "Ceremonia",
    value: "19:00",
    topPct: 60.4,
    labelIndentPct: 13,
    valueFont: "display"
  },
  {
    id: "location",
    label: "Lokacioni",
    value: "Villa Lux",
    topPct: 72.9,
    labelIndentPct: 13,
    valueFont: "script",
    wrapValue: true
  }
];

function EventRow({ row }: { row: EventRowData }) {
  return (
    <div
      className="absolute left-[27.5%] text-white"
      style={{ top: `${row.topPct}%` }}
    >
      <p
        className={[
          "font-script text-[1.45rem] italic leading-none text-white min-[390px]:text-[1.65rem] sm:text-[1.82rem]",
          row.wrapLabel ? "whitespace-nowrap" : ""
        ].join(" ")}
        style={{ marginLeft: `${row.labelIndentPct}%` }}
      >
        {row.label}
      </p>
      <p
        className={[
          "mt-1 italic leading-none text-white",
          row.wrapValue ? "whitespace-nowrap" : "",
          row.valueFont === "display"
            ? "font-display text-[2rem] min-[390px]:text-[2.28rem] sm:text-[2.5rem]"
            : "font-script text-[2.16rem] min-[390px]:text-[2.48rem] sm:text-[2.72rem]"
        ].join(" ")}
      >
        {row.value}
      </p>
    </div>
  );
}

function EventPanel() {
  return (
    <TemplatePage src="/media/template-page-2.png" className="bg-[#27354a]">
      <h2 className="absolute inset-x-[5%] top-[12.5%] whitespace-nowrap text-center font-script text-[3.35rem] italic leading-none text-white min-[390px]:text-[3.78rem] sm:text-[4.08rem]">
        Detajet e Eventit
      </h2>

      {EVENT_ROWS.map((row) => (
        <EventRow key={row.id} row={row} />
      ))}
    </TemplatePage>
  );
}

function CountdownPanel() {
  const [remaining, setRemaining] = useState(getRemainingTime);

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(getRemainingTime()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const countdownItems = [
    { label: "Ditë", value: remaining.days },
    { label: "Orë", value: remaining.hours },
    { label: "Minuta", value: remaining.minutes },
    { label: "Sekonda", value: remaining.seconds }
  ];

  return (
    <TemplatePage src="/media/template-page-3.png">
      <h2 className="absolute inset-x-[4%] top-[66.4%] text-center font-script text-[2.45rem] italic leading-[1.15] text-[#27354a] min-[390px]:text-[2.78rem] sm:text-[3.05rem]">
        <span className="block whitespace-nowrap">Numërimi mbrapsht deri</span>
        <span className="block whitespace-nowrap">në ditën tonë të veçantë</span>
      </h2>

      {remaining.total === 0 ? (
        <p className="absolute inset-x-[9%] top-[83.7%] text-center font-script text-[2.25rem] italic leading-none text-[#27354a] min-[390px]:text-[2.55rem] sm:text-[2.85rem]">
          Sot është dita jonë e veçantë!
        </p>
      ) : (
        <div className="absolute inset-x-[6.2%] top-[84.2%] grid grid-cols-4 items-start text-center">
          {countdownItems.map((item) => (
            <div key={item.label} className="min-w-0">
              <p className="font-display text-[1.22rem] italic leading-none text-[#b8c8d8] min-[390px]:text-[1.38rem] sm:text-[1.52rem]">
                {item.label}
              </p>
              <p className="mt-1 font-script text-[2.75rem] italic leading-none text-[#27354a] min-[390px]:text-[3.15rem] sm:text-[3.45rem]">
                {String(item.value).padStart(2, "0")}
              </p>
            </div>
          ))}
        </div>
      )}
    </TemplatePage>
  );
}

function RsvpPanel() {
  const [answer, setAnswer] = useState<RsvpAnswer | null>(null);
  const [isSending, setIsSending] = useState(false);
 const [whatsappStatus, setWhatsappStatus] = useState<
  "direct" | "choose-chat" | "blocked" | null
>(null);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const submitAnswer = async (nextAnswer: RsvpAnswer) => {
    setIsSending(true);
    setAnswer(nextAnswer);

    const reply = getWhatsappReply(nextAnswer);
    setWhatsappUrl(reply.url);

    const whatsappWindow = window.open(reply.url, "_blank");
    if (whatsappWindow) {
      whatsappWindow.opener = null;
    }
    setWhatsappStatus(
      whatsappWindow ? (reply.hasPhoneNumber ? "direct" : "choose-chat") : "blocked"
    );

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: nextAnswer })
      });

      if (!response.ok) {
        throw new Error("RSVP save failed");
      }
    } catch {
      // WhatsApp is the primary RSVP delivery; local logging should not block it.
    } finally {
      setIsSending(false);
    }
  };

  return (
    <TemplatePage src="/media/template-page-4.png">
      <h2 className="absolute inset-x-[10%] top-[63.5%] text-center font-script text-[3.35rem] italic leading-none text-[#27354a] min-[390px]:text-[3.75rem] sm:text-[4.1rem]">
        Konfirmimi
      </h2>

      <button
        type="button"
        disabled={isSending}
        onClick={() => submitAnswer("yes")}
        className="absolute left-[17%] top-[73.35%] h-[5.65%] w-[64%] border-0 bg-transparent p-0 text-center font-script text-[2.65rem] italic leading-none text-white transition disabled:cursor-wait disabled:opacity-75 min-[390px]:text-[3rem] sm:text-[3.25rem]"
        aria-pressed={answer === "yes"}
      >
        Po, do të vij.
      </button>

      <button
        type="button"
        disabled={isSending}
        onClick={() => submitAnswer("no")}
        className="absolute left-[17%] top-[83.85%] h-[5.65%] w-[64%] border-0 bg-transparent p-0 text-center font-script text-[2.35rem] italic leading-none text-white transition disabled:cursor-wait disabled:opacity-75 min-[390px]:text-[2.68rem] sm:text-[2.95rem]"
        aria-pressed={answer === "no"}
      >
        Jo, nuk mundem.
      </button>

      {answer ? (
        <div className="absolute inset-x-[10%] top-[90.15%] text-center">
          <p className="font-script text-[1.08rem] italic leading-none text-[#27354a] min-[390px]:text-[1.24rem] sm:text-[1.38rem]">
            {whatsappStatus === "direct"
              ? "WhatsApp u hap. Ju lutemi shtypni Send."
              : whatsappStatus === "choose-chat"
                ? "Zgjidhni bisedën në WhatsApp dhe shtypni Send."
                : whatsappStatus === "blocked"
                  ? "Hapni WhatsApp për ta dërguar përgjigjen."
                  : answer === "yes"
                    ? "Faleminderit, ju presim me gëzim."
                    : "Faleminderit që na njoftuat."}
          </p>
          {whatsappStatus === "blocked" && whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block font-display text-[0.78rem] italic leading-none text-[#27354a] underline"
            >
              Hap WhatsApp
            </a>
          ) : null}
        </div>
      ) : null}
    </TemplatePage>
  );
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={revealVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.14 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}