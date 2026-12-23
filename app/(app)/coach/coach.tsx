"use client";

import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import { Choice } from "@/components/app/choice";
import { CoachFigure } from "@/components/app/coach-figure";
import { useApi } from "@/components/app/load";
import { PageTitle } from "@/components/app/page-title";
import { celebrate } from "@/components/app/rewards";
import { Button } from "@/components/ui/button";
import { api, messageOf, refreshAll } from "@/lib/api";
import { POINTS_PER_MINUTE, POINTS_PER_REP, type ActivityType } from "@/lib/catalog";
import { plural } from "@/lib/format";
import { advance, newCounter, readPose, type Exercise, type Hint } from "@/lib/reps";
import type { Activity, Progress, Rewards } from "@/lib/types";
import { cn } from "cn";

type Plan = { label: string; one: string; type: ActivityType; setup: string; hints: Partial<Record<Hint, string>> };

const PLANS: Record<Exercise, Plan> = {
  squats: {
    label: "Squats",
    one: "squat",
    type: "strength",
    setup: "Stand about two metres back, with your whole body in view and good light.",
    hints: {
      waiting: "Stand up tall to begin",
      ready: "Ready. Squat down",
      more: "Go lower",
      back: "Good depth. Push up",
      short: "Too shallow, so it did not count",
      good: "Good squat",
      form: "Counted. Keep your chest up",
    },
  },
  jacks: {
    label: "Jumping jacks",
    one: "jumping jack",
    type: "hiit",
    setup: "Face the camera from about two metres back, with room to raise your arms.",
    hints: {
      waiting: "Stand with your arms down and feet together",
      ready: "Ready. Start jumping",
      more: "Arms up, feet wide",
      back: "Good. Jump back in",
      short: "Not counted. Arms higher, feet wider",
      good: "Good jump",
    },
  },
  pushups: {
    label: "Push-ups",
    one: "push-up",
    type: "strength",
    setup: "Put the camera on the floor to your side, with your whole body in view.",
    hints: {
      waiting: "Get into position with straight arms",
      ready: "Ready. Lower your chest",
      more: "Go lower",
      back: "Good depth. Push up",
      short: "Too shallow, so it did not count",
      good: "Good push-up",
      form: "Counted. Keep your back straight",
    },
  },
};
const EXERCISES = Object.entries(PLANS).map(([value, { label }]) => ({ value: value as Exercise, label }));
const LIMBS = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
const JOINTS = [...new Set(LIMBS.flat())];

const cameraProblem = (error: unknown) => {
  if (!navigator.mediaDevices) return "The camera only works on a secure https address.";
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "The camera is blocked. Allow it from the address bar, then try again.";
  if (name === "NotFoundError") return "No camera was found on this device.";
  if (name === "NotReadableError") return "Another app is using the camera. Close it, then try again.";
  return "The camera coach could not start. Reload the page and try again.";
};

const loadPose = async () => {
  const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks("/pose");
  const create = (delegate: "GPU" | "CPU") =>
    PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: "/pose/pose_landmarker_lite.task", delegate }, runningMode: "VIDEO" });
  return create("GPU").catch(() => create("CPU"));
};

const drawBody = (canvas: HTMLCanvasElement, points: NormalizedLandmark[] | undefined) => {
  const context = canvas.getContext("2d")!;
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  if (!points) return;
  const visible = (index: number) => points[index].visibility >= 0.5;
  context.lineCap = "round";
  context.lineWidth = height / 70;
  context.strokeStyle = "#ff5c00";
  for (const [from, to] of LIMBS) {
    if (!visible(from) || !visible(to)) continue;
    context.beginPath();
    context.moveTo(points[from].x * width, points[from].y * height);
    context.lineTo(points[to].x * width, points[to].y * height);
    context.stroke();
  }
  context.fillStyle = "#fff9ee";
  for (const joint of JOINTS.filter(visible)) {
    context.beginPath();
    context.arc(points[joint].x * width, points[joint].y * height, height / 90, 0, Math.PI * 2);
    context.fill();
  }
};

type Stage = "idle" | "loading" | "running" | "review";

