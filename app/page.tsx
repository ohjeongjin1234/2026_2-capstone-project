import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-[#dfefff] px-4 py-10 font-sans dark:bg-black">
      <main className="flex w-full max-w-3xl flex-col justify-between rounded-[28px] border-4 border-[#1d3557] bg-[#f8fbff] px-6 py-8 shadow-[0_12px_0_#ffca3a] sm:px-10 sm:py-10">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Image
            className="dark:invert h-5 w-[100px]"
            src="/next.svg"
            alt="Next.js logo"
            width={100}
            height={20}
            priority
          />
          <span className="rounded-full border-2 border-[#1d3557] bg-[#d8f3dc] px-2 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-[#1d3557]">
            Arcade mode
          </span>
        </div>

        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <div className="rounded-full border-2 border-[#1d3557] bg-[#ffd166] px-3 py-1 text-[10px] font-black uppercase tracking-[0.28em] text-[#1d3557]">
            Level up
          </div>
          <h1 className="max-w-xs text-4xl font-black leading-[1.05] tracking-[-0.06em] text-[#1d3557] sm:text-5xl">
            Ready
            <span className="mt-1 block text-[#ff6b6b]">Player?</span>
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Looking for a starting point or more instructions? Head over to{" "}
            <a
              href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Templates
            </a>{" "}
            or the{" "}
            <a
              href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
              className="font-medium text-zinc-950 dark:text-zinc-50"
            >
              Learning
            </a>{" "}
            center.
          </p>
        </div>

        <div className="mt-7 grid w-full max-w-md grid-cols-3 gap-3 text-left">
          {[
            ["Score", "98K"],
            ["Combo", "x12"],
            ["Rank", "A+"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border-2 border-[#1d3557] bg-[#eaf4ff] p-3 shadow-[0_4px_0_#90e0ef]"
            >
              <div className="text-[9px] font-black uppercase tracking-[0.22em] text-[#5d728a]">
                {label}
              </div>
              <div className="mt-2 text-xl font-black text-[#1d3557]">{value}</div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-4 text-base font-medium sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full border-4 border-[#1d3557] bg-[#ffb703] px-5 text-[#1d3557] shadow-[0_6px_0_#f77f00] transition-transform hover:-translate-y-0.5 md:w-[180px]"
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="dark:invert h-[14px] w-4"
              src="/vercel.svg"
              alt="Vercel logomark"
              width={16}
              height={14}
            />
            Play now
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border-4 border-[#1d3557] bg-[#90e0ef] px-5 text-[#1d3557] shadow-[0_6px_0_#48bfe3] transition-transform hover:-translate-y-0.5 md:w-[180px]"
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            Rules
          </a>
        </div>
      </main>
    </div>
  );
}
