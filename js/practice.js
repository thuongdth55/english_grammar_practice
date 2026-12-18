.sheet{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:20px}
.q{font:400 24px/2.2 "Source Serif 4",Georgia,serif;margin:10px 0 0}
.vi{font:400 18px/2 "Source Serif 4",Georgia,serif;margin:2px 0 0;padding-top:6px;border-top:1px dashed var(--line)}
.vi span{border-bottom:3px solid var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);border-radius:3px;padding:1px 2px}
.tk.seen{border-bottom:2px dotted var(--mute)}.tk.cur{background:var(--mark);color:#1b2a49;border-radius:3px}
.sg .lab{display:none;font:600 12px "IBM Plex Sans";color:#fff;background:var(--c);border-radius:99px;padding:1px 8px;margin-right:4px;vertical-align:middle;line-height:1.6}
.sg.rev{box-shadow:inset 0 -3px 0 var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);border-radius:3px;padding:2px 3px}
.sg.rev .lab{display:inline-block}
.sg.ask .tk{cursor:pointer}.sg.ask .tk:hover{background:color-mix(in srgb,var(--mark) 55%,transparent)}
.blank{display:inline-block;min-width:104px;text-align:center;border-bottom:2px solid var(--ink);font-weight:600;margin:0 2px}
.blank.ok{color:var(--ok);border-color:var(--ok)}
.box{margin:12px 0;padding:12px 14px;border-left:4px solid var(--mark);background:var(--bg);border-radius:0 8px 8px 0;min-height:64px}
.box .big{font-size:17px}.box ul{margin:6px 0 0;padding-left:20px}
.bad{color:var(--bad);font-weight:700;font-size:20px}.good{color:var(--ok);font-weight:700}
.opts{display:grid;gap:8px}
.opt{display:flex;align-items:flex-start;gap:14px;text-align:left;width:100%;padding:9px 14px;border-radius:10px;font-size:17px}
.bub{flex:none;width:30px;height:30px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;font-size:13px;font-weight:600}
.opt .d{display:block;font-size:14px;color:var(--mute)}
.opt.correct{background:var(--okbg);border-color:var(--ok)}.opt.correct .bub{background:var(--ok);border-color:var(--ok);color:#fff}
.opt.wrong{background:var(--badbg);border-color:var(--bad)}.opt.wrong .bub{background:var(--bad);border-color:var(--bad);color:#fff}
.opt:disabled{opacity:1;cursor:default}
details{margin-top:20px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:0 16px}
summary{cursor:pointer;padding:11px 0;font-weight:600}details>div{padding:0 0 14px}
textarea{width:100%;min-height:120px;font:13px/1.4 ui-monospace,Menlo,monospace;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:10px}
@media (max-width:520px){.q{font-size:20px}.vi{font-size:16px}.sheet{padding:14px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}

:root{--gloss:#0b7a8a}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--gloss:#5fd0e0}}
:root[data-theme="dark"]{--gloss:#5fd0e0}
.box{margin:12px 0 4px;background:color-mix(in srgb,var(--mark) 20%,var(--card));border-left:6px solid var(--mark)}
.box .big{font-size:19px}
.stages{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.stg{font-size:12px;font-weight:600;padding:2px 10px;border-radius:99px;border:1px solid var(--line);color:var(--mute);background:var(--card)}
.stg.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
dialog#boom{border:0;border-radius:18px;padding:28px 24px;max-width:380px;width:calc(100% - 32px);text-align:center;background:var(--card);color:var(--ink);box-shadow:0 0 0 4px var(--bad),0 20px 60px rgba(0,0,0,.5);animation:shake .5s}
dialog#boom::backdrop{background:rgba(110,0,0,.6)}
dialog#boom h2{font:600 20px/1.4 "IBM Plex Sans",sans-serif;margin:6px 0 8px}
dialog#boom button{padding:10px 32px;font-size:17px}
.boom-fx{font-size:88px;line-height:1.1;animation:boom .7s ease-out}
@keyframes boom{0%{transform:scale(.1) rotate(-25deg);opacity:0}55%{transform:scale(1.6) rotate(10deg);opacity:1}100%{transform:scale(1) rotate(0)}}
@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
@media (prefers-reduced-motion:reduce){dialog#boom,.boom-fx{animation:none}}

.vg{display:inline-flex;flex-direction:column;align-items:center;vertical-align:bottom}
.vn{width:0;min-width:100%;text-align:center;font:600 12px/1.25 "IBM Plex Sans",sans-serif;color:var(--gloss);white-space:normal;overflow-wrap:anywhere}
.vg.cur .vn{background:var(--mark);color:#1b2a49;border-radius:4px}

.vnext{font:600 13px "IBM Plex Sans",sans-serif;padding:2px 10px;margin-left:8px;vertical-align:middle}
dialog#congrats{overflow:hidden;border:0;border-radius:18px;padding:28px 24px;max-width:400px;width:calc(100% - 32px);text-align:center;background:var(--card);color:var(--ink);box-shadow:0 0 0 4px var(--ok),0 20px 60px rgba(0,0,0,.5)}
dialog#congrats::backdrop{background:rgba(10,60,40,.55)}
dialog#congrats>*:not(.confetti){position:relative}
dialog#congrats h2{font:600 20px/1.4 "IBM Plex Sans",sans-serif;margin:6px 0 8px}
dialog#congrats p{margin:0 0 14px}
dialog#congrats button{padding:10px 16px;font-size:16px}
.confetti{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.confetti i{position:absolute;top:-16px;width:8px;height:14px;opacity:.95;animation:fall linear infinite}
@keyframes fall{to{transform:translateY(460px) rotate(600deg)}}
@media (prefers-reduced-motion:reduce){.confetti{display:none}}

.tk.seen{background:none;border-bottom:0}
.qbox{margin:12px 0;padding:14px 16px;border:3px solid var(--ink);border-radius:12px;background:var(--card)}
.qt{font:600 13px "IBM Plex Sans",sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--mute);margin-bottom:4px}
.qq{font:600 22px/1.4 "IBM Plex Sans",sans-serif}
.qa{margin-top:8px;font-size:16px}
.qbox .pri{margin-top:10px}
@media (max-width:520px){.qq{font-size:19px}}

.vg .vn{background:var(--mark);color:#1b2a49;border-radius:4px;padding:0 3px}
.sg.rev{color:var(--c)}

.kw .vn{margin-bottom:5px}
.vbk{display:none;align-self:stretch;height:6px;margin-bottom:1px;border:1px solid var(--mute);border-bottom:0;position:relative}
.vbk::before{content:"";position:absolute;left:50%;top:-5px;height:4px;border-left:1px solid var(--mute)}

.kw .vbk{display:block}
.kw .wf{display:none}
.kw .vg .vn{background:none;color:var(--gloss);padding:0}
