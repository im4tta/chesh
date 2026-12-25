"use client";

import { useEffect } from "react";
import { play } from "@/lib/audio";
import { go } from "@/lib/route";
import { Petals, Stars } from "./bits";
import { Again, Home, Pencil, Play } from "./icons";
import { Mascot } from "./mascot";

export function Finish({ deck, stars, onAgain, next }) {
  useEffect(() => { play("ui", "done"); }, []);
  return (
    <div className={`screen finish land-${deck.isScript ? "letters" : "words"}`}>
      <Petals />
      <Mascot mood="happy" size={190} />
      <h1 className="khmer">អបអរសាទរ!</h1>
      <Stars count={stars} size={64} />
      <div className="finish-actions">
        {next && (
          <button className="big-button go" onClick={() => { go(`deck/${deck.id}/${next}`); }}>
            {next === "write" ? <Pencil /> : <Play />}<span><span className="khmer">{next === "write" ? "សរសេរ" : "លេង"}</span><small>{next === "write" ? "Write" : "Play"}</small></span>
          </button>
        )}
        <button className="big-button" onClick={onAgain}><Again /><span><span className="khmer">ម្តងទៀត</span><small>Again</small></span></button>
        <button className="big-button" onClick={() => go(deck.isScript ? "letters" : "words")}><Home /><span><span className="khmer">ទៅផ្ទះ</span><small>Home</small></span></button>
      </div>
    </div>
  );
}
