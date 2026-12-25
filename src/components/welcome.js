"use client";

import { useState } from "react";
import { friends } from "@/content/looks.mjs";
import { ding } from "@/lib/audio";
import { setProfile, useSaved } from "@/lib/store";
import { loadTalk } from "@/lib/talk";
import { Cast } from "./art";
import { Avatar, Label } from "./parts";

export function Welcome() {
  const saved = useSaved();
  const [step, setStep] = useState(0);
  const [friend, setFriend] = useState("puppy");
  const [name, setName] = useState(saved.name);

  if (step === 0) {
    return (
      <main className="welcome">
        <div className="bento" aria-hidden="true">
          <div className="tile tile-tall tone-sky"><b>អាន<br />ស្តាប់<br />លេង</b><Cast name="astronaut" /></div>
          <div className="tile tone-grape"><Cast name="tiger" /></div>
          <div className="tile tile-black"><span className="letter">ក</span><b>រៀនអក្សរ</b></div>
          <div className="tile tone-coral"><Cast name="star" /></div>
        </div>
        <div className="welcome-text">
          <h1>ចេះអាន ចេះនិយាយ</h1>
          <p>សៀវភៅរឿង និងល្បែង អានជាភាសាខ្មែរ<br /><span lang="en">Khmer stories and games that talk</span></p>
          <button type="button" className="button button-main" onClick={() => { loadTalk("chat"); setStep(1); }}><Label km="ចាប់ផ្តើម" en="Get started" /></button>
        </div>
      </main>
    );
  }
  const start = (event) => {
    event.preventDefault();
    ding();
    setProfile({ friend, name: name.trim().slice(0, 20) });
  };
  return (
    <main className="welcome">
      <form className="choose" onSubmit={start}>
        <h1>ជ្រើសរើសមិត្តរបស់អ្នក</h1>
        <p lang="en">Choose your friend</p>
        <Avatar cast={friend} className="avatar-big" />
        <div className="friend-row">
          {friends.filter((f) => f.coins === 0).map((f) => (
            <button key={f.cast} type="button" aria-pressed={friend === f.cast} aria-label={f.cast} onClick={() => setFriend(f.cast)}><Avatar cast={f.cast} /></button>
          ))}
        </div>
        <label>ខ្ញុំឈ្មោះ <span lang="en">My name (optional)</span>
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={20} autoComplete="off" />
        </label>
        <button type="submit" className="button button-main"><Label km="តោះទៅ!" en="Let’s go" /></button>
      </form>
    </main>
  );
}
