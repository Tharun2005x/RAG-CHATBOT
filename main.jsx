import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Plus,
  ArrowUp,
  CloudUpload,
  Settings2,
  PanelLeft,
  FileText,
  MessageCircle,
  ScanSearch,
  ListChecks,
  Moon,
  Sun,
  ChevronDown,
  Paperclip,
  X,
  BookOpen,
  SlidersHorizontal,
  Copy,
  Check,
  MessagesSquare,
} from "lucide-react";
import Markdown from "react-markdown";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import { Crane, Landscape } from "./Landscape";
import "./style.css";

const defaults = {
  Cohere: "command-a-03-2025",
  Google: "gemini-2.5-flash",
  "Hugging Face": "Qwen/Qwen2.5-72B-Instruct",
};
const initial = {
  provider: "Cohere",
  model: defaults.Cohere,
  library: "",
  retrieval: "Semantic",
  temperature: 0.3,
  top_p: 1,
};
async function api(path, options) {
  const res = await fetch("/api/" + path, options);
  const data = await res.json();
  if (!res.ok)
    throw Error(
      typeof data.detail === "string"
        ? data.detail
        : "Check your input and try again.",
    );
  return data;
}
function Answer({ message: m }) {
  const [copied, mark] = useState(false);
  return (
    <article>
      <p className="bubble">{m.question}</p>
      <div className="flex items-center gap-2 font-bold">
        <Crane size={30} />
        Folio
        <button
          className="icon ml-auto"
          title="Copy answer"
          onClick={async () => {
            await navigator.clipboard.writeText(m.answer);
            mark(true);
            setTimeout(() => mark(false), 1800);
          }}
        >
          {copied ? <Check /> : <Copy />}
        </button>
      </div>
      <div className="answer">
        <Markdown components={{ img: ({ alt }) => <span>{alt}</span> }}>
          {m.answer}
        </Markdown>
      </div>
      {m.sources.map((s, j) => (
        <details key={j}>
          <summary>
            [{j + 1}] {s.name}
          </summary>
          {s.text}
        </details>
      ))}
    </article>
  );
}
function App() {
  const [settings, set] = useState(initial);
  const [items, list] = useState([]),
    [threads, save] = useState([]),
    [id, pick] = useState(0),
    [question, type] = useState("");
  const [busy, wait] = useState(""),
    [error, warn] = useState(""),
    [drag, hover] = useState(false);
  const [open, toggle] = useState(innerWidth >= 768),
    [dark, theme] = useState(localStorage.theme === "dark");
  const field = useRef(),
    bottom = useRef(),
    files = useRef(),
    dialog = useRef();
  const messages = threads.find((t) => t.id === id)?.messages || [];
  const active = items.find((x) => x.id === settings.library);
  const chatting = !!messages.length || busy === "Thinking";
  useEffect(() => {
    api("library")
      .then(list)
      .catch((e) => warn(e.message));
  }, []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [busy, id, messages.length]);
  useEffect(() => {
    const close = (e) => {
      if (e.key === "Escape" && innerWidth < 768) toggle(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  function change(obj) {
    set({ ...settings, ...obj });
    warn("");
  }
  function select(library, thread) {
    pick(thread?.id || 0);
    type("");
    set(thread?.settings || { ...settings, library });
    warn("");
    if (innerWidth < 768) toggle(false);
  }
  async function upload(batch) {
    if (!batch.length || busy) return;
    const body = new FormData();
    for (const f of batch) body.append("files", f);
    wait("Indexing documents");
    warn("");
    try {
      const item = await api("library", { method: "POST", body });
      list([item, ...items]);
      select(item.id);
    } catch (e) {
      warn(e.message);
    } finally {
      wait("");
    }
  }
  async function send(e) {
    e.preventDefault();
    if (!question.trim() || busy) return;
    wait("Thinking");
    warn("");
    try {
      const data = await api("chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          question,
          history: messages.slice(-5).map((m) => [m.question, m.answer]),
        }),
      });
      const key = id || Date.now();
      save([
        { id: key, settings, messages: [...messages, { question, ...data }] },
        ...threads.filter((t) => t.id !== key),
      ]);
      pick(key);
      type("");
    } catch (e) {
      warn(e.message);
    } finally {
      wait("");
      setTimeout(() => field.current?.focus());
    }
  }
  const prompts = [
    [
      FileText,
      "Summarize",
      active
        ? "Summarize the main points with citations."
        : "Summarize the following text: ",
    ],
    [
      ScanSearch,
      "Explain a concept",
      active
        ? "Explain the central idea in simple terms."
        : "Explain in simple terms: ",
    ],
    [
      ListChecks,
      "Make a plan",
      active
        ? "List next steps based on the documents."
        : "Create a step-by-step plan for ",
    ],
  ];
  const loading = (
    <div role="status" className="loading">
      {busy}
      <i />
      <i />
      <i />
    </div>
  );
  return (
    <div
      data-dark={dark}
      className="shell flex h-dvh"
      onDragOver={(e) => {
        e.preventDefault();
        if (!busy) hover(true);
      }}
      onDrop={(e) => {
        e.preventDefault();
        hover(false);
        upload(e.dataTransfer.files);
      }}
    >
      {drag && (
        <div className="drop" onDragLeave={() => hover(false)}>
          Drop documents to create a library
        </div>
      )}
      <input
        hidden
        type="file"
        ref={files}
        multiple
        accept=".pdf,.txt,.docx,.csv"
        onChange={(e) => {
          upload(e.target.files);
          e.target.value = "";
        }}
      />
      {open && (
        <>
          <div
            className="fixed inset-0 bg-black/25 z-10 md:hidden"
            onClick={() => toggle(false)}
          />
          <aside className="absolute md:static z-20 h-full shrink-0 flex flex-col">
            <div className="brand">
              <Crane />
              Folio
              <button
                title="Close sidebar"
                className="icon ml-auto"
                onClick={() => toggle(false)}
              >
                <PanelLeft />
              </button>
            </div>
            <fieldset
              disabled={!!busy}
              className="flex flex-col min-h-0 flex-1"
            >
              <button className="primary" onClick={() => select("")}>
                <Plus />
                New chat
              </button>
              <div className="overflow-auto flex-1">
                <h2>
                  <BookOpen />
                  Library <span className="count">{items.length}</span>
                </h2>
                <button
                  className="upload"
                  onClick={() => files.current.click()}
                >
                  <CloudUpload />
                  Upload documents
                  <small>PDF, DOCX, TXT, CSV · 10 MB each</small>
                </button>
                {items.map((x) => (
                  <button
                    key={x.id}
                    title={x.name}
                    className={"row " + (active === x ? "selected" : "")}
                    onClick={() => select(x.id)}
                  >
                    <FileText />
                    <span className="truncate">{x.name}</span>
                  </button>
                ))}
                <h2>
                  <MessagesSquare />
                  Recent chats
                </h2>
                {!threads.length && (
                  <p className="muted text-[13px] px-2">
                    Chats from this session will appear here.
                  </p>
                )}
                {threads.map((t) => (
                  <button
                    className={"row " + (id === t.id ? "selected" : "")}
                    key={t.id}
                    onClick={() => select("", t)}
                  >
                    <MessageCircle />
                    <span className="truncate">{t.messages[0].question}</span>
                  </button>
                ))}
              </div>
              <button
                className="row border-t pt-5"
                onClick={() => dialog.current.showModal()}
              >
                <Settings2 />
                Model settings
              </button>
            </fieldset>
            {error && <p className="alert">{error}</p>}
          </aside>
        </>
      )}
      <main
        className={
          "relative isolate flex flex-col min-w-0 flex-1 " +
          (chatting ? "chat" : "")
        }
      >
        <Landscape dark={dark} />
        <header className="flex items-center gap-2">
          {!open && (
            <button
              className="icon"
              title="Open sidebar"
              onClick={() => toggle(true)}
            >
              <PanelLeft />
            </button>
          )}
          <div className="provider">
            <span className="dot" />
            {settings.provider}
            <ChevronDown />
            <select
              disabled={!!busy}
              aria-label="Provider"
              value={settings.provider}
              onChange={(e) => {
                const provider = e.target.value;
                change({ provider, model: defaults[provider] });
              }}
            >
              {Object.keys(defaults).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <button
            className="icon ml-auto glass"
            title={dark ? "Light mode" : "Dark mode"}
            onClick={() => {
              localStorage.theme = dark ? "light" : "dark";
              theme(!dark);
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="icon glass"
            title="Model settings"
            disabled={!!busy}
            onClick={() => dialog.current.showModal()}
          >
            <SlidersHorizontal />
          </button>
        </header>
        {chatting && (
          <section className="overflow-auto flex-1 px-4">
            <div className="measure mx-auto">
              {messages.map((m, i) => (
                <Answer key={i} message={m} />
              ))}
              {busy && (
                <>
                  {busy === "Thinking" && <p className="bubble">{question}</p>}
                  {loading}
                </>
              )}
              <div ref={bottom} />
            </div>
          </section>
        )}
        <div className={chatting ? "dock" : "welcome"}>
          <div className="measure mx-auto">
            {!chatting && (
              <div className="intro">
                <Crane size={78} />
                <h1>
                  {active ? (
                    <>
                      Ask your <em>documents.</em>
                    </>
                  ) : (
                    <>
                      Where shall we <em>begin?</em>
                    </>
                  )}
                </h1>
                <p>
                  {active
                    ? "Explore your files with answers linked to sources."
                    : "Ask a question or bring your documents into the conversation."}
                </p>
              </div>
            )}
            {error && (
              <p className="alert" role="alert">
                {error}
                <button title="Dismiss" onClick={() => warn("")}>
                  <X />
                </button>
              </p>
            )}
            <form onSubmit={send}>
              {active && (
                <button
                  type="button"
                  title="Start a general chat"
                  disabled={!!busy}
                  className="fileTag"
                  onClick={() => select("")}
                >
                  <FileText />
                  <span className="truncate">{active.name}</span>
                  <X />
                </button>
              )}
              <textarea
                ref={field}
                disabled={!!busy}
                rows="2"
                maxLength={6000}
                aria-label="Message"
                placeholder={
                  active ? "Ask about your files…" : "Ask Folio anything…"
                }
                value={question}
                onChange={(e) => type(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  )
                    send(e);
                }}
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!!busy}
                  className="attach"
                  onClick={() => files.current.click()}
                >
                  <Paperclip />
                  Attach
                </button>
                <button
                  type="button"
                  className="model truncate"
                  disabled={!!busy}
                  onClick={() => dialog.current.showModal()}
                >
                  {settings.model}
                </button>
                <button
                  aria-label="Send"
                  disabled={!question.trim() || !!busy}
                  className="send ml-auto"
                >
                  <ArrowUp />
                </button>
              </div>
            </form>
            {!chatting &&
              (busy ? (
                loading
              ) : (
                <div className="prompts">
                  {prompts.map(([Icon, label, q]) => (
                    <button
                      key={label}
                      onClick={() => {
                        type(q);
                        field.current.focus();
                      }}
                    >
                      <Icon />
                      {label}
                    </button>
                  ))}
                </div>
              ))}
          </div>
        </div>
        <footer>
          Messages and relevant excerpts are sent to {settings.provider}.
        </footer>
      </main>
      <dialog ref={dialog}>
        <div className="flex items-center justify-between text-xl font-semibold">
          Model settings
          <button
            title="Close"
            className="icon"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        <label>
          {settings.provider} model
          <input
            value={settings.model}
            onChange={(e) => change({ model: e.target.value })}
          />
        </label>
        <label>
          Reply language
          <input
            placeholder="Automatic"
            value={settings.language || ""}
            onChange={(e) => change({ language: e.target.value || undefined })}
          />
        </label>
        {["temperature", "top_p"].map((k, i) => (
          <label key={k}>
            {i ? "Top P" : "Temperature"} · {settings[k]}
            <input
              type="range"
              min={i ? 0.01 : 0}
              max="1"
              step=".01"
              value={settings[k]}
              onChange={(e) => change({ [k]: +e.target.value })}
            />
          </label>
        ))}
        <label>
          Retrieval
          <select
            value={settings.retrieval}
            onChange={(e) => change({ retrieval: e.target.value })}
          >
            <option>Semantic</option>
            <option>Cohere</option>
          </select>
        </label>
        <button className="primary" onClick={() => dialog.current.close()}>
          Done
        </button>
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);

