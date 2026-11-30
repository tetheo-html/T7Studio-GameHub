let last=performance.now();

function loop(t){
  const dt=Math.min(0.05,(t-last)/1000);last=t;
  if(state!='play'||document.pointerLockElement===cv)update(dt);
  else time+=dt;
  render();
  requestAnimationFrame(loop);
}

loadLevel(LEVEL);
requestAnimationFrame(loop);
