import { Plus } from "lucide-react";

const QUESTIONS = [
  { ask: "Do I need a watch or a tracker?", answer: "No. You enter the activity, the minutes and how hard it felt. Distance and steps are optional." },
  { ask: "How are suggestions chosen?", answer: "Every activity is scored against your goal, your favourites and how hard you have been going. Your yes and no answers tune the score." },
  { ask: "What happens if I miss a day?", answer: "The current streak restarts. Your longest streak, points and medals stay, and suggestions ease you back in." },
  { ask: "I forgot to log something. Is it lost?", answer: "You can add activities up to 30 days back, and your streak, goals and challenges update to match." },
  { ask: "What can other people see?", answer: "Your first name, last initial, avatar and points. Your weight, notes and history stay private." },
];

export function Questions() {
  return (
    <section id="faq" className="mx-auto grid max-w-[1200px] scroll-mt-20 gap-8 px-5 py-16 sm:px-8 sm:py-22 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
      <h2 className="display self-start text-[clamp(1.75rem,3.2vw,2.7rem)] text-balance lg:sticky lg:top-32">Questions, answered</h2>
      <div>
        {QUESTIONS.map(({ ask, answer }) => (
          <details key={ask} name="questions" className="group border-b border-input/60 first:border-t">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4.5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
              {ask}
              <Plus className="size-5 shrink-0 transition-transform duration-300 group-open:rotate-45" aria-hidden />
            </summary>
            <p className="max-w-[60ch] pb-5 leading-relaxed text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
