// Context banter (phase 6): short partner lines that pop up while you play and never stop the game.
// Triggered by where you are, what you're doing and the time of day. Lines use {cast} tokens.
import { CAST, castText } from './cast.js';

const LINES = {
  'district:STEARNS WHARF PIER': [
    ['gus', 'This pier is older than my grandmother’s recipe for peach cobbler, {shawn}. Respect the planks.'],
    ['shawn', 'Smell that, {gus}? Salt, fried fish, and secrets. Mostly fried fish.']
  ],
  'district:SANTA BARBARA MARINA': [
    ['shawn', 'One day, {gus}, we’ll own a boat. We’ll name it the Blueberry Two.'],
    ['gus', 'I get seasick looking at boats, {shawn}. I get seasick looking at you looking at boats.']
  ],
  'district:WEST BEACH': [
    ['shawn', 'Volleyball later? I’ll spike. You’ll… be near the ball.'],
    ['gus', 'Sunscreen, {shawn}. Zinc. You’re already turning a shade I call “lobster bisque.”']
  ],
  'district:LIGHTHOUSE OVERLOOK': [
    ['shawn', 'Best view in town, {gus}. I can see my house from here. I can’t, but it’s a nice thing to say.'],
    ['gus', 'I am not standing near that railing. Railings are where things happen in our line of work.']
  ],
  'district:STATE STREET': [
    ['gus', 'Do NOT go into the juice place, {shawn}. We have a case.'],
    ['shawn', 'State Street, {gus}. Where tourists go to buy hats they’ll wear once.']
  ],
  'district:S.B.P.D. HEADQUARTERS': [['gus', 'Act natural. Lassiter can smell fear. And churros.']],
  'room:psych': [
    ['shawn', 'Home sweet office. {gus}, did you water the plant? We don’t have a plant. We should get a plant.'],
    ['gus', 'The pineapple shelf is looking a little empty, {shawn}. Just saying.']
  ],
  'room:sbpd': [
    ['shawn', 'Everybody act cool. We’re basically cops. Cops with better hair.'],
    ['gus', 'Don’t touch anything, {shawn}. Last time you touched something it was evidence.']
  ],
  'room:cafe': [['shawn', 'Pineapple smoothie, {gus}? It’s for the investigation.']],
  drive_fast: [
    ['gus', '{shawn}! The Blueberry is a 2002 Echo, not a getaway car!'],
    ['shawn', 'Feel that, {gus}? That’s the wind of justice. Also an open window.'],
    ['gus', 'Speed limit, {shawn}! Lassiter would love to write you a ticket. He has a special pen for it.']
  ],
  night: [
    ['gus', 'It’s getting dark, {shawn}. This is when the creepy stuff happens.'],
    ['shawn', 'Night shift, {gus}. My senses are heightened. Also my snack cravings.']
  ],
  idle: [
    ['gus', '{shawn}? You’re staring at nothing again. Is that a vision or are you hungry?'],
    ['shawn', 'I’m letting the clues come to me, {gus}. It’s a technique.']
  ]
};

export function createBanter({ settings }) {
  const el = document.getElementById('banter');
  const who = document.getElementById('banterWho');
  const text = document.getElementById('banterText');
  const seen = new Set();
  const lastIdx = {};
  const st = { cooldown: 8, showFor: 0, lastKey: null, idle: 0, nightSaid: false, district: null };

  function say(key, force = false) {
    const pool = LINES[key];
    if (!pool || (!force && st.cooldown > 0)) return false;
    let i = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && i === lastIdx[key]) i = (i + 1) % pool.length;
    lastIdx[key] = i;
    const [w, t] = pool[i];
    who.textContent = CAST[w].short;
    text.textContent = castText(t);
    el.classList.remove('hidden');
    st.showFor = settings.reduceMotion ? 5 : 4.2;
    st.cooldown = 30;
    st.lastKey = key;
    return true;
  }

  // ctx: { playing, district, inside, speed, moving, night }
  function update(dt, ctx) {
    st.cooldown -= dt;
    if (st.showFor > 0) {
      st.showFor -= dt;
      if (st.showFor <= 0) el.classList.add('hidden');
    }
    if (!ctx.playing) return;
    const place = ctx.inside ? `room:${ctx.inside}` : `district:${ctx.district}`;
    if (place !== st.district) {
      st.district = place;
      if (!seen.has(place) && LINES[place]) {
        // first visit this session: allow sooner than the usual cooldown
        if (st.cooldown < 18) {
          seen.add(place);
          say(place, true);
          return;
        }
      }
    }
    if (ctx.speed > 15 && say('drive_fast')) return;
    if (ctx.night > 0.75 && !st.nightSaid && say('night')) {
      st.nightSaid = true;
      return;
    }
    st.idle = ctx.moving ? 0 : st.idle + dt;
    if (st.idle > 25 && say('idle')) st.idle = 0;
  }

  function hide() {
    el.classList.add('hidden');
    st.showFor = 0;
  }

  return { say, update, hide, st };
}
