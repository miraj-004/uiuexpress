import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Sun, Moon, Bike, Store } from "lucide-react";
import { useApp, Btn } from "./ui";

export function ThemeSwitch() {
  const [dark, toggle] = useState(() =>
    localStorage.getItem("uiu-theme")
      ? localStorage.getItem("uiu-theme") === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches,
  );
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("uiu-theme", dark ? "dark" : "light");
  }, [dark]);
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <motion.button
      className="themeSwitch"
      aria-label={label}
      title={label}
      onClick={() => toggle(!dark)}
      whileTap={{ scale: 0.89 }}
    >
      <motion.span
        key={label}
        initial={{ rotate: -65, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
      >
        {dark ? <Sun size={19} /> : <Moon size={19} />}
      </motion.span>
    </motion.button>
  );
}

const frames = [
  ["rider", "Student courier riding past UIU at sunset"],
  ["kacchi", "Freshly served kacchi biryani"],
  ["friends", "Two UIU students sharing an order"],
  ["handoff", "On time at UIU · a student runner hands over the order"],
];

export function CampusScene() {
  const reduced = useReducedMotion();
  const [frame, setFrame] = useState(0);
  const [visible, setVisible] = useState(true);
  const stage = React.useRef(null);
  const clip = React.useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);
  const playing = visible && !reduced;
  useEffect(() => {
    const video = clip.current;
    if (!video) return;
    if (!playing || frame !== 0) {
      video.pause();
      return;
    }
    video.muted = true;
    video.play().catch(() => {
      /* The underlying WebP stays visible. */
    });
    return () => video.pause();
  }, [frame, playing]);
  useEffect(() => {
    if (frame === 0 && clip.current) clip.current.currentTime = 0;
  }, [frame]);
  return (
    <>
      <div
        ref={stage}
        className={"film" + (playing ? "" : " held")}
        aria-hidden="true"
      >
        {frames.map(([name], i) => (
          <div
            key={name}
            className={"shot " + name + (i === frame ? " current" : "")}
          >
            {i === 0 && !reduced && (
              <video
                ref={clip}
                src={globalThis.localRide || "./ride.mp4"}
                muted
                playsInline
                preload="auto"
                disablePictureInPicture
                onPlaying={(e) => e.currentTarget.classList.add("ready")}
                onError={(e) => e.currentTarget.classList.remove("ready")}
              />
            )}
          </div>
        ))}
      </div>
      <div
        className={"reel" + (playing ? "" : " held")}
        role="group"
        aria-label="Campus scenes"
      >
        {frames.map(([name, description], i) => (
          <button
            key={name}
            type="button"
            aria-label={description}
            aria-pressed={frame === i}
            onClick={() => setFrame(i)}
          >
            <span>
              {frame === i && (
                <i onAnimationEnd={() => setFrame((i + 1) % frames.length)} />
              )}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
export function Community() {
  const { modal } = useApp();
  return (
    <section
      className="community"
      id="community"
      aria-labelledby="community-title"
    >
      <div className="communityInvite">
        <h2 id="community-title">
          Made by students.
          <br />
          <em>Loved by campus.</em>
        </h2>
        <p>
          Sell your homemade meals or earn ৳15 per delivery between classes.
        </p>
        <div className="joinButtons">
          <Btn onClick={() => modal("seller")}>
            <Store size={18} />
            Start selling
          </Btn>
          <Btn kind="secondaryJoin" onClick={() => modal("runner")}>
            <Bike size={19} />
            Join as a runner
          </Btn>
        </div>
      </div>
      <div
        className="classmates"
        role="img"
        aria-label="Seven smiling classmates wearing orange and navy UIU student badges."
      />
    </section>
  );
}
