"use client";

/** Settings, mostly for a grown-up, so the English stays even when it is hidden elsewhere. */

import { useEffect, useState } from "react";
import { bookById } from "@/content/books.mjs";
import { ding, say } from "@/lib/audio";
import { eraseAll, setProfile, toggleNight, useSaved } from "@/lib/store";
import { chat, loadTalk, quiet } from "@/lib/talk";
import * as Icon from "./icons";
import { Avatar, Label, TabBar, useReady } from "./parts";

const SPEEDS = [
  [0.7, "turtle", "យឺតណាស់", "Very slow"],
  [0.85, "elephant", "យឺត", "Slow"],
  [1, "puppy", "ធម្មតា", "Normal"],
  [1.25, "rabbit", "លឿន", "Fast"],
];
const CHATTY = [
  ["lots", "ច្រើន", "A lot"],
  ["little", "តិច", "A little"],
  ["off", "ស្ងាត់", "Quiet"],
];

const sample = () => say("puppy", bookById.puppy.pages[0].km);

function Switch({ glyph, km, en, on, onChange }) {
  return (
    <button type="button" className="setting switch" role="switch" aria-checked={on} onClick={onChange}>
      {glyph}<Label km={km} en={en} /><span className="knob" aria-hidden="true" />
    </button>
  );
}

export function Settings() {
  const saved = useSaved();
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    loadTalk("chat");
    return quiet;
  }, []);
  if (!useReady()) return null;

  return (
    <main className="home settings">
      <header className="hello">
        <a className="round" href="#/me" aria-label="ត្រឡប់"><Icon.Back /></a>
        <h1>ការកំណត់<small lang="en">Settings</small></h1>
      </header>

      <section className="setting" aria-labelledby="speed">
        <h2 id="speed">ល្បឿនសំឡេង<small lang="en">Voice speed</small></h2>
        <div className="options options-4">
          {SPEEDS.map(([speed, cast, km, en]) => (
            <button key={speed} type="button" aria-pressed={saved.speed === speed} onClick={() => { setProfile({ speed }); sample(); }}>
              <Avatar cast={cast} /><Label km={km} en={en} />
            </button>
          ))}
        </div>
        <button type="button" className="button" onClick={sample}><Icon.Speaker /><Label km="ស្តាប់សាកល្បង" en="Try it" /></button>
      </section>

      <section className="setting" aria-labelledby="chatty">
        <h2 id="chatty">មិត្តនិយាយ<small lang="en">How much the friend talks</small></h2>
        <div className="options">
          {CHATTY.map(([chatty, km, en]) => (
            <button key={chatty} type="button" aria-pressed={saved.chatty === chatty} onClick={() => { setProfile({ chatty }); if (chatty === "off") quiet(); else chat("poke"); }}>
              <Label km={km} en={en} />
            </button>
          ))}
        </div>
      </section>

      <Switch glyph={<Icon.Bell />} km="សំឡេងកណ្តឹង" en="Sound effects" on={saved.sounds} onChange={() => { setProfile({ sounds: !saved.sounds }); ding(); }} />
      <Switch glyph={<Icon.Letters />} km="ភាសាអង់គ្លេស" en="Show English" on={saved.english} onChange={() => setProfile({ english: !saved.english })} />
      <Switch glyph={saved.night ? <Icon.Moon /> : <Icon.Sun />} km="ពន្លឺយប់" en="Night mode" on={saved.night} onChange={() => { toggleNight(); chat(saved.night ? "lightsOn" : "lightsOff"); }} />

      <label className="setting">
        <span className="setting-name">ឈ្មោះ<small lang="en">Child’s name</small></span>
        <input value={saved.name} onChange={(event) => setProfile({ name: event.target.value.slice(0, 20) })} maxLength={20} autoComplete="off" />
      </label>

      <section className="setting" aria-labelledby="erase">
        <h2 id="erase">ចាប់ផ្តើមឡើងវិញ<small lang="en">Start over: erases coins, friends, words and settings</small></h2>
        {asking ? (
          <div className="options">
            <button type="button" className="danger" onClick={eraseAll}><Label km="លុបទាំងអស់" en="Erase everything" /></button>
            <button type="button" onClick={() => setAsking(false)}><Label km="ទេ" en="Keep it" /></button>
          </div>
        ) : <button type="button" className="button" onClick={() => setAsking(true)}><Label km="លុប…" en="Erase…" /></button>}
      </section>
      <TabBar here="me" />
    </main>
  );
}
