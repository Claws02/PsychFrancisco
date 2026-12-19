// Live Canvas Mini-Map & Full City GPS Renderer

export class MiniMapRenderer {
  constructor(smallCanvas, fullCanvas) {
    this.smallCanvas = smallCanvas;
    this.smallCtx = smallCanvas ? smallCanvas.getContext('2d') : null;
    this.fullCanvas = fullCanvas;
    this.fullCtx = fullCanvas ? fullCanvas.getContext('2d') : null;
  }

  worldToMap(x, z, w, h) {
    // World bounds: x in [-72, 72], z in [-72, 34]
    const nx = (x + 72) / 144;
    const nz = (z + 72) / 106;
    return { x: nx * w, y: nz * h };
  }

  draw(state, time) {
    if (this.smallCtx) {
      this.renderToCanvas(this.smallCtx, this.smallCanvas.width, this.smallCanvas.height, state, time, false);
    }
    if (this.fullCtx && !document.getElementById('mapOverlay').classList.contains('hidden')) {
      this.renderToCanvas(this.fullCtx, this.fullCanvas.width, this.fullCanvas.height, state, time, true);
    }
  }

  renderToCanvas(ctx, w, h, state, time, detailed) {
    ctx.clearRect(0, 0, w, h);

    // Base land
    ctx.fillStyle = '#87b093';
    ctx.fillRect(0, 0, w, h);

    // Ocean (z < -37)
    const oceanBottom = this.worldToMap(0, -37, w, h).y;
    ctx.fillStyle = '#3c8ea0';
    ctx.fillRect(0, 0, w, oceanBottom);

    // Beach strip (-37 to -28)
    const beachBottom = this.worldToMap(0, -28, w, h).y;
    ctx.fillStyle = '#d8c398';
    ctx.fillRect(0, oceanBottom, w, beachBottom - oceanBottom);

    // Stearns Wharf Pier (x: -9..9, z: -66..-34)
    const pierTL = this.worldToMap(-9, -66, w, h);
    const pierBR = this.worldToMap(9, -34, w, h);
    ctx.fillStyle = '#9c7751';
    ctx.fillRect(pierTL.x, pierTL.y, pierBR.x - pierTL.x, pierBR.y - pierTL.y);

    // Roads
    ctx.fillStyle = '#47565e';
    // Cabrillo Blvd (z = -22, width 8)
    const r1a = this.worldToMap(-68, -26, w, h);
    const r1b = this.worldToMap(68, -18, w, h);
    ctx.fillRect(r1a.x, r1a.y, r1b.x - r1a.x, r1b.y - r1a.y);

    // State Street (z = 14, width 9)
    const r2a = this.worldToMap(-68, 9.5, w, h);
    const r2b = this.worldToMap(68, 18.5, w, h);
    ctx.fillRect(r2a.x, r2a.y, r2b.x - r2a.x, r2b.y - r2a.y);

    // Cross streets (x = -18 and x = 26)
    [-18, 26].forEach((cx) => {
      const ra = this.worldToMap(cx - 3.6, -26, w, h);
      const rb = this.worldToMap(cx + 3.6, 30, w, h);
      ctx.fillRect(ra.x, ra.y, rb.x - ra.x, rb.y - ra.y);
    });

    // Landmark buildings
    const landmarks = [
      { label: 'PSYCH', x: -34, z: 3, bw: 12, bd: 9, color: '#f4c84a' },
      { label: 'S.B.P.D.', x: 42, z: 1, bw: 13, bd: 10, color: '#4699c9' },
      { label: 'CAFE', x: -24, z: -31, bw: 10, bd: 6, color: '#ef765e' },
      { label: 'PIER', x: 0, z: -53, bw: 0, bd: 0, color: '#f6f1e7' }
    ];

    landmarks.forEach((lm) => {
      const p = this.worldToMap(lm.x, lm.z, w, h);
      if (lm.bw > 0) {
        ctx.fillStyle = 'rgba(20,38,50,0.85)';
        ctx.fillRect(p.x - 10, p.y - 7, 20, 14);
        ctx.strokeStyle = lm.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x - 10, p.y - 7, 20, 14);
      }
      if (detailed || lm.label === 'PSYCH' || lm.label === 'S.B.P.D.' || lm.label === 'PIER') {
        ctx.fillStyle = '#ffffff';
        ctx.font = detailed ? 'bold 10px DM Sans, sans-serif' : 'bold 8px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lm.label, p.x, p.y - (lm.bw > 0 ? 10 : 0));
      }
    });

    // Unfound Clues (pulsing gold rings)
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
    state.clues.forEach((clue) => {
      if (state.foundClues.has(clue.id)) return;
      const p = this.worldToMap(clue.x, clue.z, w, h);
      ctx.beginPath();
      ctx.arc(p.x, p.y, (detailed ? 5 : 3.5) + pulse * 3, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(244, 200, 74, ${0.9 - pulse * 0.5})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(p.x, p.y, detailed ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f4c84a';
      ctx.fill();
    });

    // NPCs (teal dots)
    state.npcs.forEach((npc) => {
      const p = this.worldToMap(npc.x, npc.z, w, h);
      ctx.beginPath();
      ctx.arc(p.x, p.y, detailed ? 3.5 : 2.3, 0, Math.PI * 2);
      ctx.fillStyle = '#4fd1be';
      ctx.fill();
    });

    // Blueberry Car
    if (state.carPos) {
      const cp = this.worldToMap(state.carPos.x, state.carPos.z, w, h);
      ctx.fillStyle = '#3898e0';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.fillRect(cp.x - 4, cp.y - 3, 8, 6);
      ctx.strokeRect(cp.x - 4, cp.y - 3, 8, 6);
    }

    // Active Player Arrow
    if (state.playerPos) {
      const pp = this.worldToMap(state.playerPos.x, state.playerPos.z, w, h);
      ctx.save();
      ctx.translate(pp.x, pp.y);
      ctx.rotate(-state.playerYaw + Math.PI);
      ctx.beginPath();
      ctx.moveTo(0, -6.5);
      ctx.lineTo(4.5, 5);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(-4.5, 5);
      ctx.closePath();
      ctx.fillStyle = '#ef765e';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }
}
