"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Terminal } from "lucide-react";
import type { SocialLink } from "@/types/portfolio";

type Entry = { command: string; description: string; output?: string; href?: string };

export function ContactTerminal({ name, title, email, socials, projectsHref, skillsHref }: {
  name: string;
  title: string;
  email: string;
  socials: readonly SocialLink[];
  projectsHref: string;
  skillsHref: string;
}) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<Entry[]>([]);
  const outputRef = useRef<HTMLDivElement>(null);
  const commands: Entry[] = [
    { command: "help", description: "List available commands" },
    { command: "whoami", description: "About this portfolio", output: `${name} · ${title}` },
    { command: "email", description: "Open an email draft", href: `mailto:${email}`, output: email },
    ...socials.map((social) => ({ command: social.id, description: `Visit ${social.label}`, href: social.url })),
    { command: "projects", description: "Explore the project archive", href: projectsHref },
    { command: "skills", description: "Explore the technical toolkit", href: skillsHref },
    ...(skillsHref === "#skills" ? [{ command: "animation", description: "Replay the skill network", output: "Skill network selected." }] : []),
    { command: "clear", description: "Clear the session" },
  ];

  useEffect(() => {
    const output = outputRef.current;
    if (output) output.scrollTop = output.scrollHeight;
  }, [history]);

  function run(raw: string) {
    const command = raw.trim().toLowerCase();
    if (!command) return;
    setInput("");
    if (command === "clear") {
      setHistory([]);
      return;
    }
    const entry = commands.find((item) => item.command === command);
    if (command === "animation" && entry && skillsHref === "#skills") {
      const network = document.getElementById("toolkit");
      network?.dispatchEvent(new Event("signal-replay"));
      network?.scrollIntoView({ block: "center" });
      network?.querySelector("a")?.focus({ preventScroll: true });
    }
    const result = command === "help"
      ? { command, description: "Available commands", output: commands.map((item) => item.command).join(" · ") }
      : entry ?? { command, description: "Unknown command", output: "Type help to see available commands." };
    setHistory((previous) => [...previous.slice(-39), result]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(input);
  }

  return (
    <div className="contact-terminal">
      <div className="window-bar"><span className="window-lights" aria-hidden="true"><i /><i /><i /></span><span>visitor@portfolio:/contact</span><Terminal size={15} aria-hidden="true" /></div>
      <div className="contact-terminal__body">
        <div className="contact-terminal__session">
          <div ref={outputRef} className="terminal-output" role="log" aria-label="Command output" tabIndex={0}>
            <p className="terminal-prompt">Session ready.</p>
            <p>Type <code>help</code> or choose a command.</p>
            {history.map((entry, index) => (
              <div className="terminal-entry" key={index}>
                <p className="terminal-prompt">$ {entry.command}</p>
                {entry.href ? <a href={entry.href}>{entry.output ?? entry.description} <ArrowUpRight size={13} aria-hidden="true" /></a> : <p>{entry.output}</p>}
              </div>
            ))}
          </div>
          <form className="terminal-input" onSubmit={submit}>
            <label htmlFor="terminal-command" className="terminal-prompt"><span aria-hidden="true">$</span><span className="sr-only">Terminal command</span></label>
            <input id="terminal-command" value={input} onChange={(event) => setInput(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={80} placeholder="Enter a command" />
            <button type="submit" disabled={!input.trim()}>Run</button>
          </form>
        </div>
        <aside className="terminal-index" aria-label="Command index">
          <p>Command index</p>
          <ul>{commands.map((entry) => <li key={entry.command}><button type="button" onClick={() => run(entry.command)}><code>{entry.command}</code><span>{entry.description}</span></button></li>)}</ul>
        </aside>
      </div>
    </div>
  );
}