export function Coach() {
  const { data: progress } = useApi<Progress>("/progress");
  const [exercise, setExercise] = useState<Exercise>("squats");
  const [stage, setStage] = useState<Stage>("idle");
  const [reps, setReps] = useState(0);
  const [hint, setHint] = useState<Hint>("unseen");
  const [problem, setProblem] = useState("");
  const [minutes, setMinutes] = useState(1);
  const [saving, setSaving] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gauge = useRef<HTMLDivElement>(null);
  const seconds = useRef(0);
  const stopCamera = useRef(() => {});
  const plan = PLANS[exercise];

  useEffect(() => () => stopCamera.current(), []);

  const end = (counted: number) => {
    stopCamera.current();
    setMinutes(Math.max(1, Math.ceil(seconds.current / 60)));
    setStage(counted ? "review" : "idle");
  };

  const start = async () => {
    let stopped = false;
    const cleanups: (() => void)[] = [];
    const stop = () => {
      stopped = true;
      cleanups.splice(0).forEach((cleanup) => cleanup());
    };
    stopCamera.current = stop;
    setStage("loading");
    setProblem("");
    setReps(0);
    setHint("unseen");
    seconds.current = 0;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } });
      cleanups.push(() => stream.getTracks().forEach((track) => track.stop()));
      if (stopped) return stop();
      const screen = video.current!;
      const surface = canvas.current!;
      const depth = gauge.current!;
      screen.srcObject = stream;
      await screen.play();
      const pose = await loadPose();
      cleanups.push(() => pose.close());
      if (stopped) return stop();

      let counter = newCounter();
      let frame = 0;
      let lastTime = -1;
      let lastTick = performance.now();
      const look = (now: number) => {
        frame = requestAnimationFrame(look);
        if (screen.currentTime === lastTime) return;
        lastTime = screen.currentTime;
        if (surface.width !== screen.videoWidth || surface.height !== screen.videoHeight) {
          surface.width = screen.videoWidth;
          surface.height = screen.videoHeight;
        }
        const { landmarks, worldLandmarks } = pose.detectForVideo(screen, now);
        const reading = readPose(exercise, worldLandmarks[0]);
        counter = advance(counter, reading);
        if (reading) seconds.current += Math.min(1, (now - lastTick) / 1000);
        lastTick = now;
        drawBody(surface, landmarks[0]);
        depth.style.transform = `scaleY(${counter.phase === "waiting" ? 0 : Math.min(1, Math.max(0, counter.effort))})`;
        setReps(counter.reps);
        setHint(counter.hint);
      };
      cleanups.push(() => cancelAnimationFrame(frame));
      stream.getVideoTracks()[0].onended = () => {
        end(counter.reps);
        setProblem("The camera was disconnected.");
      };
      frame = requestAnimationFrame(look);
      setStage("running");
    } catch (error) {
      if (stopped) return;
      stop();
      setProblem(cameraProblem(error));
      setStage("idle");
    }
  };

  const finish = () => {
    if (stage === "running" && !reps) setProblem("Nothing was counted, so there is nothing to save.");
    end(reps);
  };

  const save = async () => {
    setSaving(true);
    setProblem("");
    try {
      const { rewards } = await api<{ activity: Activity; rewards: Rewards }>("/activities", "POST", {
        type: plan.type,
        intensity: "moderate",
        minutes,
        reps,
        day: progress!.today,
        note: `${plan.label} with the camera coach`,
      });
      celebrate(rewards, `${plural(reps, plan.one)} saved`);
      setStage("idle");
      await refreshAll();
    } catch (error) {
      setProblem(messageOf(error));
    } finally {
      setSaving(false);
    }
  };

  const live = stage === "loading" || stage === "running";

  return (
    <>
      <PageTitle title="Camera coach">
        <p>The AI counts your reps and checks your form.</p>
      </PageTitle>
      <section aria-label="Camera" className={cn("flex min-h-[max(26rem,calc(100svh-18.5rem))] flex-col overflow-hidden rounded-3xl bg-ink text-cream lg:min-h-[max(26rem,calc(100svh-15.5rem))]", live && "h-0")}>
        <div hidden={!live} className="relative min-h-0 flex-1">
          <div className="absolute inset-0 -scale-x-100">
            <video ref={video} muted playsInline className="absolute inset-0 size-full object-contain" />
            <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full object-contain" />
          </div>
          <p className="display absolute top-4 left-4 min-w-24 rounded-2xl bg-orange px-5 pt-2 pb-3 text-center text-[clamp(3.6rem,10vw,7rem)] leading-none text-ink tabular-nums sm:top-6 sm:left-6">
            {reps}
            <span className="sr-only"> {plan.label}</span>
          </p>
          <div className="absolute inset-y-4 right-4 w-4 overflow-hidden rounded-full bg-cream/25 sm:inset-y-6 sm:right-6" aria-hidden>
            <div ref={gauge} className="h-full origin-top scale-y-0 rounded-full bg-orange" />
          </div>
        </div>

        {stage === "idle" && (
          <div className="grid flex-1 content-center justify-items-center gap-5 p-6 text-center">
            <CoachFigure exercise={exercise} className="h-28 sm:h-40" />
            <Choice
              legend="Exercise"
              hideLegend
              options={EXERCISES}
              selected={[exercise]}
              onPick={setExercise}
              className="justify-center"
              optionClassName="border-cream/50 hover:bg-cream/15 has-checked:text-ink has-focus-visible:outline-cream"
            />
            <p className="max-w-[38ch] text-lg text-balance">{plan.setup}</p>
            <Button size="lg" onClick={start}>
              Start the camera
            </Button>
            <p className="text-sm text-cream/75">Your video stays on this device. Nothing is recorded.</p>
          </div>
        )}

        {stage === "review" && (
          <div className="grid flex-1 content-center justify-items-center gap-6 p-6 text-center">
            <p className="display text-[clamp(2.4rem,7vw,4.6rem)]">{plural(reps, plan.one)}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button size="lg" disabled={saving || !progress} onClick={save}>
                Save for {reps * POINTS_PER_REP + Math.round(minutes * POINTS_PER_MINUTE.moderate)} points
              </Button>
              <Button size="lg" variant="outline" disabled={saving} className="border-cream/50 bg-transparent text-cream hover:bg-cream/15 hover:text-cream" onClick={() => setStage("idle")}>
                Discard
              </Button>
            </div>
          </div>
        )}

        {live && (
          <div className="flex min-h-20 items-center justify-between gap-3 px-5 py-3 sm:px-7">
            <p role="status" className="text-lg leading-snug font-semibold sm:text-2xl">
              {stage === "loading" ? "Getting the coach ready" : (plan.hints[hint] ?? "Move back until your whole body is in view")}
            </p>
            <Button className="shrink-0" onClick={finish}>
              {stage === "loading" ? "Cancel" : "Finish"}
            </Button>
          </div>
        )}
      </section>
      {problem && (
        <p role="alert" className="mt-4 font-medium text-destructive">
          {problem}
        </p>
      )}
    </>
  );
}
