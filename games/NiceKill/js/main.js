let last=performance.now();

function loop(t){
  const dt=Math.min(0.05,(t-last)/1000);last=t;
  if(state!='play'||gameActive())update(dt);
  else time+=dt;
  syncTouchUI();
  render();
  requestAnimationFrame(loop);
}

loadLevel(LEVEL);
requestAnimationFrame(loop);
